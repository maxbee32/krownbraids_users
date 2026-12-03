
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = (
  process.env.PAYMENT_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/pservice'
).replace(/\/+$/, '');

const ENDPOINT =
  `${BACKEND_URL}/api/v1/auth/stripe/create-embedded-session`;

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_CHECKOUT_REQUEST',
        message: 'The checkout information is invalid. Please review your booking and try again.',
      };

    case 401:
      return {
        code: 'UNAUTHENTICATED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'PAYMENT_ACCESS_DENIED',
        message: 'You are not authorized to create this checkout session.',
      };

    case 404:
      return {
        code: 'CHECKOUT_RESOURCE_NOT_FOUND',
        message: 'The requested checkout could not be found.',
      };

    case 409:
      return {
        code: 'CHECKOUT_CONFLICT',
        message: 'This checkout conflicts with an existing transaction. Please refresh and try again.',
      };

    case 422:
      return {
        code: 'CHECKOUT_VALIDATION_FAILED',
        message: 'The checkout information could not be processed. Please review your details.',
      };

    case 429:
        return {
          code: 'TOO_MANY_REQUESTS',
          message: 'Too many checkout attempts. Please wait a moment and try again.',
        };

    case 502:
    case 503:
    case 504:
      return {
        code: 'PAYMENT_SERVICE_UNAVAILABLE',
        message: 'The payment service is temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'CHECKOUT_FAILED',
          message: 'We couldn’t start your checkout. Please try again.',
        };
      }

      return {
        code: 'CHECKOUT_FAILED',
        message: 'Unable to start checkout. Please try again.',
      };
  }
}

export async function POST(req: NextRequest) {
  try {
    // Require authentication.
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ') || !auth.slice(7).trim()) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHENTICATED',
          message: 'Please sign in before proceeding to checkout.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate request body.
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Invalid checkout request. Please try again.',
        },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Invalid checkout information.',
        },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const upstream = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
        Authorization: auth,
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(30000),
    });

    const contentType = upstream.headers.get('content-type') || '';
    const rawResponse = await upstream.text();

    // Detect HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<!doctype html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[stripe-proxy] Backend returned HTML', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'PAYMENT_SERVICE_UNAVAILABLE',
          message: 'The payment service is temporarily unavailable. Please try again shortly.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Handle empty responses.
    if (!rawResponse.trim()) {
      if (!upstream.ok) {
        return NextResponse.json(
          {
            success: false,
            ...getFriendlyError(upstream.status),
          },
          {
            status: upstream.status,
            headers: { 'Cache-Control': 'no-store' },
          }
        );
      }

      return NextResponse.json(
        {
          success: false,
          code: 'EMPTY_CHECKOUT_RESPONSE',
          message: 'The payment service did not return checkout information. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response.
    if (!contentType.includes('json')) {
      console.error('[stripe-proxy] Unexpected response content type', {
        status: upstream.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PAYMENT_RESPONSE',
          message: 'We couldn’t process the checkout response. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    let data: unknown;

    try {
      data = JSON.parse(rawResponse);
    } catch {
      console.error('[stripe-proxy] Invalid JSON response', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PAYMENT_RESPONSE',
          message: 'We couldn’t process the checkout response. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    if (!upstream.ok) {
      console.error('[stripe-proxy] Checkout request failed', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          ...getFriendlyError(upstream.status),
        },
        {
          status: upstream.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Preserve the successful Stripe session response.
    return NextResponse.json(data, {
      status: upstream.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error('[stripe-proxy] Request failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'CHECKOUT_TIMEOUT'
          : 'PAYMENT_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Checkout is taking longer than expected. Please check your bookings before trying again.'
          : 'We’re unable to connect to the payment service. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
