
import { NextRequest, NextResponse } from 'next/server';

const PAYMENT_URL = (
  process.env.PAYMENT_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/pservice'
).replace(/\/+$/, '');

const BACKEND_URL = `${PAYMENT_URL}/api/v1/auth/try-on/credits`;

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_REQUEST',
        message: 'Unable to retrieve your try-on credits. Please try again.',
      };

    case 401:
      return {
        code: 'UNAUTHENTICATED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'CREDITS_ACCESS_DENIED',
        message: 'You are not authorized to view these credits.',
      };

    case 404:
      return {
        code: 'CREDITS_NOT_FOUND',
        message: 'Your try-on credit information could not be found.',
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
        code: 'PAYMENT_SERVICE_UNAVAILABLE',
        message: 'Your try-on credits are temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'CREDITS_FETCH_FAILED',
          message: 'We couldn’t retrieve your try-on credits right now.',
        };
      }

      return {
        code: 'CREDITS_FETCH_FAILED',
        message: 'Unable to retrieve your try-on credits. Please try again.',
      };
  }
}

export async function GET(req: NextRequest) {
  try {
    // Require a valid Bearer token.
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ') || !auth.slice(7).trim()) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHENTICATED',
          message: 'Please sign in to view your try-on credits.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const res = await fetch(BACKEND_URL, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: auth,
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const text = await res.text();
    const contentType = res.headers.get('content-type') || '';

    // Detect HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      text.trimStart().toLowerCase().startsWith('<!doctype html') ||
      text.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[try-on-credits] Backend returned HTML', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'PAYMENT_SERVICE_UNAVAILABLE',
          message: 'Your try-on credits are temporarily unavailable. Please try again shortly.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Handle empty responses.
    if (!text.trim()) {
      if (!res.ok) {
        return NextResponse.json(
          {
            success: false,
            ...getFriendlyError(res.status),
          },
          {
            status: res.status,
            headers: { 'Cache-Control': 'no-store' },
          }
        );
      }

      return NextResponse.json(
        { success: true, data: null },
        {
          status: res.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response.
    if (!contentType.includes('json')) {
      console.error('[try-on-credits] Unexpected content type', {
        status: res.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_CREDITS_RESPONSE',
          message: 'We couldn’t process your credit information. Please try again.',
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
      console.error('[try-on-credits] Invalid JSON response', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_CREDITS_RESPONSE',
          message: 'We couldn’t process your credit information. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    if (!res.ok) {
      console.error('[try-on-credits] Backend request failed', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          ...getFriendlyError(res.status),
        },
        {
          status: res.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Preserve the original successful backend response.
    return NextResponse.json(data, {
      status: res.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error('[try-on-credits] Proxy error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'CREDITS_REQUEST_TIMEOUT'
          : 'PAYMENT_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Loading your try-on credits is taking longer than expected. Please try again.'
          : 'We’re unable to retrieve your try-on credits right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
