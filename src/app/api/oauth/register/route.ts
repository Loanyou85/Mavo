import { NextResponse } from "next/server";
import { CORS_HEADERS, registerClient } from "@/lib/oauth";

/** Enregistrement dynamique d'un client OAuth (RFC 7591) : Claude, Lovable, Cursor… s'enregistrent seuls. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { client_name?: unknown; redirect_uris?: unknown } | null;
  if (!body) return NextResponse.json({ error: "invalid_client_metadata" }, { status: 400, headers: CORS_HEADERS });
  try {
    const r = await registerClient(body);
    if ("error" in r) {
      return NextResponse.json(
        { error: r.error, error_description: "Adresses de retour invalides." },
        { status: 400, headers: CORS_HEADERS },
      );
    }
    return NextResponse.json(
      {
        ...r,
        client_id_issued_at: Math.floor(Date.now() / 1000),
        token_endpoint_auth_method: "none",
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
      },
      { status: 201, headers: CORS_HEADERS },
    );
  } catch (e) {
    console.error("Enregistrement OAuth", (e as Error).message);
    return NextResponse.json({ error: "server_error" }, { status: 500, headers: CORS_HEADERS });
  }
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
