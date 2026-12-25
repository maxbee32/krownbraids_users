// Preserve signed S3 query parameters byte for byte.
export function signedSalonPhoto(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("https://")) return;
  try {
    const url = new URL(value);
    if (!url.username && !url.password && !url.port &&
        /(^|\.)s3([.-][a-z0-9-]+)*\.amazonaws\.com$/i.test(url.hostname) &&
        url.searchParams.has("X-Amz-Signature")) return value;
  } catch {
    return;
  }
}

export function customerProfilePhoto(salon: object): string | undefined {
  if ("profileImageUrl" in salon && typeof salon.profileImageUrl === "string") {
    return salon.profileImageUrl.trim() || undefined;
  }
}
