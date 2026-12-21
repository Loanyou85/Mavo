import "server-only";
import { db } from "@/lib/supabase/admin";
import { captureSite, type Capture } from "@/lib/analysis/screenshots";
import { readPage, type PageText } from "@/lib/analysis/page-text";
import { renderSite } from "@/lib/analysis/browser";
import { analyzeWithClaude, diagnoseWithClaude, type AiAudit } from "@/lib/analysis/analyze";
import { auditLink, diagnosticEmail, resultEmail, resultEmailsEnabled, sendEmail } from "@/lib/email";
import type { Audit } from "@/lib/types";

/**
 * Analyse automatique active : clé Claude présente, sauf si NEXT_PUBLIC_ANALYSE_AUTO=0
 * (le même interrupteur affiche « Résultat instantané » sur le site).
 */
export function autoAnalysisEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY) && process.env.NEXT_PUBLIC_ANALYSE_AUTO !== "0";
}

/** Au-delà, la page de résultat arrête d'attendre et passe au relais manuel. */
export const ANALYSIS_TIMEOUT_MS = 5 * 60_000;

/**
 * Ce que l'IA analyse, en parallèle :
 * - le site ouvert dans un vrai navigateur (texte affiché + captures mobile et ordinateur),
 *   indispensable pour les sites construits en JavaScript (Lovable, Bolt, v0…) ;
 * - le HTML brut, en secours si le navigateur échoue ;
 * - un service de captures externe, seulement s'il est configuré et que le navigateur n'a rien donné.
 */
export async function collectInputs(url: string): Promise<{ captures: Capture[]; page: PageText | null; notes: string[] }> {
  const notes: string[] = [];
  const [rendered, raw] = await Promise.all([
    renderSite(url).catch((e: Error) => {
      notes.push(`navigateur : ${e.message}`);
      return null;
    }),
    readPage(url).catch((e: Error) => {
      notes.push(`lecture de la page : ${e.message}`);
      return null;
    }),
  ]);

  let captures = rendered?.captures ?? [];
  if (!captures.length && process.env.SCREENSHOT_API_URL) {
    captures = await captureSite(url).catch((e: Error) => {
      notes.push(`captures : ${e.message}`);
      return [] as Capture[];
    });
  }
  // Le texte du navigateur (page réellement affichée) passe avant le HTML brut.
  const page = rendered && !rendered.page.thin ? rendered.page : raw && !raw.thin ? raw : (rendered?.page ?? raw);
  if (page?.thin) notes.push("page presque vide (même dans le navigateur)");
  return { captures, page, notes };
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
    // Deux essais : un site lent ou une erreur passagère ne doit pas bloquer le client.
    const r = await analyzeAudit(a).catch(async (e: Error) => {
      console.warn(`Analyse automatique ${id} : 1er essai raté, nouvel essai`, e.message);
      await new Promise((res) => setTimeout(res, 2000));
      return analyzeAudit(a);
    });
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
    if (resultEmailsEnabled() && (await sendEmail(a.email, mail.subject, mail.text).catch(() => false))) {
      await db().from("audits").update({ result_emailed_at: new Date().toISOString() }).eq("id", id);
    }
  } catch (e) {
    const message = (e as Error).message.slice(0, 500);
    console.error(`Analyse automatique ${id}`, message);
    await db().from("audits").update({ analysis_error: message }).eq("id", id);
  }
}

/** Préfixe des erreurs du diagnostic dans analysis_error (la page de résultat passe alors au relais manuel). */
export const DIAGNOSTIC_ERROR_PREFIX = "Diagnostic : ";

/**
 * Diagnostic complet automatique, lancé juste après le paiement (webhook Stripe) ou pour un accès offert.
 * Succès : livré tout de suite (page de résultat + 3 corrections dans l'espace du client).
 * Échec : l'erreur est notée, le diagnostic reste « en attente » et l'admin le termine à la main.
 */
export async function runAutoDiagnostic(id: string): Promise<void> {
  const { data } = await db().from("audits").select("*").eq("id", id).maybeSingle();
  if (!data) return;
  const a = data as Audit;
  if (a.diagnostic_status !== "en_attente") return;

  try {
    const attempt = async () => {
      const { captures, page, notes } = await collectInputs(a.url);
      if (!captures.length && (!page || page.thin)) {
        throw new Error(`Impossible de lire le site (${notes.join(" ; ") || "aucune source"}).`);
      }
      return diagnoseWithClaude({
        url: a.url,
        target: a.target,
        offerPrice: a.offer_price,
        numbers: { visits: a.visits, signups: a.signups, checkouts: a.checkouts, sales: a.sales, adBudget: a.ad_budget },
        captures,
        page,
        audit: { score: a.score, problems: a.problems ?? [] },
      });
    };
    // Deux essais, comme pour l'audit.
    const d = await attempt().catch(async (e: Error) => {
      console.warn(`Diagnostic automatique ${id} : 1er essai raté, nouvel essai`, e.message);
      await new Promise((res) => setTimeout(res, 2000));
      return attempt();
    });

    // Livraison atomique : un seul passage « en_attente » → « livre », même si le webhook arrive deux fois.
    const { data: updated, error } = await db()
      .from("audits")
      .update({
        leakiest_step: d.leakiest_step,
        funnel_analysis: d.funnel_analysis,
        action_plan: d.action_plan,
        full_prompt: d.full_prompt,
        diagnostic_status: "livre",
        diagnostic_delivered_at: new Date().toISOString(),
        analysis_error: null,
      })
      .eq("id", id)
      .eq("diagnostic_status", "en_attente")
      .select("id");
    if (error) throw new Error(`Enregistrement : ${error.message}`);
    if (!updated?.length) return; // déjà livré par un autre passage

    const today = new Date().toISOString().slice(0, 10);
    await db()
      .from("fixes")
      .insert(d.action_plan.map((x) => ({ email: a.email.toLowerCase(), audit_id: id, week_of: today, title: x.titre, why: x.pourquoi || null, prompt: x.prompt })));

    const mail = diagnosticEmail(a.url, auditLink(id, a.access_token));
    if (resultEmailsEnabled()) await sendEmail(a.email, mail.subject, mail.text).catch(() => false);
  } catch (e) {
    const message = (DIAGNOSTIC_ERROR_PREFIX + (e as Error).message).slice(0, 500);
    console.error(`Diagnostic automatique ${id}`, message);
    await db().from("audits").update({ analysis_error: message }).eq("id", id);
  }
}
