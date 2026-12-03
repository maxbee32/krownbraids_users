
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.PAYMENT_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/pservice';

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_CHECKOUT_REQUEST',
        message: 'Your checkout details are invalid. Please review your order and try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'PAYMENT_NOT_ALLOWED',
        message: 'You’re not authorised to complete this payment.',
      };

    case 404:
      return {
        code: 'CHECKOUT_NOT_FOUND',
        message: 'We couldn’t find the checkout details. Please refresh your order and try again.',
      };

    case 409:
      return {
        code: 'CHECKOUT_CONFLICT',
        message: 'This checkout has already been processed or updated. Please refresh and check your order.',
      };

    case 422:
      return {
        code: 'PAYMENT_VALIDATION_FAILED',
        message: 'We couldn’t validate your payment details. Please review your order and try again.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many payment attempts. Please wait a moment before trying again.',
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
          code: 'PAYMENT_PROCESSING_FAILED',
          message: 'We couldn’t process your checkout right now. Please try again shortly.',
        };
      }

      return {
        code: 'CHECKOUT_FAILED',
        message: 'We couldn’t start your checkout. Please try again.',
      };
  }
}

export async function POST(req: NextRequest) {
  const url = `${BACKEND_URL}/api/v1/auth/payments/marketplace/checkout`;

  try {
    // Validate authentication
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in before proceeding to checkout.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate request body
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Your checkout information is invalid. Please try again.',
        },
        { status: 400 }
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
          message: 'Please provide valid checkout information.',
        },
        { status: 400 }
      );
    }

    // Forward checkout request to payment service
    const upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: auth,
        'ngrok-skip-browser-warning': 'true',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(30000),
    });

    const contentType = upstream.headers.get('content-type') ?? '';
    const responseText = await upstream.text();

    // Detect ngrok HTML warning pages
    if (
      contentType.includes('text/html') ||
      responseText.trimStart().toLowerCase().startsWith('<!doctype html') ||
      responseText.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[checkout] Payment service returned HTML', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'PAYMENT_SERVICE_UNAVAILABLE',
          message: 'The payment service is temporarily unavailable. Please try again shortly.',
        },
        { status: 503 }
      );
    }

    // Parse backend JSON safely
    let backendData: unknown = null;

    if (responseText.length > 0) {
      if (!contentType.includes('json')) {
        console.error('[checkout] Unexpected backend response', {
          status: upstream.status,
          contentType,
        });

        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_PAYMENT_RESPONSE',
            message: 'We couldn’t process your checkout. Please try again.',
          },
          { status: 502 }
        );
      }

      try {
        backendData = JSON.parse(responseText);
      } catch {
        console.error('[checkout] Invalid backend JSON', {
          status: upstream.status,
        });

        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_PAYMENT_RESPONSE',
            message: 'We couldn’t process your checkout. Please try again.',
          },
          { status: 502 }
        );
      }
    }

    // Handle unsuccessful payment responses
    if (!upstream.ok) {
      const friendlyError = getFriendlyError(upstream.status);

      console.error('[checkout] Backend checkout failed', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          ...friendlyError,
        },
        {
          status: upstream.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Ensure successful response contains usable data
    if (
      !backendData ||
      typeof backendData !== 'object' ||
      Array.isArray(backendData)
    ) {
      console.error('[checkout] Unexpected successful response structure', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PAYMENT_RESPONSE',
          message: 'We couldn’t complete your checkout. Please try again.',
        },
        { status: 502 }
      );
    }

    // Preserve the original successful backend response
    return NextResponse.json(backendData, {
      status: upstream.status,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error('[checkout] Proxy failed', {
      error: err instanceof Error ? err.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout ? 'PAYMENT_TIMEOUT' : 'PAYMENT_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Your checkout is taking longer than expected. Please check your order status before trying again.'
          : 'We’re unable to connect to the payment service right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}
