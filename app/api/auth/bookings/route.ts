
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.BOOKING_SERVICE_URL ||
  process.env.AUTH_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bookingservice';

function getFriendlyError(status: number, action: 'CREATE' | 'FETCH') {
  const messages = {
    CREATE: {
      400: {
        code: 'INVALID_BOOKING_DATA',
        message: 'Please check your booking details and try again.',
      },
      401: {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      },
      403: {
        code: 'BOOKING_CREATION_DENIED',
        message: 'You’re not allowed to create this booking.',
      },
      404: {
        code: 'RESOURCE_NOT_FOUND',
        message: 'Some booking information could not be found. Please refresh and try again.',
      },
      409: {
        code: 'BOOKING_CONFLICT',
        message: 'This booking conflicts with an existing booking. Please choose another time.',
      },
      422: {
        code: 'BOOKING_VALIDATION_FAILED',
        message: 'Some booking details are invalid. Please review them and try again.',
      },
      429: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests. Please wait a moment and try again.',
      },
    },
    FETCH: {
      400: {
        code: 'INVALID_BOOKING_REQUEST',
        message: 'The booking request is invalid. Please try again.',
      },
      401: {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      },
      403: {
        code: 'BOOKING_ACCESS_DENIED',
        message: 'You’re not allowed to view these bookings.',
      },
      404: {
        code: 'BOOKINGS_NOT_FOUND',
        message: 'We couldn’t find your bookings.',
      },
      429: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests. Please wait a moment and try again.',
      },
    },
  };

  const actionMessages = messages[action];

  if (status in actionMessages) {
    return actionMessages[status as keyof typeof actionMessages];
  }

  if (status >= 500) {
    return {
      code: 'SERVICE_UNAVAILABLE',
      message:
        action === 'CREATE'
          ? 'We’re having trouble creating your booking. Please try again shortly.'
          : 'We’re having trouble retrieving your bookings. Please try again shortly.',
    };
  }

  return {
    code: action === 'CREATE' ? 'BOOKING_CREATION_FAILED' : 'BOOKING_FETCH_FAILED',
    message:
      action === 'CREATE'
        ? 'We couldn’t create your booking. Please try again.'
        : 'We couldn’t retrieve your bookings. Please try again.',
  };
}

async function relay(
  upstream: Response,
  action: 'CREATE' | 'FETCH'
) {
  const responseText = await upstream.text();
  const contentType = upstream.headers.get('content-type') ?? '';

  let backendData: unknown = null;

  // Parse backend JSON safely
  if (responseText && contentType.includes('application/json')) {
    try {
      backendData = JSON.parse(responseText);
    } catch {
      console.error(`[bookings ${action}] Invalid backend JSON`, {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_BACKEND_RESPONSE',
          message: 'We couldn’t process your request right now. Please try again.',
        },
        { status: 502 }
      );
    }
  }

  // Handle unsuccessful backend responses
  if (!upstream.ok) {
    const friendlyError = getFriendlyError(upstream.status, action);

    console.error(`[bookings ${action}] Backend request failed`, {
      status: upstream.status,
      contentType,
    });

    return NextResponse.json(
      {
        success: false,
        ...friendlyError,
      },
      { status: upstream.status }
    );
  }

  // Reject unexpected non-JSON responses
  if (responseText && !contentType.includes('application/json')) {
    console.error(`[bookings ${action}] Unexpected backend response`, {
      status: upstream.status,
      contentType,
    });

    return NextResponse.json(
      {
        success: false,
        code: 'INVALID_BACKEND_RESPONSE',
        message: 'We couldn’t process your request right now. Please try again.',
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    backendData ?? { success: true },
    { status: upstream.status }
  );
}

function handleProxyError(
  err: unknown,
  action: 'CREATE' | 'FETCH'
) {
  const isTimeout =
    err instanceof Error &&
    (err.name === 'TimeoutError' || err.name === 'AbortError');

  console.error(`[bookings ${action}] Proxy failed`, {
    error: err instanceof Error ? err.message : 'Unknown error',
    isTimeout,
  });

  return NextResponse.json(
    {
      success: false,
      code: isTimeout ? 'REQUEST_TIMEOUT' : 'SERVICE_UNAVAILABLE',
      message: isTimeout
        ? 'Your request is taking longer than expected. Please try again.'
        : 'We’re unable to process your request right now. Please try again shortly.',
    },
    { status: isTimeout ? 504 : 502 }
  );
}

// CREATE BOOKING
export async function POST(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to create a booking.',
        },
        { status: 401 }
      );
    }

    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Your booking details are invalid. Please try again.',
        },
        { status: 400 }
      );
    }

    if (
      body === null ||
      typeof body !== 'object' ||
      Array.isArray(body)
    ) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Please provide valid booking details.',
        },
        { status: 400 }
      );
    }

    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/bookings`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
          Authorization: auth,
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      }
    );

    return await relay(upstream, 'CREATE');
  } catch (err) {
    return handleProxyError(err, 'CREATE');
  }
}

// GET CUSTOMER BOOKINGS
export async function GET(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to view your bookings.',
        },
        { status: 401 }
      );
    }

    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/bookings/me`,
      {
        method: 'GET',
        headers: {
          'ngrok-skip-browser-warning': 'true',
          Authorization: auth,
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      }
    );

    return await relay(upstream, 'FETCH');
  } catch (err) {
    return handleProxyError(err, 'FETCH');
  }
}
