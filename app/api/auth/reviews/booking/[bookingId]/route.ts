
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = (
  process.env.BOOKING_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bookingservice'
).replace(/\/+$/, '');

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_BOOKING_ID',
        message: 'The booking details are invalid. Please try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'ACCESS_DENIED',
        message: 'You’re not authorised to view this review.',
      };

    case 404:
      return {
        code: 'REVIEW_NOT_FOUND',
        message: 'No review was found for this booking.',
      };

    case 409:
      return {
        code: 'REVIEW_CONFLICT',
        message: 'This review request could not be completed.',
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
        code: 'REVIEW_SERVICE_UNAVAILABLE',
        message: 'Reviews are temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'REVIEW_FETCH_FAILED',
          message: 'We couldn’t retrieve the review. Please try again.',
        };
      }

      return {
        code: 'REVIEW_FETCH_FAILED',
        message: 'Unable to retrieve the review. Please try again.',
      };
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await params;

    // Validate booking ID
    if (!bookingId || !/^\d+$/.test(bookingId)) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_BOOKING_ID',
          message: 'The booking ID is invalid.',
        },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate Bearer authentication
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to view this review.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/reviews/booking/${encodeURIComponent(bookingId)}`,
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

    const contentType = upstream.headers.get('content-type') ?? '';
    const responseText = await upstream.text();

    // Handle empty responses, including 204 No Content
    if (!responseText.trim()) {
      if (!upstream.ok) {
        const friendlyError = getFriendlyError(upstream.status);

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

      return NextResponse.json(
        { ok: true },
        {
          status: upstream.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Detect HTML responses
    if (
      contentType.includes('text/html') ||
      responseText.trimStart().toLowerCase().startsWith('<!doctype html') ||
      responseText.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[review-by-booking] Backend returned HTML', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'REVIEW_SERVICE_UNAVAILABLE',
          message: 'Reviews are temporarily unavailable. Please try again shortly.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response
    if (!contentType.includes('json')) {
      console.error('[review-by-booking] Unexpected response content type', {
        status: upstream.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REVIEW_RESPONSE',
          message: 'We couldn’t retrieve the review. Please try again.',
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
      console.error('[review-by-booking] Invalid JSON response', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REVIEW_RESPONSE',
          message: 'We couldn’t retrieve the review. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Return friendly errors instead of backend exception messages
    if (!upstream.ok) {
      const friendlyError = getFriendlyError(upstream.status);

      console.error('[review-by-booking] Backend request failed', {
        status: upstream.status,
        bookingId,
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

    // Preserve successful backend response
    return NextResponse.json(data, {
      status: upstream.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error('[review-by-booking] Proxy failed', {
      error: err instanceof Error ? err.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'REVIEW_REQUEST_TIMEOUT'
          : 'REVIEW_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Loading the review is taking longer than expected. Please try again.'
          : 'We’re unable to retrieve the review right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
