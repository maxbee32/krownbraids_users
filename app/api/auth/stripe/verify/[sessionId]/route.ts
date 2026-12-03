
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = (
  process.env.PAYMENT_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/pservice'
).replace(/\/+$/, '');

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_SESSION',
        message: 'The payment session information is invalid.',
      };

    case 401:
      return {
        code: 'UNAUTHENTICATED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'PAYMENT_ACCESS_DENIED',
        message: 'You are not authorized to verify this payment.',
      };

    case 404:
      return {
        code: 'SESSION_NOT_FOUND',
        message: 'The payment session could not be found.',
      };

    case 409:
      return {
        code: 'PAYMENT_NOT_VERIFIABLE',
        message: 'This payment cannot currently be verified.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many verification attempts. Please wait and try again.',
      };

    case 502:
    case 503:
    case 504:
      return {
        code: 'PAYMENT_SERVICE_UNAVAILABLE',
        message: 'Payment verification is temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'PAYMENT_VERIFICATION_FAILED',
          message: 'We couldn’t verify your payment right now. Please try again.',
        };
      }

      return {
        code: 'PAYMENT_VERIFICATION_FAILED',
        message: 'Unable to verify this payment. Please try again.',
      };
  }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await context.params;

    // Stripe Checkout Session IDs normally start with cs_.
    // Validate the format before forwarding it.
    if (
      !sessionId ||
      !/^cs_[A-Za-z0-9_]+$/.test(sessionId) ||
      sessionId.length > 255
    ) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_SESSION',
          message: 'The payment session ID is invalid.',
        },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Require authentication.
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ') || !auth.slice(7).trim()) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHENTICATED',
          message: 'Please sign in to verify your payment.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const endpoint =
      `${BACKEND_URL}/api/v1/auth/stripe/verify/${encodeURIComponent(sessionId)}`;

    const upstream = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: auth,
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const rawResponse = await upstream.text();
    const contentType = upstream.headers.get('content-type') || '';

    // Detect HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<!doctype html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[stripe-verify] Backend returned HTML', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'PAYMENT_SERVICE_UNAVAILABLE',
          message: 'Payment verification is temporarily unavailable. Please try again shortly.',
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
          code: 'EMPTY_VERIFICATION_RESPONSE',
          message: 'The payment service did not return verification information.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Ensure the backend returned JSON.
    if (!contentType.includes('json')) {
      console.error('[stripe-verify] Unexpected response content type', {
        status: upstream.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PAYMENT_RESPONSE',
          message: 'We couldn’t process the payment verification response.',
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
      console.error('[stripe-verify] Invalid JSON response', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PAYMENT_RESPONSE',
          message: 'We couldn’t process the payment verification response.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    if (!upstream.ok) {
      console.error('[stripe-verify] Verification failed', {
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

    // Preserve the successful backend response.
    return NextResponse.json(data, {
      status: upstream.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error('[stripe-verify] Proxy error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'VERIFICATION_TIMEOUT'
          : 'PAYMENT_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Payment verification is taking longer than expected. Please try again.'
          : 'We’re unable to verify your payment right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
