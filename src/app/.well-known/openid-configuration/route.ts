import { NextResponse } from "next/server";
import { authServerMetadata, CORS_HEADERS } from "@/lib/oauth";

/** Certains clients cherchent ici les métadonnées du serveur d'autorisation. */
export function GET() {
  return NextResponse.json(authServerMetadata(), { headers: { ...CORS_HEADERS, "Cache-Control": "public, max-age=300" } });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
