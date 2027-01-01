import { NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/env";
import { canSendEmail, loginCodeEmail, sendEmail } from "@/lib/email";
import { isValidEmail } from "@/lib/validation";

function safeNext(next: unknown) {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
}

/**
 * Envoie le code de connexion par Resend (expéditeur Maavo, e-mail en français).
 * Sans RESEND_API_KEY : 501, le formulaire passe par l'envoi par défaut de Supabase.
 * Limites : 3 demandes par adresse et 10 par connexion internet, par tranche de 10 minutes.
 */
export async function POST(req: Request) {
  if (!canSendEmail()) return NextResponse.json({ mode: "supabase" }, { status: 501 });

  const body = (await req.json().catch(() => ({}))) as { email?: string; next?: string };
  const email = (body.email ?? "").trim().toLowerCase();
  if (!isValidEmail(email)) return NextResponse.json({ error: "Cette adresse e-mail ne semble pas valide." }, { status: 400 });
  const next = safeNext(body.next);
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || null;

  const since = new Date(Date.now() - 10 * 60_000).toISOString();
  const [{ count: perEmail }, { count: perIp }] = await Promise.all([
    db().from("auth_requests").select("id", { count: "exact", head: true }).eq("email", email).gte("created_at", since),
    ip
      ? db().from("auth_requests").select("id", { count: "exact", head: true }).eq("ip", ip).gte("created_at", since)
      : Promise.resolve({ count: 0 }),
  ]);
  if ((perEmail ?? 0) >= 3 || (perIp ?? 0) >= 10) {
    return NextResponse.json({ error: "Trop de demandes. Attends quelques minutes avant de redemander un code." }, { status: 429 });
  }
  await db().from("auth_requests").insert({ email, ip });

  // Code à 6 chiffres + lien (le compte est créé au besoin, comme avec l'envoi par défaut).
  const redirectTo = `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}`;
  let { data, error } = await db().auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo } });
  if (error) {
    await db().auth.admin.createUser({ email, email_confirm: true }).catch(() => null);
    ({ data, error } = await db().auth.admin.generateLink({ type: "magiclink", email, options: { redirectTo } }));
  }
  const otp = data?.properties?.email_otp;
  const hashed = data?.properties?.hashed_token;
  if (error || !otp || !hashed) {
    console.error("Code de connexion", error?.message ?? "pas de code renvoyé");
    return NextResponse.json({ error: "Impossible d'envoyer le code pour le moment. Réessaie dans un instant." }, { status: 500 });
  }

  const link = `${siteUrl}/auth/callback?token_hash=${encodeURIComponent(hashed)}&type=magiclink&next=${encodeURIComponent(next)}`;
  const mail = loginCodeEmail(otp, link);
  if (!(await sendEmail(email, mail.subject, mail.text).catch(() => false))) {
    console.error("Code de connexion : envoi Resend refusé");
    return NextResponse.json({ error: "Impossible d'envoyer le code pour le moment. Réessaie dans un instant." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
