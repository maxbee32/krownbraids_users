
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.AUTH_SERVICE_URL
    ? `${process.env.AUTH_SERVICE_URL.replace(/\/+$/, '')}/api/v1/auth/users/resend-otp`
    : 'https://75e6-82-36-98-104.ngrok-free.app/bookingservice/api/v1/auth/users/resend-otp';

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_OTP_REQUEST',
        message: 'We couldn’t process your verification request. Please try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your verification session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'OTP_RESEND_NOT_ALLOWED',
        message: 'We can’t resend a verification code right now. Please try again later.',
      };

    case 404:
      return {
        code: 'VERIFICATION_NOT_FOUND',
        message: 'We couldn’t find your pending verification request. Please try again.',
      };

    case 409:
      return {
        code: 'OTP_ALREADY_VERIFIED',
        message: 'Your account has already been verified.',
      };

    case 429:
      return {
        code: 'OTP_RATE_LIMITED',
        message: 'You’ve requested too many verification codes. Please wait before trying again.',
      };

    case 502:
    case 503:
    case 504:
      return {
        code: 'VERIFICATION_SERVICE_UNAVAILABLE',
        message: 'The verification service is temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'OTP_RESEND_FAILED',
          message: 'We couldn’t send a new verification code. Please try again.',
        };
      }

      return {
        code: 'OTP_RESEND_FAILED',
        message: 'We couldn’t resend your verification code. Please try again.',
      };
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = request.headers.get('authorization') ?? '';

    // Require a Bearer token
    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to request a verification code.',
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
        Authorization: auth,
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        'User-Agent': 'KrownBraids-Frontend/1.0',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const contentType = res.headers.get('content-type') ?? '';
    const raw = await res.text();

    // Preserve empty responses, including HTTP 204.
    if (res.status === 204 || !raw.trim()) {
      if (!res.ok) {
        const friendlyError = getFriendlyError(res.status);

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

      return new NextResponse(null, {
        status: res.status,
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    // Detect HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      raw.trimStart().toLowerCase().startsWith('<!doctype html') ||
      raw.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[resend-otp] Backend returned HTML', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'VERIFICATION_SERVICE_UNAVAILABLE',
          message: 'The verification service is temporarily unavailable. Please try again shortly.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Parse JSON safely.
    if (!contentType.includes('json')) {
      console.error('[resend-otp] Unexpected response content type', {
        status: res.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_OTP_RESPONSE',
          message: 'We couldn’t process the verification response. Please try again.',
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
      console.error('[resend-otp] Invalid JSON response', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_OTP_RESPONSE',
          message: 'We couldn’t process the verification response. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Handle backend errors without exposing internal messages.
    if (!res.ok) {
      const friendlyError = getFriendlyError(res.status);

      console.error('[resend-otp] Request failed', {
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

    // Preserve successful backend response.
    return NextResponse.json(data, {
      status: res.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error('[resend-otp] Proxy failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'OTP_REQUEST_TIMEOUT'
          : 'VERIFICATION_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Your verification request is taking longer than expected. Please try again.'
          : 'We’re unable to reach the verification service right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
