
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = (
  process.env.BUSINESS_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bservice'
).replace(/\/+$/, '');

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

type RouteContext = {
  params: Promise<{
    path: string[];
  }>;
};

function imageError(status: number) {
  return new NextResponse(null, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function isSafePathSegment(segment: string): boolean {
  return (
    segment.length > 0 &&
    segment !== '.' &&
    segment !== '..' &&
    !segment.includes('/') &&
    !segment.includes('\\') &&
    !/[\u0000-\u001F\u007F]/.test(segment)
  );
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { path } = await context.params;

    // Validate the requested path.
    if (
      !Array.isArray(path) ||
      path.length === 0 ||
      path.length > 10 ||
      !path.every(isSafePathSegment)
    ) {
      return imageError(400);
    }

    // Encode each segment separately to preserve directory separators.
    const encodedPath = path
      .map((segment) => encodeURIComponent(segment))
      .join('/');

    const url =
      `${BACKEND_URL}/api/v1/auth/business/salons/images/${encodedPath}`;

    const backendResponse = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'image/jpeg,image/png,image/webp,image/gif',
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
      redirect: 'error',
    });

    if (!backendResponse.ok) {
      console.error('[salon-images] Backend image request failed', {
        status: backendResponse.status,
      });

      return imageError(
        backendResponse.status === 404
          ? 404
          : backendResponse.status >= 500
            ? 502
            : backendResponse.status
      );
    }

    // Validate the returned content type.
    const contentType = (
      backendResponse.headers.get('content-type') || ''
    )
      .split(';')[0]
      .trim()
      .toLowerCase();

    if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
      console.error('[salon-images] Unsupported image content type');
      return imageError(502);
    }

    // Check the declared size before downloading.
    const contentLength =
      backendResponse.headers.get('content-length');

    if (contentLength !== null) {
      const declaredSize = Number(contentLength);

      if (
        !Number.isFinite(declaredSize) ||
        declaredSize < 0 ||
        declaredSize > MAX_IMAGE_SIZE
      ) {
        return imageError(413);
      }
    }

    const buffer = await backendResponse.arrayBuffer();

    // Verify the actual downloaded size.
    if (buffer.byteLength === 0) {
      return imageError(502);
    }

    if (buffer.byteLength > MAX_IMAGE_SIZE) {
      return imageError(413);
    }

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(buffer.byteLength),
        'Cache-Control': 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.name === 'AbortError');

    console.error('[salon-images] Image proxy failed', {
      type: isTimeout ? 'timeout' : 'upstream_error',
    });

    return imageError(isTimeout ? 504 : 502);
  }
}
