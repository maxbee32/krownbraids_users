import { NextRequest, NextResponse } from "next/server";

const production = process.env.NODE_ENV === "production";
export const refreshCookie = production ? "__Secure-kb_customer_refresh" : "kb_customer_refresh";

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  const expected = process.env.CUSTOMER_PORTAL_ORIGIN || (production ? "" : request.nextUrl.origin);
  return Boolean(origin && expected && origin === expected);
}

export function setRefreshCookie(response: NextResponse, credential: string, maxAge = 7 * 86400) {
  response.cookies.set(refreshCookie, credential, {
    httpOnly: true, secure: production, sameSite: "strict", path: "/api/auth", maxAge,
  });
  return response;
}

export function bookingOrigin() {
  const base = process.env.BACKEND_URL?.replace(/\/+$/, "");
  return base ? `${base}/bookingservice/api/v1/auth` : undefined;
}
