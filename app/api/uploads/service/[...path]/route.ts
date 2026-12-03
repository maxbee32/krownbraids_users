
import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_BASE_URL =
  'https://75e6-82-36-98-104.ngrok-free.app';

const SERVICES_BASE_URL = (
  process.env.SERVICES_SERVICE_URL || DEFAULT_BASE_URL
).replace(/\/+$/, '');

const BUSINESS_BASE_URL = (
  process.env.BUSINESS_SERVICE_URL ||
  `${DEFAULT_BASE_URL}/bservice`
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

function buildCandidateUrls(path: string[]): string[] {
  const filePath = path
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  return [
    `${SERVICES_BASE_URL}/api/v1/auth/images/services/${filePath}`,
    `${BUSINESS_BASE_URL}/api/v1/auth/images/services/${filePath}`,
    `${SERVICES_BASE_URL}/servicesservice/api/v1/auth/images/services/${filePath}`,
  ];
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { path } = await context.params;

    if (
      !Array.isArray(path) ||
      path.length === 0 ||
      path.length > 10 ||
      !path.every(isSafePathSegment)
    ) {
      return imageError(400);
    }

    const candidates = buildCandidateUrls(path);

    for (const url of candidates) {
      let upstream: Response;

      try {
        upstream = await fetch(url, {
          method: 'GET',
          headers: {
            Accept: 'image/jpeg,image/png,image/webp,image/gif',
            'ngrok-skip-browser-warning': 'true',
          },
          cache: 'no-store',
          signal: AbortSignal.timeout(15000),
          redirect: 'error',
        });
      } catch {
        console.error('[service-images] Candidate request failed');

        // Try the next configured service location.
        continue;
      }

      if (!upstream.ok) {
        // A missing resource may exist on another service.
        if (upstream.status === 404) {
          continue;
        }

        // Do not hide authentication or server errors by trying
        // unrelated service locations.
        console.error('[service-images] Upstream returned an error', {
          status: upstream.status,
        });

        return imageError(
          upstream.status >= 500 ? 502 : upstream.status
        );
      }

      const contentType = (
        upstream.headers.get('content-type') || ''
      )
        .split(';')[0]
        .trim()
        .toLowerCase();

      if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
        console.error('[service-images] Unsupported content type');
        return imageError(502);
      }

      // Check the declared file size.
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

      const buffer = await upstream.arrayBuffer();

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
    }

    return imageError(404);
  } catch (error: unknown) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.name === 'AbortError');

    console.error('[service-images] Proxy failed', {
      type: isTimeout ? 'timeout' : 'unexpected_error',
    });

    return imageError(isTimeout ? 504 : 502);
  }
}
