
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.AUTH_SERVICE_URL
    ? `${process.env.AUTH_SERVICE_URL.replace(/\/+$/, '')}/api/v1/auth/users/register`
    : 'https://75e6-82-36-98-104.ngrok-free.app/bookingservice/api/v1/auth/users/register';

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_REGISTRATION',
        message: 'Some of your details are invalid. Please check them and try again.',
      };

    case 409:
      return {
        code: 'ACCOUNT_ALREADY_EXISTS',
        message: 'An account with these details may already exist. Try signing in or use different details.',
      };

    case 422:
      return {
        code: 'VALIDATION_FAILED',
        message: 'Please check your registration details and try again.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many registration attempts. Please wait a moment and try again.',
      };

    case 502:
    case 503:
    case 504:
      return {
        code: 'REGISTRATION_SERVICE_UNAVAILABLE',
        message: 'Registration is temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'REGISTRATION_FAILED',
          message: 'We couldn’t create your account right now. Please try again.',
        };
      }

      return {
        code: 'REGISTRATION_FAILED',
        message: 'We couldn’t complete your registration. Please check your details.',
      };
  }
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body safely
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_JSON',
          message: 'Your registration details could not be processed. Please try again.',
        },
        { status: 400 }
      );
    }

    // Ensure the body is an object
    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST',
          message: 'Please provide valid registration details.',
        },
        { status: 400 }
      );
    }

    const {
      firstName,
      lastName,
      email,
      phoneNumber,
      password,
    } = body as Record<string, unknown>;

    // Validate required fields
    if (
      typeof firstName !== 'string' ||
      typeof lastName !== 'string' ||
      typeof email !== 'string' ||
      typeof phoneNumber !== 'string' ||
      typeof password !== 'string' ||
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !phoneNumber.trim() ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'Please complete all required registration fields.',
        },
        { status: 400 }
      );
    }

    // Basic email validation
    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_EMAIL',
          message: 'Please enter a valid email address.',
        },
        { status: 400 }
      );
    }

    // Basic length validation
    if (
      firstName.trim().length > 100 ||
      lastName.trim().length > 100 ||
      normalizedEmail.length > 254 ||
      phoneNumber.trim().length > 30 ||
      password.length > 128
    ) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_FIELD_LENGTH',
          message: 'One or more fields exceed the allowed length.',
        },
        { status: 400 }
      );
    }

    // Forward registration request
    const res = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        'User-Agent': 'KrownBraids-Frontend/1.0',
      },
      body: JSON.stringify({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: normalizedEmail,
        phoneNumber: phoneNumber.trim(),
        password,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const contentType = res.headers.get('content-type') ?? '';
    const raw = await res.text();

    // Detect HTML responses
    if (
      contentType.includes('text/html') ||
      raw.trimStart().toLowerCase().startsWith('<!doctype html') ||
      raw.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[auth/register] Backend returned HTML', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'REGISTRATION_SERVICE_UNAVAILABLE',
          message: 'Registration is temporarily unavailable. Please try again shortly.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Parse backend JSON safely
    let data: unknown;

    if (contentType.includes('json')) {
      try {
        data = JSON.parse(raw);
      } catch {
        console.error('[auth/register] Invalid JSON response', {
          status: res.status,
        });

        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_REGISTRATION_RESPONSE',
            message: 'We couldn’t complete your registration. Please try again.',
          },
          {
            status: 502,
            headers: { 'Cache-Control': 'no-store' },
          }
        );
      }
    } else {
      console.error('[auth/register] Unexpected response content type', {
        status: res.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REGISTRATION_RESPONSE',
          message: 'We couldn’t complete your registration. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Handle backend errors
    if (!res.ok) {
      const friendlyError = getFriendlyError(res.status);

      console.error('[auth/register] Registration failed', {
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

    // Preserve successful backend response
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

    console.error('[auth/register] Proxy failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'REGISTRATION_TIMEOUT'
          : 'REGISTRATION_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Registration is taking longer than expected. Please try again.'
          : 'We’re unable to reach the registration service right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
