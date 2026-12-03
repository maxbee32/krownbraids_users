
import { NextRequest, NextResponse } from 'next/server';

const AUTH_SERVICE_URL = (
  process.env.AUTH_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bookingservice'
).replace(/\/+$/, '');

const BACKEND_URL =
  `${AUTH_SERVICE_URL}/api/v1/auth/users/verify-otp`;

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_OTP_REQUEST',
        message: 'The verification information is invalid. Please check your details.',
      };

    case 401:
      return {
        code: 'UNAUTHENTICATED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'OTP_VERIFICATION_FAILED',
        message: 'The verification code is invalid or has expired.',
      };

    case 404:
      return {
        code: 'VERIFICATION_NOT_FOUND',
        message: 'The verification request could not be found. Please request a new code.',
      };

    case 409:
      return {
        code: 'ALREADY_VERIFIED',
        message: 'This account has already been verified.',
      };

    case 422:
      return {
        code: 'INVALID_OR_EXPIRED_OTP',
        message: 'The verification code is invalid or has expired. Please request a new one.',
      };

    case 429:
      return {
        code: 'TOO_MANY_ATTEMPTS',
        message: 'Too many verification attempts. Please wait before trying again.',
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
          code: 'OTP_VERIFICATION_FAILED',
          message: 'We couldn’t verify your account right now. Please try again.',
        };
      }

      return {
        code: 'OTP_VERIFICATION_FAILED',
        message: 'Unable to verify your account. Please try again.',
      };
  }
}

export async function POST(request: NextRequest) {
  try {
    // Require a valid Bearer token.
    const auth = request.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ') || !auth.slice(7).trim()) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHENTICATED',
          message: 'Please sign in before verifying your account.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Parse request body safely.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Invalid verification request. Please try again.',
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
          message: 'Invalid verification information.',
        },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const res = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: auth,
        'ngrok-skip-browser-warning': 'true',
        'User-Agent': 'KrownBraids-Frontend/1.0',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const text = await res.text();
    const contentType = res.headers.get('content-type') || '';

    // Reject HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      text.trimStart().toLowerCase().startsWith('<!doctype html') ||
      text.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[verify-otp] Backend returned HTML', {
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

    // Handle empty backend responses.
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
        { success: true },
        {
          status: res.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Ensure the backend returned JSON.
    if (!contentType.includes('json')) {
      console.error('[verify-otp] Unexpected content type', {
        status: res.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_VERIFICATION_RESPONSE',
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
      data = JSON.parse(text);
    } catch {
      console.error('[verify-otp] Invalid JSON response', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_VERIFICATION_RESPONSE',
          message: 'We couldn’t process the verification response. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Return a safe error for unsuccessful responses.
    if (!res.ok) {
      console.error('[verify-otp] Verification failed', {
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

    console.error('[verify-otp] Proxy error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'VERIFICATION_TIMEOUT'
          : 'VERIFICATION_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Verification is taking longer than expected. Please try again.'
          : 'We’re unable to reach the verification service right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
