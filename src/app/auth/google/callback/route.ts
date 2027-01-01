import { NextResponse, type NextRequest } from "next/server";
import { siteUrl } from "@/lib/env";
import { signInVerifiedEmail } from "@/lib/session";
import { ensureProfile } from "@/lib/account";

type Saved = { state: string; verifier: string; next: string };

/** Retour de Google : vérifie l'état, récupère l'e-mail vérifié, ouvre la session Maavo. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  let saved: Saved | null = null;
  try {
    saved = JSON.parse(req.cookies.get("maavo_google")?.value ?? "null") as Saved | null;
  } catch {}
  const next = saved?.next ?? "/app";
  const fail = (why: string) => {
    const res = NextResponse.redirect(`${siteUrl}/connexion?erreur=${why}&next=${encodeURIComponent(next)}`, 303);
    res.cookies.delete({ name: "maavo_google", path: "/auth/google" });
    return res;
  };

  if (sp.get("error")) return fail("google-annule");
  const code = sp.get("code");
  if (!code || !saved || sp.get("state") !== saved.state) return fail("google");

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID ?? "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        redirect_uri: `${siteUrl}/auth/google/callback`,
        grant_type: "authorization_code",
        code_verifier: saved.verifier,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const tokens = (await tokenRes.json()) as { id_token?: string; error?: string };
    if (!tokenRes.ok || !tokens.id_token) throw new Error(tokens.error ?? `HTTP ${tokenRes.status}`);

    // Jeton reçu directement de Google (connexion TLS) : son contenu peut être lu sans revérifier la signature.
    const payload = JSON.parse(Buffer.from(tokens.id_token.split(".")[1], "base64url").toString("utf8")) as {
      email?: string;
      email_verified?: boolean;
      given_name?: string;
      aud?: string;
      iss?: string;
    };
    if (payload.aud !== process.env.GOOGLE_CLIENT_ID) throw new Error("Jeton destiné à une autre application");
    if (!payload.email || payload.email_verified !== true) throw new Error("Adresse Google non vérifiée");

    const user = await signInVerifiedEmail(payload.email, { first_name: payload.given_name });
    await ensureProfile(user.id, user.email, payload.given_name ?? null);

    const res = NextResponse.redirect(`${siteUrl}${next}`, 303);
    res.cookies.delete({ name: "maavo_google", path: "/auth/google" });
    return res;
  } catch (e) {
    console.error("Connexion Google", (e as Error).message);
    return fail("google");
  }
}
