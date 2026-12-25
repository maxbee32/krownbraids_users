import { listLooks } from "../try-on/catalogue";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  try {
    return Response.json(await listLooks(request.headers.get("authorization")), { headers });
  } catch {
    return Response.json({ message: "Unable to load hairstyles." }, { status: 502, headers });
  }
}
