import { NextRequest, NextResponse } from "next/server";
import { bookingOrigin, refreshCookie, sameOrigin, setRefreshCookie } from "../customerSession";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  const credential = request.cookies.get(refreshCookie)?.value;
  if (!credential) return new NextResponse(null, { status: 204 });
  const origin = bookingOrigin();
  if (!origin) return new NextResponse(null, { status: 503 });
  try {
    const upstream = await fetch(`${origin}/logout`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: credential }), signal: AbortSignal.timeout(3000),
    });
    return setRefreshCookie(new NextResponse(null, {
      status: upstream.status, headers: { "Cache-Control": "no-store" },
    }), "", 0);
  } catch {
    return setRefreshCookie(new NextResponse(null, { status: 502 }), "", 0);
  }
}
