
// app/api/booking-details/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';

const GATEWAY_URL =
  process.env.BOOKING_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app';

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_REQUEST',
        message: 'We couldn't process this booking request. Please check the details and try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'FORBIDDEN',
        message: "You don't have permission to view this booking.",
      };

    case 404:
      return {
        code: 'BOOKING_NOT_FOUND',
        message: "We couldn't find this booking. It may no longer be available.",
      };

    case 409:
      return {
        code: 'BOOKING_CONFLICT',
        message: 'This booking has changed. Please refresh the page and try again.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: "You're making requests too quickly. Please wait a moment and try again.",
      };

    case 500:
    case 501:
    case 503:
      return {
        code: 'SERVICE_ERROR',
        message: "We're having trouble retrieving your booking. Please try again shortly.",
      };

    case 502:
    case 504:
      return {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Our booking service is temporarily unavailable. Please try again later.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'SERVER_ERROR',
          message: 'Something went wrong on our end. Please try again later.',
        };
      }

      return {
        code: 'REQUEST_FAILED',
        message: "We couldn't retrieve your booking. Please try again.",
      };
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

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

    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to view your booking.',
        },
        { status: 401 }
      );
    }

    const upstream = await fetch(
      `${GATEWAY_URL}/bookingservice/api/v1/auth/bookings/me/${id}`,
      {
        headers: {
          'ngrok-skip-browser-warning': 'true',
          Authorization: auth,
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      }
    );

    const responseText = await upstream.text();

    let data: unknown = null;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = null;
    }

    // Handle backend errors without exposing technical details.
    if (!upstream.ok) {
      const backendMessage =
        typeof data === 'object' && data !== null
          ? (data as Record<string, unknown>).message ||
            (data as Record<string, unknown>).error ||
            (data as Record<string, unknown>).detail
          : null;

      // Keep diagnostic information in server logs only.
      console.error('[booking-details] Backend request failed:', {
        bookingId: id,
        status: upstream.status,
        backendMessage,
      });

      const friendlyError = getFriendlyError(upstream.status);

      return NextResponse.json(
        {
          success: false,
          ...friendlyError,
        },
        { status: upstream.status }
      );
    }

    // Preserve the successful backend response.
    return NextResponse.json(data ?? {}, {
      status: upstream.status,
    });

  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error('[booking-details] Proxy failed:', {
      error: err instanceof Error ? err.message : 'Unknown error',
      timeout: isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout ? 'REQUEST_TIMEOUT' : 'SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'The request took too long. Please try again.'
          : "We couldn't connect to our booking service. Please try again later.",
      },
      { status: 502 }
    );
  }
}
