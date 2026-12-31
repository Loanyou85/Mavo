import "server-only";
import { db } from "@/lib/supabase/admin";
import { captureSite, type Capture } from "@/lib/analysis/screenshots";
import { readPage, type PageText } from "@/lib/analysis/page-text";
import { renderSite } from "@/lib/analysis/browser";
import { analyzeSite } from "@/lib/analysis/analyze";
import { isToolId } from "@/lib/constants";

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

type AuditRow = {
  id: string;
  user_id: string;
  url: string;
  host: string;
  tool: string | null;
  competitor: boolean;
  status: string;
};

/**
 * Analyse un audit « en_cours » et enregistre le résultat (+ une correction par problème).
 * Deux essais : un site lent ou une erreur passagère ne doit pas faire échouer l'audit.
 */
export async function runSiteAudit(id: string, opts: { target: string | null; problemsCount: number }): Promise<void> {
  const { data } = await db().from("site_audits").select("id, user_id, url, host, tool, competitor, status").eq("id", id).maybeSingle();
  const a = data as AuditRow | null;
  if (!a || a.status !== "en_cours") return;

  const attempt = async () => {
    const { captures, page, notes } = await collectInputs(a.url);
    if (!captures.length && (!page || page.thin)) {
      throw new Error(`Impossible de lire le site (${notes.join(" ; ") || "aucune source"}).`);
    }
    return analyzeSite({
      url: a.url,
      tool: isToolId(a.tool) ? a.tool : null,
      target: opts.target,
      competitor: a.competitor,
      problemsCount: opts.problemsCount,
      captures,
      page,
    });
  };

  try {
    const r = await attempt().catch(async (e: Error) => {
      console.warn(`Audit ${id} : 1er essai raté, nouvel essai`, e.message);
      await new Promise((res) => setTimeout(res, 1500));
      return attempt();
    });
    const { data: updated, error } = await db()
      .from("site_audits")
      .update({
        status: "termine",
        score: r.score,
        score_message: r.score_message,
        score_confiance: r.score_confiance,
        score_action: r.score_action,
        score_mobile: r.score_mobile,
        verdict: r.verdict,
        strengths: r.strengths,
        problems: r.problems,
        ai_raw: r.raw,
        error: null,
        completed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("status", "en_cours")
      .select("id");
    if (error) throw new Error(`Enregistrement : ${error.message}`);
    if (!updated?.length || a.competitor) return;

    // Les corrections précédentes du même site, pas encore faites, sont remplacées par les nouvelles.
    await db().from("site_fixes").delete().eq("user_id", a.user_id).eq("host", a.host).eq("done", false);
    await db()
      .from("site_fixes")
      .insert(
        r.problems.map((p, i) => ({
          user_id: a.user_id,
          audit_id: id,
          host: a.host,
          position: i + 1,
          title: p.titre,
          why: p.explication,
          prompt: p.prompt,
        })),
      );
  } catch (e) {
    const message = (e as Error).message.slice(0, 500);
    console.error(`Audit ${id}`, message);
    await db().from("site_audits").update({ status: "erreur", error: message }).eq("id", id).eq("status", "en_cours");
  }
}
