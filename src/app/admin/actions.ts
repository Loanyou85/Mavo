"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";
import { finalizePrompt } from "@/lib/prompts";
import { auditLink, diagnosticEmail, resultEmail, sendEmail } from "@/lib/email";
import { isValidEmail } from "@/lib/validation";

const score = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return Number.isFinite(n) && String(v ?? "").trim() !== "" ? Math.max(0, Math.min(100, Math.round(n))) : null;
};
const text = (v: FormDataEntryValue | null) => String(v ?? "").trim();

/** Phase 1 : enregistre le résultat de l'audit express (et le publie si demandé). */
export async function saveAuditResult(form: FormData) {
  await requireAdmin();
  const id = text(form.get("id"));
  const publish = form.get("publier") === "1";

  const problems = [1, 2, 3]
    .map((i) => ({ titre: text(form.get(`p${i}_titre`)), explication: text(form.get(`p${i}_explication`)) }))
    .filter((p) => p.titre);

  const update: Record<string, unknown> = {
    score: score(form.get("score")),
    score_message: score(form.get("score_message")),
    score_confiance: score(form.get("score_confiance")),
    score_action: score(form.get("score_action")),
    score_mobile: score(form.get("score_mobile")),
    problems,
    mini_prompt: finalizePrompt(text(form.get("mini_prompt"))) || null,
  };

  if (publish) {
    if (update.score === null || problems.length < 3 || !update.mini_prompt) {
      redirect(`/admin/audits/${id}?erreur=incomplet`);
    }
    update.status = "termine";
    update.completed_at = new Date().toISOString();
  }

  await db().from("audits").update(update).eq("id", id);

  let notice = "enregistre";
  if (publish && form.get("envoyer_email") === "1") {
    const { data: a } = await db().from("audits").select("email, url, access_token").eq("id", id).single();
    if (a) {
      const mail = resultEmail(a.url, auditLink(id, a.access_token));
      const sent = await sendEmail(a.email, mail.subject, mail.text);
      if (sent) await db().from("audits").update({ result_emailed_at: new Date().toISOString() }).eq("id", id);
      notice = sent ? "envoye" : "publie-sans-email";
    }
  } else if (publish) {
    notice = "publie";
  }
  revalidatePath(`/admin/audits/${id}`);
  revalidatePath("/admin/audits");
  redirect(`/admin/audits/${id}?ok=${notice}`);
}

/** Diagnostic complet : enregistre, puis livre (crée aussi les 3 corrections dans l'espace du client). */
export async function saveDiagnostic(form: FormData) {
  await requireAdmin();
  const id = text(form.get("id"));
  const deliver = form.get("livrer") === "1";

  const plan = [1, 2, 3]
    .map((i) => ({
      titre: text(form.get(`a${i}_titre`)),
      pourquoi: text(form.get(`a${i}_pourquoi`)),
      prompt: finalizePrompt(text(form.get(`a${i}_prompt`))),
    }))
    .filter((a) => a.titre);

  const update: Record<string, unknown> = {
    leakiest_step: text(form.get("leakiest_step")) || null,
    funnel_analysis: text(form.get("funnel_analysis")) || null,
    action_plan: plan,
    full_prompt: finalizePrompt(text(form.get("full_prompt"))) || null,
  };

  const { data: audit } = await db().from("audits").select("email, url, access_token, diagnostic_status").eq("id", id).single();
  if (!audit) redirect("/admin/audits");

  let notice = "enregistre";
  if (deliver) {
    if (plan.length < 3) redirect(`/admin/audits/${id}?erreur=plan-incomplet`);
    update.diagnostic_status = "livre";
    update.diagnostic_delivered_at = new Date().toISOString();

    if (audit.diagnostic_status !== "livre") {
      const today = new Date().toISOString().slice(0, 10);
      await db()
        .from("fixes")
        .insert(plan.map((a) => ({ email: audit.email.toLowerCase(), audit_id: id, week_of: today, title: a.titre, why: a.pourquoi || null, prompt: a.prompt })));
    }
    notice = "livre";
    if (form.get("envoyer_email") === "1") {
      const mail = diagnosticEmail(audit.url, auditLink(id, audit.access_token));
      notice = (await sendEmail(audit.email, mail.subject, mail.text)) ? "livre-envoye" : "livre-sans-email";
    }
  }

  await db().from("audits").update(update).eq("id", id);
  revalidatePath(`/admin/audits/${id}`);
  redirect(`/admin/audits/${id}?ok=${notice}`);
}

/** Ajoute une correction (ex. correction de la semaine d'un client en suivi). */
export async function addFix(form: FormData) {
  await requireAdmin();
  const email = text(form.get("email")).toLowerCase();
  const title = text(form.get("title"));
  const prompt = finalizePrompt(text(form.get("prompt")));
  if (!isValidEmail(email) || !title || !prompt) redirect("/admin/clients?erreur=correction");
  await db().from("fixes").insert({
    email,
    title,
    why: text(form.get("why")) || null,
    prompt,
    week_of: text(form.get("week_of")) || new Date().toISOString().slice(0, 10),
  });
  revalidatePath("/admin/clients");
  redirect("/admin/clients?ok=correction");
}
