import { after, NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { auditAccess } from "@/lib/audit-access";
import { autoAnalysisEnabled, runAutoAnalysis, runAutoDiagnostic } from "@/lib/analysis/run";
import type { Audit } from "@/lib/types";

export const maxDuration = 300;

/**
 * Relance l'analyse automatique (bouton « Relancer l'analyse » de la page de résultat).
 * Audit pas encore prêt : relance l'audit. Diagnostic payé pas encore livré : relance le diagnostic.
 */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Audit introuvable." }, { status: 404 });
  if (!autoAnalysisEnabled()) return NextResponse.json({ error: "Analyse automatique indisponible." }, { status: 503 });
  const body = (await req.json().catch(() => ({}))) as { k?: string };

  const { data } = await db().from("audits").select("*").eq("id", id).maybeSingle();
  if (!data) return NextResponse.json({ error: "Audit introuvable." }, { status: 404 });
  const audit = data as Audit;
  const access = await auditAccess(audit, body.k ?? null);
  if (access !== "proprietaire" && access !== "admin") return NextResponse.json({ error: "Accès refusé." }, { status: 403 });

  // Une relance à la fois : pas plus d'une par minute.
  const last = audit.analysis_started_at ? new Date(audit.analysis_started_at).getTime() : 0;
  if (Date.now() - last < 60_000) return NextResponse.json({ ok: true, deja: true });

  const auditPending = audit.status !== "termine";
  const diagPending = !auditPending && audit.diagnostic_status === "en_attente";
  if (!auditPending && !diagPending) return NextResponse.json({ ok: true, rien: true });

  await db().from("audits").update({ analysis_error: null, analysis_started_at: new Date().toISOString() }).eq("id", id);
  after(() => (auditPending ? runAutoAnalysis(id) : runAutoDiagnostic(id)));
  return NextResponse.json({ ok: true });
}
