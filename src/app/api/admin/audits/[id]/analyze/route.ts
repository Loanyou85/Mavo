import { NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { getUser, isAdminEmail } from "@/lib/auth";
import { captureSite } from "@/lib/analysis/screenshots";
import { analyzeWithClaude } from "@/lib/analysis/analyze";
import type { Audit } from "@/lib/types";

export const maxDuration = 120;

/**
 * PHASE 2 — préparé, NON branché.
 * Désactivé tant que ANALYSE_AUTO_ENABLED n'est pas à « 1 ». Réservé à l'admin pour l'instant.
 * Le résultat est enregistré comme BROUILLON (statut inchangé) : l'admin relit puis publie.
 * Pour automatiser plus tard : appeler analyzeWithClaude juste après la création de l'audit
 * (par exemple avec after() dans /api/audits) et passer NEXT_PUBLIC_ANALYSE_AUTO=1.
 */
export async function POST(_req: Request, ctx: RouteContext<"/api/admin/audits/[id]/analyze">) {
  if (process.env.ANALYSE_AUTO_ENABLED !== "1") {
    return NextResponse.json({ error: "Analyse automatique désactivée (phase 2)." }, { status: 404 });
  }
  const user = await getUser();
  if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Interdit." }, { status: 403 });

  const { id } = await ctx.params;
  const { data } = await db().from("audits").select("*").eq("id", id).maybeSingle();
  if (!data) return NextResponse.json({ error: "Audit introuvable." }, { status: 404 });
  const a = data as Audit;

  try {
    const captures = await captureSite(a.url);
    const result = await analyzeWithClaude({
      url: a.url,
      tool: a.tool,
      target: a.target,
      offerPrice: a.offer_price,
      numbers: { visits: a.visits, signups: a.signups, checkouts: a.checkouts, sales: a.sales, adBudget: a.ad_budget },
      captures,
    });
    await db()
      .from("audits")
      .update({
        score: result.score,
        score_message: result.score_message,
        score_confiance: result.score_confiance,
        score_action: result.score_action,
        score_mobile: result.score_mobile,
        problems: result.problems,
        mini_prompt: result.mini_prompt,
        ai_raw: result.raw,
      })
      .eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
