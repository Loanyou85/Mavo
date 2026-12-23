import { after, NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { isToolId } from "@/lib/constants";
import { isValidEmail, normalizeUrl, optionalAmount, optionalInt } from "@/lib/validation";
import { auditCookieName } from "@/lib/audit-access";
import { getUser } from "@/lib/auth";
import { hasFreeAccess } from "@/lib/env";
import { autoAnalysisEnabled, runAutoAnalysis, runAutoDiagnostic } from "@/lib/analysis/run";

// L'analyse automatique tourne après la réponse, dans la même fonction : on lui laisse le temps.
export const maxDuration = 300;

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  // Pot de miel anti-robots : champ invisible qui doit rester vide.
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const url = normalizeUrl(String(body.url ?? ""));
  // L'outil n'est plus demandé dans l'audit : il se choisit au moment du prompt.
  const tool = isToolId(body.tool) ? body.tool : null;
  const target = String(body.target ?? "").trim().slice(0, 300);
  const offerPrice = String(body.offer_price ?? "").trim().slice(0, 100);
  const email = String(body.email ?? "").trim().toLowerCase();

  const errors: string[] = [];
  if (!url) errors.push("Le lien du site n'est pas valide.");
  if (target.length < 3) errors.push("Décris ta cible en une phrase.");
  if (!offerPrice) errors.push("Indique le prix de ton offre.");
  if (!isValidEmail(email)) errors.push("L'adresse e-mail n'est pas valide.");
  if (errors.length) return NextResponse.json({ error: errors.join(" ") }, { status: 400 });

  const user = await getUser();
  // Accès offert : le diagnostic complet est inclus d'office (il apparaît dans la file de l'admin).
  const offert = hasFreeAccess(user?.email ?? email);

  const { data, error } = await db()
    .from("audits")
    .insert({
      url,
      tool,
      target,
      offer_price: offerPrice,
      visits: optionalInt(body.visits),
      signups: optionalInt(body.signups),
      checkouts: optionalInt(body.checkouts),
      sales: optionalInt(body.sales),
      ad_budget: optionalAmount(body.ad_budget),
      email: user?.email ?? email,
      marketing_opt_in: body.marketing_opt_in === true,
      status: "en_attente",
      ...(offert ? { paid: true, diagnostic_status: "en_attente" } : {}),
    })
    .select("id, access_token")
    .single();

  if (error || !data) {
    console.error("Création d'audit impossible", error?.message);
    return NextResponse.json({ error: "Impossible d'enregistrer l'audit. Réessaie dans un instant." }, { status: 500 });
  }

  // Le client est redirigé tout de suite vers sa page de résultat, qui se met à jour seule.
  if (autoAnalysisEnabled()) {
    after(async () => {
      await runAutoAnalysis(data.id);
      if (offert) await runAutoDiagnostic(data.id); // accès offert : diagnostic complet inclus, livré dans la foulée
    });
  }

  const res = NextResponse.json({ id: data.id });
  res.cookies.set(auditCookieName(data.id), data.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
