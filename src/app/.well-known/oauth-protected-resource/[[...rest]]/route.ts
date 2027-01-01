import { NextResponse } from "next/server";
import { CORS_HEADERS, protectedResourceMetadata } from "@/lib/oauth";

/** Métadonnées de la ressource protégée (RFC 9728) : le connecteur /mcp et son serveur d'autorisation. */
export function GET() {
  return NextResponse.json(protectedResourceMetadata(), { headers: { ...CORS_HEADERS, "Cache-Control": "public, max-age=300" } });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
