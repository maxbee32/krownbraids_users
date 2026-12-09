import { NextRequest, NextResponse } from "next/server";
import { bookingOrigin, sameOrigin } from "../customerSession";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  const origin = bookingOrigin();
  if (!origin) return new NextResponse(null, { status: 503 });
  try {
    const body: unknown = await request.json();
    const upstream = await fetch(`${origin}/users/forgot-password`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body), signal: AbortSignal.timeout(5000),
    });
    return new NextResponse(null, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
