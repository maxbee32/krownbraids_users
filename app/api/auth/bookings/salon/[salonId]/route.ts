
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.BOOKING_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bservice';

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_SALON_REQUEST',
        message: 'The salon booking request is invalid. Please try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'SALON_ACCESS_DENIED',
        message: 'You’re not allowed to view bookings for this salon.',
      };

    case 404:
      return {
        code: 'SALON_NOT_FOUND',
        message: 'We couldn’t find this salon.',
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
          message: 'We’re having trouble retrieving salon bookings. Please try again shortly.',
        };
      }

      return {
        code: 'SALON_BOOKINGS_FAILED',
        message: 'We couldn’t retrieve the salon bookings. Please try again.',
      };
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ salonId: string }> }
) {
  let salonId = '';

  try {
    const { salonId: id } = await params;
    salonId = id;

    // Validate salon ID
    if (!id || !/^\d+$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_SALON_ID',
          message: 'The salon ID is invalid.',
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
          message: 'Please sign in to view salon bookings.',
        },
        { status: 401 }
      );
    }

    // Request salon bookings from backend
    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/bookings/salon/${id}`,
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

    const contentType = upstream.headers.get('content-type') ?? '';
    const responseText = await upstream.text();

    let backendData: unknown = null;

    // Safely parse backend response
    if (responseText && contentType.includes('application/json')) {
      try {
        backendData = JSON.parse(responseText);
      } catch {
        console.error('[salon bookings] Invalid backend JSON', {
          salonId,
          status: upstream.status,
        });

        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_BACKEND_RESPONSE',
            message: 'We couldn’t retrieve salon bookings right now. Please try again.',
          },
          { status: 502 }
        );
      }
    }

    // Handle backend errors
    if (!upstream.ok) {
      const friendlyError = getFriendlyError(upstream.status);

      console.error('[salon bookings] Backend request failed', {
        salonId,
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
    if (responseText && !contentType.includes('application/json')) {
      console.error('[salon bookings] Unexpected backend response', {
        salonId,
        status: upstream.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_BACKEND_RESPONSE',
          message: 'We couldn’t retrieve salon bookings right now. Please try again.',
        },
        { status: 502 }
      );
    }

    // Return successful response
    return NextResponse.json(
      backendData ?? { success: true },
      { status: upstream.status }
    );
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error('[salon bookings] Proxy failed', {
      salonId,
      error: err instanceof Error ? err.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout ? 'REQUEST_TIMEOUT' : 'SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Loading salon bookings is taking longer than expected. Please try again.'
          : 'We’re unable to retrieve salon bookings right now. Please try again shortly.',
      },
      { status: isTimeout ? 504 : 502 }
    );
  }
}
