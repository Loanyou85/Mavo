import { NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { getUser, isAdminEmail } from "@/lib/auth";
import { analyzeAudit } from "@/lib/analysis/run";
import type { Audit } from "@/lib/types";

export const maxDuration = 300;

/**
 * Relance l'analyse automatique d'un audit depuis l'admin (par exemple après un échec).
 * Le résultat est enregistré comme BROUILLON (statut inchangé) : l'admin relit puis publie.
 */
export async function POST(_req: Request, ctx: RouteContext<"/api/admin/audits/[id]/analyze">) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY n'est pas configurée." }, { status: 503 });
  }
  const user = await getUser();
  if (!user || !isAdminEmail(user.email)) return NextResponse.json({ error: "Interdit." }, { status: 403 });

  const { id } = await ctx.params;
  const { data } = await db().from("audits").select("*").eq("id", id).maybeSingle();
  if (!data) return NextResponse.json({ error: "Audit introuvable." }, { status: 404 });

  try {
    const result = await analyzeAudit(data as Audit);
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
        analysis_error: null,
      })
      .eq("id", id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
