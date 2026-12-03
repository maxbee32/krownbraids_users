
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.SUPPLIER_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/supservice';

const PRODUCTS_ENDPOINT = `${BACKEND_URL.replace(/\/+$/, '')}/api/v1/auth/marketplace/products`;

function getFriendlyError(status: number) {
  switch (status) {
    case 400:
      return {
        code: 'INVALID_REQUEST',
        message: 'Your product search request is invalid. Please check your filters and try again.',
      };

    case 401:
      return {
        code: 'UNAUTHORIZED',
        message: 'Please sign in to access this resource.',
      };

    case 403:
      return {
        code: 'ACCESS_DENIED',
        message: 'You don’t have permission to access these products.',
      };

    case 404:
      return {
        code: 'PRODUCTS_NOT_FOUND',
        message: 'We couldn’t find the requested products.',
      };

    case 429:
      return {
        code: 'TOO_MANY_REQUESTS',
        message: 'You’re searching too frequently. Please wait a moment and try again.',
      };

    case 502:
    case 503:
    case 504:
      return {
        code: 'PRODUCT_SERVICE_UNAVAILABLE',
        message: 'Products are temporarily unavailable. Please try again shortly.',
      };

    default:
      if (status >= 500) {
        return {
          code: 'PRODUCT_FETCH_FAILED',
          message: 'We couldn’t load products right now. Please try again.',
        };
      }

      return {
        code: 'PRODUCT_FETCH_FAILED',
        message: 'Unable to load products. Please try again.',
      };
  }
}

export async function GET(request: NextRequest) {
  try {
    // Preserve category, search, page, size and other query parameters.
    const qs = request.nextUrl.searchParams.toString();

    const url = qs
      ? `${PRODUCTS_ENDPOINT}?${qs}`
      : PRODUCTS_ENDPOINT;

    const backendResponse = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const contentType =
      backendResponse.headers.get('content-type') ?? '';

    const rawResponse = await backendResponse.text();

    // Detect HTML responses, including ngrok warning pages.
    if (
      contentType.includes('text/html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<!doctype html') ||
      rawResponse.trimStart().toLowerCase().startsWith('<html')
    ) {
      console.error('[marketplace-products] Backend returned HTML', {
        status: backendResponse.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'PRODUCT_SERVICE_UNAVAILABLE',
          message: 'Products are temporarily unavailable. Please try again shortly.',
          data: [],
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Validate JSON response.
    if (!contentType.includes('json')) {
      console.error('[marketplace-products] Unexpected content type', {
        status: backendResponse.status,
        contentType,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PRODUCT_RESPONSE',
          message: 'We couldn’t load products. Please try again.',
          data: [],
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
      console.error('[marketplace-products] Invalid JSON response', {
        status: backendResponse.status,
      });

      return NextResponse.json(
        {
          success: false,
          code: 'INVALID_PRODUCT_RESPONSE',
          message: 'We couldn’t load products. Please try again.',
          data: [],
        },
        {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Return friendly errors instead of exposing backend error details.
    if (!backendResponse.ok) {
      const friendlyError = getFriendlyError(backendResponse.status);

      console.error('[marketplace-products] Backend request failed', {
        status: backendResponse.status,
      });

      return NextResponse.json(
        {
          success: false,
          ...friendlyError,
          data: [],
        },
        {
          status: backendResponse.status,
          headers: { 'Cache-Control': 'no-store' },
        }
      );
    }

    // Keep the successful backend response unchanged.
    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError');

    console.error('[marketplace-products] Proxy failed', {
      error: error instanceof Error ? error.message : 'Unknown error',
      isTimeout,
    });

    return NextResponse.json(
      {
        success: false,
        code: isTimeout
          ? 'PRODUCT_REQUEST_TIMEOUT'
          : 'PRODUCT_SERVICE_UNAVAILABLE',
        message: isTimeout
          ? 'Loading products is taking longer than expected. Please try again.'
          : 'We’re unable to load products right now. Please try again shortly.',
        data: [],
      },
      {
        status: isTimeout ? 504 : 502,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
