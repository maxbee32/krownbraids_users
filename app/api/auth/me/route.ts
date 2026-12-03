
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = (
  process.env.AUTH_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bookingservice'
).replace(/\/+$/, '');

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_REQUEST',
        message: 'We couldn’t retrieve your account details. Please try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'ACCESS_DENIED',
        message: 'You’re not authorised to access this account.',
      };

    case 404:
      return {
        code: 'USER_NOT_FOUND',
        message: 'We couldn’t find your account. Please sign in again.',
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
        message: 'Your account details are temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'PROFILE_FETCH_FAILED',
          message: 'We couldn’t load your account details. Please try again.',
        };
      }

      return {
        code: 'PROFILE_FETCH_FAILED',
        message: 'Unable to retrieve your account details.',
      };
  }
}

export async function GET(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization') ?? '';

    // Validate Bearer authentication
    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to continue.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Keep the existing UserController endpoint
    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/users/me`,
      {
        method: 'GET',
        headers: {
          Authorization: auth,
          Accept: 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      }
    );

    const contentType = upstream.headers.get('content-type') ?? '';
    const responseText = await upstream.text();

    // Detect HTML responses, including ngrok warning pages
    if (
      contentType.includes('text/html') ||
      responseText.trimStart().toLowerCase().startsWith('<!doctype html') ||
      responseText.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[auth/me] Backend returned HTML', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'AUTH_SERVICE_UNAVAILABLE',
          message: 'Your account details are temporarily unavailable. Please try again.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response
    if (!contentType.includes('json')) {
      console.error('[auth/me] Unexpected response content type', {
        status: upstream.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PROFILE_RESPONSE',
          message: 'We couldn’t retrieve your account details. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    let data: unknown;

    try {
      data = JSON.parse(responseText);
    } catch {
      console.error('[auth/me] Invalid JSON response', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PROFILE_RESPONSE',
          message: 'We couldn’t retrieve your account details. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Handle backend errors without exposing internal messages
    if (!upstream.ok) {
      const friendlyError = getFriendlyError(upstream.status);

      console.error('[auth/me] Profile request failed', {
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

    // Preserve the original successful user profile response
    return NextResponse.json(data, {
      status: upstream.status,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error('[auth/me] Proxy failed', {
      error: err instanceof Error ? err.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'PROFILE_REQUEST_TIMEOUT'
          : 'AUTH_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Loading your account is taking longer than expected. Please try again.'
          : 'We’re unable to retrieve your account details right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
