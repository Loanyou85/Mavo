import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseAuth } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/env";

function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
}

/**
 * Retour du lien magique.
 * - token_hash + type : fonctionne même si le lien s'ouvre dans un autre navigateur
 *   (cas fréquent sur mobile depuis TikTok / Instagram). Modèle d'e-mail recommandé dans le README.
 * - code : flux PKCE par défaut de Supabase (même navigateur uniquement).
 */
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const supabase = await supabaseAuth();

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) return NextResponse.redirect(`${siteUrl}${next}`);
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${siteUrl}${next}`);
  }

  return NextResponse.redirect(`${siteUrl}/connexion?erreur=lien&next=${encodeURIComponent(next)}`);
}
