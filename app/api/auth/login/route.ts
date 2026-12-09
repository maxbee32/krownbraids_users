import { sameOrigin, setRefreshCookie } from "../customerSession";

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/bookingservice/api/v1/auth/users/login`;

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_LOGIN_REQUEST',
        message: 'Please enter a valid email address and password.',
      };

    case 401:
      return {
        code: 'INVALID_CREDENTIALS',
        message: 'The email address or password is incorrect.',
      };

    case 403:
      return {
        code: 'ACCOUNT_ACCESS_DENIED',
        message: 'We couldn’t sign you in. Please contact support if you need assistance.',
      };

    case 404:
      return {
        code: 'ACCOUNT_NOT_FOUND',
        message: 'We couldn’t find an account with those details.',
      };

    case 423:
      return {
        code: 'ACCOUNT_LOCKED',
        message: 'Your account is temporarily locked. Please contact support.',
      };

    case 429:
      return {
        code: 'TOO_MANY_ATTEMPTS',
        message: 'Too many sign-in attempts. Please wait a moment and try again.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Sign-in is temporarily unavailable. Please try again shortly.',
        };
      }

      return {
        code: 'LOGIN_FAILED',
        message: 'We couldn’t sign you in. Please try again.',
      };
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ message: "Invalid origin" }, { status: 403 });
  try {
    // Parse incoming request
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Your sign-in details are invalid. Please try again.',
        },
        { status: 400 }
      );
    }

    // Validate request structure
    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Please provide your email address and password.',
        },
        { status: 400 }
      );
    }

    const { email, password } = body as {
      email?: unknown;
      password?: unknown;
    };

    // Validate required fields
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          code: 'MISSING_CREDENTIALS',
          message: 'Email and password are required.',
        },
        { status: 400 }
      );
    }

    // Basic email format validation
    const normalizedEmail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_EMAIL',
          message: 'Please enter a valid email address.',
        },
        { status: 400 }
      );
    }

    // Forward credentials to authentication service
    const upstream = await fetch(BACKEND_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
        'User-Agent': 'KrownBraids-Frontend/1.0',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        email: normalizedEmail,
        password,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const contentType = upstream.headers.get('content-type') ?? '';
    const raw = await upstream.text();

    // Detect ngrok warning pages or unexpected HTML responses
    if (
      contentType.includes('text/html') ||
      raw.trimStart().toLowerCase().startsWith('<!doctype html') ||
      raw.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error("[auth login] Authentication service returned HTML");

      return NextResponse.json(
        {
          success: false,
          code: 'AUTH_SERVICE_UNAVAILABLE',
          message: 'Sign-in is temporarily unavailable. Please try again shortly.',
        },
        { status: 503 }
      );
    }

    // Parse backend JSON safely
    let backendData: unknown = null;

    if (raw.length > 0) {
      if (!contentType.includes('application/json')) {
        console.error("[auth login] Unexpected backend response");

        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_BACKEND_RESPONSE',
            message: 'We couldn’t complete your sign-in. Please try again.',
          },
          { status: 502 }
        );
      }

      try {
        backendData = JSON.parse(raw);
      } catch {
        console.error("[auth login] Invalid backend JSON");

        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_BACKEND_RESPONSE',
            message: 'We couldn’t complete your sign-in. Please try again.',
          },
          { status: 502 }
        );
      }
    }

    // Handle unsuccessful login
    if (!upstream.ok) {
      const friendlyError = getFriendlyError(upstream.status);

      console.warn("[auth login] Authentication failed");

      return NextResponse.json(
        {
          success: false,
          ...friendlyError,
        },
        { status: upstream.status }
      );
    }

    // Successful login: preserve backend token and user data
    if (!backendData || typeof backendData !== 'object') {
      console.error("[auth login] Unexpected successful response structure");

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_AUTH_RESPONSE',
          message: 'We couldn’t complete your sign-in. Please try again.',
        },
        { status: 502 }
      );
    }

    if (!backendData || typeof backendData !== "object" || !("refreshToken" in backendData)) {
      return NextResponse.json({ message: "Session unavailable" }, { status: 502 });
    }
    const { refreshToken, ...publicData } = backendData;
    if (typeof refreshToken !== "string") {
      return NextResponse.json({ message: "Session unavailable" }, { status: 502 });
    }
    return setRefreshCookie(NextResponse.json(publicData, {
      status: upstream.status,
      headers: {
        'Cache-Control': 'no-store',
      },
    }), refreshToken);
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error("[auth login] Proxy failed");

    return NextResponse.json(
      {
        success: false,
        code: isTimeout ? 'REQUEST_TIMEOUT' : 'AUTH_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Sign-in is taking longer than expected. Please try again.'
          : 'We’re unable to sign you in right now. Please try again shortly.',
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
