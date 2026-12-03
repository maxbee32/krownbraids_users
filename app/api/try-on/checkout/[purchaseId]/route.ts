
import { NextRequest, NextResponse } from 'next/server';

const PAYMENT_URL = (
  process.env.PAYMENT_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/pservice'
).replace(/\/+$/, '');

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_CHECKOUT_REQUEST',
        message: 'The purchase information is invalid. Please try again.',
      };

    case 401:
      return {
        code: 'UNAUTHENTICATED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'CHECKOUT_ACCESS_DENIED',
        message: 'You are not authorized to checkout this purchase.',
      };

    case 404:
      return {
        code: 'PURCHASE_NOT_FOUND',
        message: 'The requested purchase could not be found.',
      };

    case 409:
      return {
        code: 'CHECKOUT_CONFLICT',
        message: 'This purchase cannot currently be checked out.',
      };

    case 422:
      return {
        code: 'CHECKOUT_VALIDATION_FAILED',
        message: 'This purchase is not eligible for checkout.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many checkout attempts. Please wait before trying again.',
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
        message: 'Unable to process your checkout. Please try again.',
      };
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ purchaseId: string }> }
) {
  try {
    const { purchaseId } = await params;

    // Validate purchase ID.
    if (!purchaseId || !/^\d+$/.test(purchaseId)) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PURCHASE_ID',
          message: 'The purchase ID is invalid.',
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
          message: 'Please sign in before proceeding to checkout.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const endpoint =
      `${PAYMENT_URL}/api/v1/auth/try-on/checkout/${encodeURIComponent(purchaseId)}`;

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: auth,
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(30000),
    });

    const text = await upstream.text();
    const contentType = upstream.headers.get('content-type') || '';

    // Detect HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      text.trimStart().toLowerCase().startsWith('<!doctype html') ||
      text.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[try-on-checkout] Backend returned HTML', {
        status: upstream.status,
        purchaseId,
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
    if (!text.trim()) {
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
        { ok: true },
        {
          status: upstream.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response.
    if (!contentType.includes('json')) {
      console.error('[try-on-checkout] Unexpected content type', {
        status: upstream.status,
        contentType,
        purchaseId,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_CHECKOUT_RESPONSE',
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
      data = JSON.parse(text);
    } catch {
      console.error('[try-on-checkout] Invalid JSON response', {
        status: upstream.status,
        purchaseId,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_CHECKOUT_RESPONSE',
          message: 'We couldn’t process the checkout response. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    if (!upstream.ok) {
      console.error('[try-on-checkout] Checkout failed', {
        status: upstream.status,
        purchaseId,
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

    // Preserve the original successful backend response.
    return NextResponse.json(data, {
      status: upstream.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error('[try-on-checkout] Proxy error', {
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
          ? 'Checkout is taking longer than expected. Please check your purchase before trying again.'
          : 'We’re unable to connect to the payment service. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
