
import { NextRequest, NextResponse } from 'next/server';

const SERVICES_URL = (
  process.env.SERVICES_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app'
)
  .replace(/\/+$/, '')
  .replace(/\/servicesservice$/, '');

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_SALON_ID',
        message: 'The salon information requested is invalid.',
      };

    case 401:
      return {
        code: 'UNAUTHENTICATED',
        message: 'Please sign in to continue.',
      };

    case 403:
      return {
        code: 'ACCESS_DENIED',
        message: 'You do not have permission to view these services.',
      };

    case 404:
      return {
        code: 'SERVICES_NOT_FOUND',
        message: 'No services could be found for this salon.',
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
        code: 'SERVICES_SERVICE_UNAVAILABLE',
        message: 'Salon services are temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'SERVICES_FETCH_FAILED',
          message: 'We couldn’t load these services right now. Please try again.',
        };
      }

      return {
        code: 'SERVICES_FETCH_FAILED',
        message: 'Unable to retrieve salon services. Please try again.',
      };
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ salonId: string }> }
) {
  try {
    const { salonId } = await params;

    // Validate salon ID.
    if (!salonId || !/^\d+$/.test(salonId)) {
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

    const BACKEND_URL =
      `${SERVICES_URL}/servicesservice/api/v1/auth/services/public/salon/${encodeURIComponent(salonId)}`;

    const auth = request.headers.get('authorization');

    // Only forward a correctly formatted Bearer token.
    if (auth && !auth.startsWith('Bearer ')) {
      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_AUTHORIZATION',
          message: 'Your authentication information is invalid.',
        },
        {
          status: 401,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    const response = await fetch(BACKEND_URL, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...(auth ? { Authorization: auth } : {}),
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const rawResponse = await response.text();
    const contentType = response.headers.get('content-type') || '';

    // Detect HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<!doctype html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[salon-services] Backend returned HTML', {
        status: response.status,
        salonId,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'SERVICES_SERVICE_UNAVAILABLE',
          message: 'Salon services are temporarily unavailable. Please try again shortly.',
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
        { success: true, data: [] },
        {
          status: response.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response.
    if (!contentType.includes('json')) {
      console.error('[salon-services] Unexpected content type', {
        status: response.status,
        contentType,
        salonId,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_SERVICES_RESPONSE',
          message: 'We couldn’t retrieve salon services. Please try again.',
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
      console.error('[salon-services] Invalid JSON response', {
        status: response.status,
        salonId,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_SERVICES_RESPONSE',
          message: 'We couldn’t retrieve salon services. Please try again.',
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    if (!response.ok) {
      console.error('[salon-services] Backend request failed', {
        status: response.status,
        salonId,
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

    // Preserve the original successful backend response.
    return NextResponse.json(data, {
      status: response.status,
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error('[salon-services] Proxy error', {
      error: error instanceof Error ? error.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'SERVICES_REQUEST_TIMEOUT'
          : 'SERVICES_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Loading salon services is taking longer than expected. Please try again.'
          : 'We’re unable to load salon services right now. Please try again shortly.',
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
