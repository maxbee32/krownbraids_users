import { NextResponse } from "next/server";

const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  const base = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!base) return NextResponse.json({ message: "Salon service unavailable" }, { status: 503, headers });
  try {
    const response = await fetch(base + "/bservice/api/v1/auth/business/salons/public", {
      headers: { Accept: "application/json", "ngrok-skip-browser-warning": "true" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      console.warn("Public salon list returned", response.status);
      return NextResponse.json({ message: "Unable to load public salons" }, { status: response.status, headers });
    }
    const data: unknown = await response.json();
    if (!Array.isArray(data)) throw new Error("Invalid public salon list");
    // The public endpoint selects ACTIVE salons but its DTO may omit status.
    const salons = data
      .filter(row => row && typeof row === "object" && row.id != null &&
        (row.status == null || row.status === "ACTIVE"))
      .map(row => ({ ...row, status: "ACTIVE" }));
    return NextResponse.json(salons, { headers });
  } catch {
    return NextResponse.json({ message: "Public salon list unavailable" }, { status: 502, headers });
  }
}
