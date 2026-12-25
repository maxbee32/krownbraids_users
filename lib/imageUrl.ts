// lib/imageUrl.ts

export function resolveImageUrl(path?: string | null): string {
  if (!path || !path.trim()) return '';
  const raw = path.trim();
  // Signed service photos must retain the original query string.
  if (raw.startsWith('https://')) {
    try {
      const url = new URL(raw);
      if (!url.username && !url.password && !url.port &&
          /^[a-z0-9.-]+\.s3(?:[.-][a-z0-9-]+)?\.amazonaws\.com$/i.test(url.hostname) &&
          /^\/services\/[0-9]+\/.+/.test(url.pathname) &&
          url.searchParams.get('X-Amz-Signature')) {
        return raw;
      }
    } catch {
      return '';
    }
  }

  // Local public assets (/assets/...) — serve as-is
  if (raw.startsWith('/assets/')) {
    return raw;
  }

  // Absolute URL (services-service)
  if (/^https?:\/\//i.test(raw)) {
    const match = raw.match(/\/api\/v1\/auth\/images\/services\/(.+)$/i);
    if (match && match[1]) return `/api/uploads/service/${match[1]}`;
    return '';
  }

  // Relative "/<salonId>/<fileName>" (salon images)
  if (/^\/\d+\/[^/]+$/.test(raw)) {
    return `/api/uploads/salon/${raw.replace(/^\//, '')}`;
  }

  // Unknown shape
  return '';
}

/**
 * Resolve a booking reference image. The backend stores only the bare
 * filename (e.g. "abc123.jpg"), so we need the booking ID to build the URL.
 */
export function resolveBookingImageUrl(
  bookingId: number | string,
  filename?: string | null
): string {
  if (!filename || !filename.trim()) return '';
  if (filename.startsWith("https://")) return filename;
  const clean = filename.trim().replace(/^\//, '');
  return `/api/uploads/bookings/${bookingId}/${encodeURIComponent(clean)}`;
}