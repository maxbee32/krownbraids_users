import { NextRequest, NextResponse } from "next/server";
import { bookingOrigin, refreshCookie, sameOrigin, setRefreshCookie } from "../customerSession";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new NextResponse(null, { status: 403 });
  const credential = request.cookies.get(refreshCookie)?.value;
  if (!credential) return new NextResponse(null, { status: 401 });
  const origin = bookingOrigin();
  if (!origin) return new NextResponse(null, { status: 503 });
  try {
    const upstream = await fetch(`${origin}/refresh`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: credential }), signal: AbortSignal.timeout(5000),
    });
    if (!upstream.ok) return new NextResponse(null, { status: upstream.status });
    const { data } = await upstream.json();
    if (typeof data?.token !== "string" || typeof data?.refreshToken !== "string") {
      return new NextResponse(null, { status: 502 });
    }
    return setRefreshCookie(NextResponse.json({ success: true, data: { token: data.token } },
      { headers: { "Cache-Control": "no-store" } }), data.refreshToken);
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
