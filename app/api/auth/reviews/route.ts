
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = (
  process.env.BOOKING_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bookingservice'
).replace(/\/+$/, '');

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_REVIEW',
        message: 'Some review details are missing or invalid. Please check and try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'REVIEW_NOT_ALLOWED',
        message: 'You’re not authorised to submit this review.',
      };

    case 404:
      return {
        code: 'BOOKING_NOT_FOUND',
        message: 'We couldn’t find the booking associated with this review.',
      };

    case 409:
      return {
        code: 'REVIEW_ALREADY_EXISTS',
        message: 'A review may already exist for this booking.',
      };

    case 422:
      return {
        code: 'REVIEW_VALIDATION_FAILED',
        message: 'Your review could not be submitted. Please check your details.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'You’ve submitted too many requests. Please wait and try again.',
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
          code: 'REVIEW_SUBMISSION_FAILED',
          message: 'We couldn’t submit your review right now. Please try again.',
        };
      }

      return {
        code: 'REVIEW_SUBMISSION_FAILED',
        message: 'Unable to submit your review. Please try again.',
      };
  }
}

export async function POST(req: NextRequest) {
  try {
    // Validate authentication
    const auth = req.headers.get('authorization') ?? '';

    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in to submit a review.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Parse and validate request body
    let body: unknown;

    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_JSON',
          message: 'Your review details could not be processed. Please try again.',
        },
        { status: 400 }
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
          code: 'INVALID_REVIEW',
          message: 'Please provide valid review details.',
        },
        { status: 400 }
      );
    }

    // Forward review to the booking service
    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/reviews`,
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

    const contentType = upstream.headers.get('content-type') ?? '';
    const responseText = await upstream.text();

    // Handle empty responses
    if (!responseText.trim()) {
      if (!upstream.ok) {
        return NextResponse.json(
          {
            success: false,
            ...getFriendlyError(upstream.status),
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

    // Detect HTML and ngrok warning pages
    if (
      contentType.includes('text/html') ||
      responseText.trimStart().toLowerCase().startsWith('<!doctype html') ||
      responseText.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[reviews POST] Backend returned HTML', {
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
      console.error('[reviews POST] Unexpected response content type', {
        status: upstream.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REVIEW_RESPONSE',
          message: 'We couldn’t process your review response. Please try again.',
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
      console.error('[reviews POST] Invalid JSON response', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_REVIEW_RESPONSE',
          message: 'We couldn’t process your review response. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Handle backend errors without exposing internal details
    if (!upstream.ok) {
      console.error('[reviews POST] Review submission failed', {
        status: upstream.status,
      });

      return NextResponse.json(
        {
          success: false,
          ...getFriendlyError(upstream.status),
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

    console.error('[reviews POST] Proxy failed', {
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
          ? 'Submitting your review is taking longer than expected. Please try again.'
          : 'We’re unable to submit your review right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
