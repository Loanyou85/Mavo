import "server-only";
import { db } from "@/lib/supabase/admin";
import { captureSite, type Capture } from "@/lib/analysis/screenshots";
import { readPage, type PageText } from "@/lib/analysis/page-text";
import { analyzeWithClaude, type AiAudit } from "@/lib/analysis/analyze";
import { auditLink, resultEmail, sendEmail } from "@/lib/email";
import type { Audit } from "@/lib/types";

/**
 * Analyse automatique active : clé Claude présente et interrupteur NEXT_PUBLIC_ANALYSE_AUTO=1
 * (le même interrupteur affiche « Résultat en moins d'une minute » sur le site).
 */
export function autoAnalysisEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY) && process.env.NEXT_PUBLIC_ANALYSE_AUTO === "1";
}

/** Au-delà, la page de résultat arrête d'attendre et passe au relais manuel. */
export const ANALYSIS_TIMEOUT_MS = 4 * 60_000;

/** Captures (si un service est configuré) + texte de la page, en parallèle. */
export async function collectInputs(url: string): Promise<{ captures: Capture[]; page: PageText | null; notes: string[] }> {
  const notes: string[] = [];
  const [shots, page] = await Promise.all([
    process.env.SCREENSHOT_API_URL
      ? captureSite(url).catch((e: Error) => {
          notes.push(`captures : ${e.message}`);
          return [] as Capture[];
        })
      : Promise.resolve([] as Capture[]),
    readPage(url).catch((e: Error) => {
      notes.push(`lecture de la page : ${e.message}`);
      return null;
    }),
  ]);
  if (page?.thin) notes.push("page presque vide sans JavaScript (site rendu côté navigateur)");
  return { captures: shots, page, notes };
}

export async function analyzeAudit(a: Audit): Promise<AiAudit> {
  const { captures, page, notes } = await collectInputs(a.url);
  if (!captures.length && (!page || page.thin)) {
    throw new Error(`Impossible de lire le site (${notes.join(" ; ") || "aucune source"}).`);
  }
  return analyzeWithClaude({
    url: a.url,
    target: a.target,
    offerPrice: a.offer_price,
    numbers: { visits: a.visits, signups: a.signups, checkouts: a.checkouts, sales: a.sales, adBudget: a.ad_budget },
    captures,
    page,
  });
}

/**
 * Lancé juste après la création de l'audit (after() dans /api/audits).
 * Succès : le résultat est publié tout de suite et s'affiche sur la page du client.
 * Échec : l'erreur est notée, l'audit reste « en attente » et l'admin le termine à la main.
 */
export async function runAutoAnalysis(id: string): Promise<void> {
  const { data } = await db().from("audits").select("*").eq("id", id).maybeSingle();
  if (!data) return;
  const a = data as Audit;
  if (a.status === "termine") return;

  try {
    const r = await analyzeAudit(a);
    const { error } = await db()
      .from("audits")
      .update({
        score: r.score,
        score_message: r.score_message,
        score_confiance: r.score_confiance,
        score_action: r.score_action,
        score_mobile: r.score_mobile,
        problems: r.problems,
        mini_prompt: r.mini_prompt,
        ai_raw: r.raw,
        analysis_error: null,
        status: "termine",
        completed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("status", "en_attente");
    if (error) throw new Error(`Enregistrement : ${error.message}`);

    // Le rapport est déjà à l'écran ; l'e-mail sert seulement à le retrouver plus tard.
    const mail = resultEmail(a.url, auditLink(id, a.access_token));
    if (await sendEmail(a.email, mail.subject, mail.text).catch(() => false)) {
      await db().from("audits").update({ result_emailed_at: new Date().toISOString() }).eq("id", id);
    }
  } catch (e) {
    const message = (e as Error).message.slice(0, 500);
    console.error(`Analyse automatique ${id}`, message);
    await db().from("audits").update({ analysis_error: message }).eq("id", id);
  }
}
