
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.BOOKING_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bookingservice';

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_RESCHEDULE_REQUEST',
        message: 'Please check your rescheduling details and try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'RESCHEDULE_NOT_ALLOWED',
        message: 'You’re not allowed to reschedule this booking.',
      };

    case 404:
      return {
        code: 'BOOKING_NOT_FOUND',
        message: 'We couldn’t find this booking.',
      };

    case 409:
      return {
        code: 'BOOKING_CONFLICT',
        message: 'This booking has already been updated. Please refresh and try again.',
      };

    case 422:
      return {
        code: 'RESCHEDULE_NOT_POSSIBLE',
        message: 'This booking cannot be rescheduled to the selected time.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests. Please wait a moment and try again.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'SERVICE_UNAVAILABLE',
          message: 'We’re having trouble rescheduling your booking. Please try again shortly.',
        };
      }

      return {
        code: 'RESCHEDULE_FAILED',
        message: 'We couldn’t reschedule your booking. Please try again.',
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
          message: 'Please sign in to reschedule your booking.',
        },
        { status: 401 }
      );
    }

    // Validate request body
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REQUEST_BODY',
          message: 'Your rescheduling details are invalid. Please try again.',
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
          message: 'Please provide valid rescheduling details.',
        },
        { status: 400 }
      );
    }

    // Forward rescheduling request
    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/bookings/me/${id}/reschedule`,
      {
        method: 'PATCH',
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

    const text = await upstream.text();
    const contentType = upstream.headers.get('content-type') ?? '';

    let backendData: unknown = null;

    // Parse JSON response
    if (text.length > 0 && contentType.includes('application/json')) {
      try {
        backendData = JSON.parse(text);
      } catch {
        console.error('[bookings reschedule] Invalid backend JSON', {
          bookingId,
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

    // Handle backend errors
    if (!upstream.ok) {
      const friendlyError = getFriendlyError(upstream.status);

      console.error('[bookings reschedule] Backend request failed', {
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

    // Reject unexpected non-JSON responses
    if (text.length > 0 && !contentType.includes('application/json')) {
      console.error('[bookings reschedule] Unexpected backend response', {
        bookingId,
        status: upstream.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_BACKEND_RESPONSE',
          message: 'We couldn’t complete your rescheduling request. Please try again.',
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

    console.error('[bookings reschedule] Proxy failed', {
      bookingId,
      error: err instanceof Error ? err.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout ? 'REQUEST_TIMEOUT' : 'SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Your request is taking longer than expected. Please try again.'
          : 'We’re unable to reschedule your booking right now. Please try again shortly.',
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}
