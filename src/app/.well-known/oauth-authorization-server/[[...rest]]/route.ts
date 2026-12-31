import { NextResponse } from "next/server";
import { authServerMetadata, CORS_HEADERS } from "@/lib/oauth";

/** Métadonnées du serveur d'autorisation (RFC 8414). */
export function GET() {
  return NextResponse.json(authServerMetadata(), { headers: { ...CORS_HEADERS, "Cache-Control": "public, max-age=300" } });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
