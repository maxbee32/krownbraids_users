
import { NextRequest, NextResponse } from 'next/server';

// Supports either:
// https://xxx.ngrok-free.app
// https://xxx.ngrok-free.app/pservice
const BACKEND_URL = (
  process.env.PAYMENT_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app'
)
  .replace(/\/+$/, '')
  .replace(/\/pservice$/, '');

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_REQUEST',
        message: 'Your order request is invalid. Please refresh and try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'ACCESS_DENIED',
        message: 'You’re not authorised to view these orders.',
      };

    case 404:
      return {
        code: 'ORDERS_NOT_FOUND',
        message: 'We couldn’t retrieve your orders. Please try again.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests. Please wait a moment and try again.',
      };

    case 502:
    case 503:
    case 504:
      return {
        code: 'ORDERS_SERVICE_UNAVAILABLE',
        message: 'Your orders are temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'ORDERS_FETCH_FAILED',
          message: 'We couldn’t retrieve your orders right now. Please try again.',
        };
      }

      return {
        code: 'ORDERS_FETCH_FAILED',
        message: 'Unable to retrieve your orders. Please try again.',
      };
  }
}

export async function GET(req: NextRequest) {
  try {
    // Validate authentication
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to view your orders.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Preserve existing query parameters
    const qs = req.nextUrl.searchParams.toString();

    const url = `${BACKEND_URL}/pservice/api/v1/auth/payments/marketplace/orders/me${
      qs ? `?${qs}` : ''
    }`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: auth,
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        'User-Agent': 'krownbraids-server/1.0',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const contentType = res.headers.get('content-type') ?? '';
    const responseText = await res.text();

    // Detect ngrok HTML warning pages or unexpected HTML responses
    if (
      contentType.includes('text/html') ||
      responseText.trimStart().toLowerCase().startsWith('<!doctype html') ||
      responseText.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[orders] Payment service returned HTML', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'ORDERS_SERVICE_UNAVAILABLE',
          message: 'Your orders are temporarily unavailable. Please try again shortly.',
        },
        { status: 503 }
      );
    }

    // Validate JSON response
    if (!contentType.includes('json')) {
      console.error('[orders] Unexpected response content type', {
        status: res.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_ORDERS_RESPONSE',
          message: 'We couldn’t retrieve your orders. Please try again.',
        },
        { status: 502 }
      );
    }

    let backendData: unknown;

    try {
      backendData = JSON.parse(responseText);
    } catch {
      console.error('[orders] Invalid JSON response', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_ORDERS_RESPONSE',
          message: 'We couldn’t retrieve your orders. Please try again.',
        },
        { status: 502 }
      );
    }

    // Return a friendly error for unsuccessful backend responses
    if (!res.ok) {
      const friendlyError = getFriendlyError(res.status);

      console.error('[orders] Backend request failed', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          ...friendlyError,
        },
        {
          status: res.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Preserve successful backend response structure
    return NextResponse.json(backendData, {
      status: res.status,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error('[orders] Proxy failed', {
      error: err instanceof Error ? err.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout ? 'ORDERS_TIMEOUT' : 'ORDERS_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Loading your orders is taking longer than expected. Please try again.'
          : 'We’re unable to retrieve your orders right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
