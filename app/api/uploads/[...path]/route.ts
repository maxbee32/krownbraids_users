
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = (
  process.env.SUPPLIER_SERVICE_URL ||
  'https://75e6-82-36-98-104.ngrok-free.app/supservice'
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

function isValidPathSegment(segment: string): boolean {
  return (
    segment.length > 0 &&
    segment !== '.' &&
    segment !== '..' &&
    !segment.includes('/') &&
    !segment.includes('\\') &&
    !/[\u0000-\u001F\u007F]/.test(segment)
  );
}

function buildCandidateUrls(path: string[]): string[] {
  const joined = path.join('/');
  const encodedPath = path.map(encodeURIComponent).join('/');

  if (joined.startsWith('products/')) {
    return [
      `${BACKEND_URL}/api/v1/auth/images/suppliers/${encodedPath}`,
    ];
  }

  return [
    `${BACKEND_URL}/api/v1/auth/images/suppliers/products/${encodedPath}`,
    `${BACKEND_URL}/api/v1/auth/images/suppliers/${encodedPath}`,
  ];
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { path } = await context.params;

    // Validate the requested path.
    if (
      !Array.isArray(path) ||
      path.length < 2 ||
      path.length > 10 ||
      !path.every(isValidPathSegment)
    ) {
      return imageError(400);
    }

    // Only allow the expected supplier product image paths.
    if (path[0] !== 'products' && path.length < 2) {
      return imageError(400);
    }

    const candidates = buildCandidateUrls(path);

    for (const url of candidates) {
      let backendResponse: Response;

      try {
        backendResponse = await fetch(url, {
          method: 'GET',
          headers: {
            'ngrok-skip-browser-warning': 'true',
            'User-Agent': 'krownbraids-server/1.0',
            Accept: 'image/jpeg,image/png,image/webp,image/gif',
          },
          cache: 'no-store',
          signal: AbortSignal.timeout(15000),
          redirect: 'error',
        });
      } catch {
        console.error('[uploads] Supplier image request failed');

        // Do not continue to another URL when the backend is unreachable.
        return imageError(502);
      }

      if (!backendResponse.ok) {
        // Try the alternative mapping only when the image is not found.
        if (backendResponse.status === 404) {
          continue;
        }

        console.error('[uploads] Supplier image service returned an error', {
          status: backendResponse.status,
        });

        return imageError(
          backendResponse.status >= 500 ? 502 : 404
        );
      }

      const contentType = (
        backendResponse.headers.get('content-type') || ''
      )
        .split(';')[0]
        .trim()
        .toLowerCase();

      // Do not serve HTML, JSON, SVG or arbitrary backend content.
      if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
        console.error('[uploads] Backend returned an unsupported content type');

        return imageError(502);
      }

      // Check declared size before downloading the response.
      const contentLength = backendResponse.headers.get('content-length');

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

      // Check actual downloaded size as well.
      if (
        buffer.byteLength === 0 ||
        buffer.byteLength > MAX_IMAGE_SIZE
      ) {
        return imageError(
          buffer.byteLength > MAX_IMAGE_SIZE ? 413 : 502
        );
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
    }

    return imageError(404);
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.name === 'AbortError');

    console.error('[uploads] Image proxy failed', {
      type: isTimeout ? 'timeout' : 'unexpected_error',
    });

    return imageError(isTimeout ? 504 : 500);
  }
}
