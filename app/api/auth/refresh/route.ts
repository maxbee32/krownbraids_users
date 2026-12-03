
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.AUTH_SERVICE_URL
    ? `${process.env.AUTH_SERVICE_URL.replace(/\/+$/, '')}/api/v1/auth/refresh`
    : 'https://75e6-82-36-98-104.ngrok-free.app/bookingservice/api/v1/auth/refresh';

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_REFRESH_REQUEST',
        message: 'We couldn’t refresh your session. Please sign in again.',
      };

    case 401:
      return {
        code: 'REFRESH_TOKEN_EXPIRED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'REFRESH_NOT_ALLOWED',
        message: 'Your session cannot be refreshed. Please sign in again.',
      };

    case 404:
      return {
        code: 'REFRESH_ENDPOINT_NOT_FOUND',
        message: 'We’re unable to refresh your session right now.',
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
        code: 'AUTH_SERVICE_UNAVAILABLE',
        message: 'Session refresh is temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'SESSION_REFRESH_FAILED',
          message: 'We couldn’t refresh your session. Please try again.',
        };
      }

      return {
        code: 'SESSION_REFRESH_FAILED',
        message: 'Your session could not be refreshed. Please sign in again.',
      };
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization') ?? '';

    // Validate Bearer token
    if (!authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Your session is missing. Please sign in again.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const res = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const contentType = res.headers.get('content-type') ?? '';
    const raw = await res.text();

    // Detect HTML responses and ngrok warning pages
    if (
      contentType.includes('text/html') ||
      raw.trimStart().toLowerCase().startsWith('<!doctype html') ||
      raw.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[auth/refresh] Backend returned HTML', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'AUTH_SERVICE_UNAVAILABLE',
          message: 'Session refresh is temporarily unavailable. Please try again shortly.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response
    if (!contentType.includes('json')) {
      console.error('[auth/refresh] Unexpected content type', {
        status: res.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REFRESH_RESPONSE',
          message: 'We couldn’t refresh your session. Please sign in again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    let data: unknown;

    try {
      data = JSON.parse(raw);
    } catch {
      console.error('[auth/refresh] Invalid JSON response', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REFRESH_RESPONSE',
          message: 'We couldn’t refresh your session. Please sign in again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Handle unsuccessful refresh responses
    if (!res.ok) {
      const friendlyError = getFriendlyError(res.status);

      console.error('[auth/refresh] Refresh request failed', {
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

    // Preserve the backend's successful token response
    return NextResponse.json(data, {
      status: res.status,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error('[auth/refresh] Proxy failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'REFRESH_TIMEOUT'
          : 'AUTH_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Refreshing your session is taking longer than expected. Please try again.'
          : 'We’re unable to refresh your session right now. Please sign in again.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
