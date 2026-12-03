
import { NextRequest, NextResponse } from 'next/server';

const BASE = (
  process.env.BUSINESS_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app'
).replace(/\/+$/, '');

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_SALON_ID',
        message: 'The salon details requested are invalid.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Your session has expired. Please sign in again.',
      };

    case 403:
      return {
        code: 'ACCESS_DENIED',
        message: 'You’re not authorised to view this salon.',
      };

    case 404:
      return {
        code: 'SALON_NOT_FOUND',
        message: 'We couldn’t find this salon. It may have been removed.',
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
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate salon ID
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

    const backendUrl =
      `${BASE}/bservice/api/v1/auth/business/salons/${encodeURIComponent(id)}`;

  //   const backendUrl =
  // `${BASE}/bservice/api/v1/auth/business/salons/public/${encodeURIComponent(id)}`;

    // Authentication remains optional for public salon browsing.
    const auth = request.headers.get('authorization');

    const headers: HeadersInit = {
      Accept: 'application/json',
      'ngrok-skip-browser-warning': 'true',
    };

    if (auth) {
      if (!auth.startsWith('Bearer ')) {
        return NextResponse.json(
          {
            success: false,
            code: 'INVALID_AUTHORIZATION',
            message: 'Your session is invalid. Please sign in again.',
          },
          {
            status: 401,
            headers: { 'Cache-Control': 'no-store' },
          }
        );
      }

      headers.Authorization = auth;
    }

    const response = await fetch(backendUrl, {
      method: 'GET',
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const contentType = response.headers.get('content-type') ?? '';
    const rawResponse = await response.text();

    // Detect HTML responses and ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<!doctype html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[salon-by-id] Backend returned HTML', {
        status: response.status,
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
    if (!rawResponse.trim()) {
      if (!response.ok) {
        return NextResponse.json(
          {
            success: false,
            ...getFriendlyError(response.status),
          },
          {
            status: response.status,
            headers: { 'Cache-Control': 'no-store' },
          }
        );
      }

      return NextResponse.json(
        { success: true, data: null },
        {
          status: response.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response.
    if (!contentType.includes('json')) {
      console.error('[salon-by-id] Unexpected response content type', {
        status: response.status,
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
      data = JSON.parse(rawResponse);
    } catch {
      console.error('[salon-by-id] Invalid JSON response', {
        status: response.status,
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

    // Return friendly errors instead of backend exception messages.
    if (!response.ok) {
      console.error('[salon-by-id] Backend request failed', {
        status: response.status,
        salonId: id,
      });

      return NextResponse.json(
        {
          success: false,
          ...getFriendlyError(response.status),
        },
        {
          status: response.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Preserve successful backend response structure.
    return NextResponse.json(data, {
      status: response.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error('[salon-by-id] Proxy failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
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
