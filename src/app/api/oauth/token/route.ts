import { NextResponse } from "next/server";
import { CORS_HEADERS, exchangeCode, refreshTokens } from "@/lib/oauth";

/** Échange du code d'autorisation (PKCE) et renouvellement des jetons. */
export async function POST(req: Request) {
  const type = req.headers.get("content-type") ?? "";
  let params: URLSearchParams;
  if (type.includes("application/json")) {
    const j = (await req.json().catch(() => ({}))) as Record<string, string>;
    params = new URLSearchParams(Object.entries(j).map(([k, v]) => [k, String(v)]));
  } else {
    params = new URLSearchParams(await req.text());
  }

  // client_id dans le corps, ou dans l'en-tête Basic (client_secret ignoré : clients publics).
  let clientId = params.get("client_id");
  const basic = req.headers.get("authorization")?.match(/^Basic\s+(.+)$/i)?.[1];
  if (!clientId && basic) {
    try {
      clientId = decodeURIComponent(Buffer.from(basic, "base64").toString("utf8").split(":")[0]);
    } catch {}
  }

  const headers = { ...CORS_HEADERS, "Cache-Control": "no-store", Pragma: "no-cache" };
  const bad = (error: string, error_description?: string, status = 400) =>
    NextResponse.json({ error, error_description }, { status, headers });

  try {
    const grant = params.get("grant_type");
    let r;
    if (grant === "authorization_code") {
      const code = params.get("code");
      const redirectUri = params.get("redirect_uri");
      const verifier = params.get("code_verifier");
      if (!code || !redirectUri || !verifier || !clientId) return bad("invalid_request", "Paramètres manquants.");
      r = await exchangeCode({ code, clientId, redirectUri, verifier });
    } else if (grant === "refresh_token") {
      const refresh = params.get("refresh_token");
      if (!refresh) return bad("invalid_request", "refresh_token manquant.");
      r = await refreshTokens({ refreshToken: refresh, clientId });
    } else {
      return bad("unsupported_grant_type");
    }
    if ("error" in r) return bad(r.error, r.error_description);
    return NextResponse.json({ ...r, token_type: "Bearer", scope: "maavo" }, { headers });
  } catch (e) {
    console.error("Jeton OAuth", (e as Error).message);
    return bad("server_error", undefined, 500);
  }
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
