import { NextResponse } from "next/server";
import { CORS_HEADERS, revokeToken } from "@/lib/oauth";

/** Révocation d'un jeton (RFC 7009). Répond toujours 200. */
export async function POST(req: Request) {
  const params = new URLSearchParams(await req.text());
  const token = params.get("token");
  if (token) await revokeToken(token).catch(() => {});
  return new NextResponse(null, { status: 200, headers: CORS_HEADERS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
