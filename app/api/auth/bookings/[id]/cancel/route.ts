import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.BOOKING_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bookingservice';

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_CANCELLATION_REQUEST',
        message: 'We couldn’t process your cancellation request. Please check the details and try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'CANCELLATION_NOT_ALLOWED',
        message: 'You’re not allowed to cancel this booking.',
      };

    case 404:
      return {
        code: 'BOOKING_NOT_FOUND',
        message: 'We couldn’t find this booking. It may no longer be available.',
      };

    case 409:
      return {
        code: 'BOOKING_CONFLICT',
        message: 'This booking has already been updated. Please refresh and try again.',
      };

    case 422:
      return {
        code: 'CANCELLATION_NOT_POSSIBLE',
        message: 'This booking can no longer be cancelled.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'You’ve made too many requests. Please wait a moment and try again.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'SERVICE_UNAVAILABLE',
          message: 'We’re having trouble processing your cancellation. Please try again shortly.',
        };
      }

      return {
        code: 'CANCELLATION_FAILED',
        message: 'We couldn’t cancel your booking. Please try again.',
      };
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let bookingId = '';

  try {
    const { id } = await params;
    bookingId = id;

    // Validate booking ID
    if (!id || !/^\d+$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_BOOKING_ID',
          message: 'The booking ID is invalid.',
        },
        { status: 400 }
      );
    }

    // Validate authentication
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to cancel your booking.',
        },
        { status: 401 }
      );
    }

    // Read optional cancellation reason
    let body: string | undefined;

    try {
      const incoming = await req.json();
      body = JSON.stringify(incoming);
    } catch {
      // An empty request body is allowed.
      body = undefined;
    }

    // Send cancellation request to backend
    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/bookings/me/${id}/cancel`,
      {
        method: 'PATCH',
        headers: {
          'ngrok-skip-browser-warning': 'true',
          Authorization: auth,
          Accept: 'application/json',
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body ? { body } : {}),
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      }
    );

    const contentType = upstream.headers.get('content-type') ?? '';
    const responseText = await upstream.text();

    // Parse backend response safely
    let backendData: unknown = null;

    if (responseText && contentType.includes('application/json')) {
      try {
        backendData = JSON.parse(responseText);
      } catch {
        console.error('[bookings cancel] Backend returned invalid JSON', {
          bookingId,
          status: upstream.status,
        });

        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_BACKEND_RESPONSE',
            message: 'We couldn’t process your cancellation right now. Please try again.',
          },
          { status: 502 }
        );
      }
    }

    // Handle unsuccessful backend responses
    if (!upstream.ok) {
      const friendlyError = getFriendlyError(upstream.status);

      // Log diagnostic information without returning backend details.
      console.error('[bookings cancel] Backend cancellation failed', {
        bookingId,
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          ...friendlyError,
        },
        { status: upstream.status }
      );
    }

    // Handle unexpected non-JSON backend responses
    if (responseText && !contentType.includes('application/json')) {
      console.error('[bookings cancel] Unexpected backend response', {
        bookingId,
        status: upstream.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_BACKEND_RESPONSE',
          message: 'Your cancellation request could not be completed. Please try again.',
        },
        { status: 502 }
      );
    }

    // Return successful backend response
    return NextResponse.json(
      backendData ?? { success: true },
      { status: upstream.status }
    );
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error('[bookings cancel] Proxy failed', {
      bookingId,
      error: err instanceof Error ? err.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout ? 'REQUEST_TIMEOUT' : 'SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Your cancellation request is taking longer than expected. Please try again.'
          : 'We’re unable to process your cancellation right now. Please try again shortly.',
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}