type Look = { id: number; name: string; category: string; image: string };
const limit = 5 * 1024 * 1024;

function photo(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && !url.username && !url.password &&
      /(^|\.)s3([.-][a-z0-9-]+)*\.amazonaws\.com$/.test(url.hostname) &&
      /^\/(?:[a-z0-9.-]+\/)?hair-collections\/.+/.test(url.pathname) &&
      url.searchParams.has("X-Amz-Signature");
  } catch { return false; }
}

function look(row: unknown): Look | null {
  if (!row || typeof row !== "object") return null;
  const r = row as Record<string, unknown>;
  const id = Number(r.id);
  if (!Number.isSafeInteger(id) || id < 1 || (r.active ?? r.isActive) !== true ||
      typeof r.name !== "string" || !r.name.trim() || !photo(r.imageUrl)) return null;
  return { id, name: r.name.trim(), image: r.imageUrl,
    category: typeof r.styleCategory === "string" ? r.styleCategory : "" };
}

async function collections(auth: string | null, suffix = "") {
  const base = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!base) throw new Error("Missing backend configuration");
  const headers = new Headers({ Accept: "application/json", "ngrok-skip-browser-warning": "true" });
  if (auth?.startsWith("Bearer ")) headers.set("Authorization", auth);
  return fetch(base + "/aservice/api/v1/auth/hair-collections" + suffix, {
    headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(12000),
  });
}

export async function listLooks(auth: string | null) {
  const res = await collections(auth);
  if (!res.ok) throw new Error("Catalogue unavailable");
  const rows: unknown = await res.json();
  if (!Array.isArray(rows)) throw new Error("Invalid catalogue");
  const looks = rows.map(look).filter((entry): entry is Look => entry !== null);
  if (rows.length && !looks.length && rows.some(r => r?.active === true || r?.isActive === true))
    throw new Error("Catalogue image configuration invalid");
  return looks;
}

async function readImage(response: Response) {
  if (!response.ok || !response.body || Number(response.headers.get("content-length")) > limit)
    throw new Error("Invalid image response");
  const reader = response.body.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {
      await reader.cancel();
      throw new Error("Image too large");
    }
    parts.push(value);
  }
  const bytes = Buffer.concat(parts);
  if (bytes.length > 12) {
    if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
      return { bytes, name: "reference.jpg", mime: "image/jpeg" };
    if (bytes.toString("hex", 0, 8) === "89504e470d0a1a0a")
      return { bytes, name: "reference.png", mime: "image/png" };
    if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP")
      return { bytes, name: "reference.webp", mime: "image/webp" };
  }
  throw new Error("Invalid reference format");
}

export async function reference(id: string, auth: string, expectedPath: FormDataEntryValue | null) {
  if (!/^[1-9]\d{0,15}$/.test(id)) return null;
  const response = await collections(auth, "/" + id);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Could not verify hairstyle");
  const item = look(await response.json());
  if (!item || String(item.id) !== id || new URL(item.image).pathname !== expectedPath) return null;
  // Use only the fresh backend URL. Never forward customer credentials to storage.
  return readImage(await fetch(item.image, {
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(15000),
  }));
}
