
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = (
  process.env.BOOKING_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/bookingservice'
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
    bookingId: string;
    fileName: string;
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

function isSafePathSegment(value: string): boolean {
  return (
    value.length > 0 &&
    value !== '.' &&
    value !== '..' &&
    !value.includes('/') &&
    !value.includes('\\') &&
    !/[\u0000-\u001F\u007F]/.test(value)
  );
}

export async function GET(
  _req: NextRequest,
  { params }: RouteContext
) {
  try {
    const { bookingId, fileName } = await params;

    // Validate booking ID.
    if (!/^\d+$/.test(bookingId)) {
      return imageError(400);
    }

    // Validate filename.
    if (
      !isSafePathSegment(fileName) ||
      fileName.length > 255
    ) {
      return imageError(400);
    }

    const url =
      `${BACKEND_URL}/api/v1/auth/bookings/images/` +
      `${encodeURIComponent(bookingId)}/${encodeURIComponent(fileName)}`;

    const upstream = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'image/jpeg,image/png,image/webp,image/gif',
        'ngrok-skip-browser-warning': 'true',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
      redirect: 'error',
    });

    if (!upstream.ok) {
      // Do not expose internal backend response details.
      return imageError(
        upstream.status === 404
          ? 404
          : upstream.status >= 500
            ? 502
            : upstream.status
      );
    }

    const contentType = (
      upstream.headers.get('content-type') || ''
    )
      .split(';')[0]
      .trim()
      .toLowerCase();

    if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
      console.error('[booking-images] Unsupported image content type');
      return imageError(502);
    }

    // Check declared file size.
    const contentLength = upstream.headers.get('content-length');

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

    const bytes = await upstream.arrayBuffer();

    // Check actual downloaded size.
    if (bytes.byteLength === 0) {
      return imageError(502);
    }

    if (bytes.byteLength > MAX_IMAGE_SIZE) {
      return imageError(413);
    }

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.name === 'AbortError');

    console.error('[booking-images] Image request failed', {
      type: isTimeout ? 'timeout' : 'upstream_error',
    });

    return imageError(isTimeout ? 504 : 502);
  }
}
