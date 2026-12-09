import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export function taskProof(taskId: string, bearer: string, resultUrl = "") {
  const expires = Math.floor(Date.now() / 1000) + 600;
  return `${expires}.${signature(expires, taskId, bearer, resultUrl)}`;
}

export function verifyTaskProof(value: unknown, taskId: string, bearer: string, resultUrl = "") {
  if (typeof value !== "string" || !/^\d{10}\.[0-9a-f]{64}$/.test(value)) return false;
  const [expiration, digest] = value.split(".");
  const expires = Number(expiration);
  const now = Math.floor(Date.now() / 1000);
  if (!bearer.startsWith("Bearer ") || expires <= now || expires > now + 600) return false;
  return timingSafeEqual(Buffer.from(digest, "hex"), Buffer.from(signature(expires, taskId, bearer, resultUrl), "hex"));
}

function signature(expires: number, taskId: string, bearer: string, resultUrl: string) {
  const credential = process.env.TRY_ON_RECORD_TOKEN;
  if (!credential?.trim()) throw new Error("Try-on credential is unavailable");
  const subject = createHash("sha256").update(bearer).digest("hex");
  return createHmac("sha256", credential)
    .update(JSON.stringify([resultUrl ? "completed" : "started", expires, taskId, subject, resultUrl]))
    .digest("hex");
}
