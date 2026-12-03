
import { NextRequest, NextResponse } from 'next/server';

const BUSINESS_URL = (
  process.env.BUSINESS_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app'
)
  .replace(/\/+$/, '')
  .replace(/\/bservice$/, '');

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_SALON_ID',
        message: 'The salon information requested is invalid.',
      };

    case 404:
      return {
        code: 'SALON_NOT_FOUND',
        message: 'This salon could not be found or is no longer available.',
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
        code: 'SALON_SERVICE_UNAVAILABLE',
        message: 'Salon details are temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'SALON_FETCH_FAILED',
          message: 'We couldn’t load this salon right now. Please try again.',
        };
      }

      return {
        code: 'SALON_FETCH_FAILED',
        message: 'Unable to retrieve salon details. Please try again.',
      };
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    // Validate salon ID.
    if (!id || !/^\d+$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_SALON_ID',
          message: 'The salon ID is invalid.',
        },
        {
          status: 400,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const url =
      `${BUSINESS_URL}/bservice/api/v1/auth/business/salons/public/${encodeURIComponent(id)}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
        'User-Agent': 'krownbraids-server/1.0',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const text = await res.text();
    const contentType = res.headers.get('content-type') || '';

    // Detect HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      text.trimStart().toLowerCase().startsWith('<!doctype html') ||
      text.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[public-salon] Backend returned HTML', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'SALON_SERVICE_UNAVAILABLE',
          message: 'Salon details are temporarily unavailable. Please try again shortly.',
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Handle empty responses.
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
        { success: true, data: null },
        {
          status: res.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Ensure the backend returned JSON.
    if (!contentType.includes('json')) {
      console.error('[public-salon] Unexpected content type', {
        status: res.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_SALON_RESPONSE',
          message: 'We couldn’t retrieve the salon details. Please try again.',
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
      console.error('[public-salon] Invalid JSON response', {
        status: res.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_SALON_RESPONSE',
          message: 'We couldn’t retrieve the salon details. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Return a friendly error for unsuccessful backend responses.
    if (!res.ok) {
      console.error('[public-salon] Backend request failed', {
        status: res.status,
        salonId: id,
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
  } catch (err: unknown) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    console.error('[public-salon] Proxy error', {
      error: err instanceof Error ? err.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'SALON_REQUEST_TIMEOUT'
          : 'SALON_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Loading this salon is taking longer than expected. Please try again.'
          : 'We’re unable to load this salon right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
