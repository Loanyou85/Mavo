"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/auth";
import { optionalAmount, optionalInt } from "@/lib/validation";
import { mondayOf } from "@/lib/client-data";

export type ActionState = { ok?: boolean; error?: string } | null;

/** Saisie hebdomadaire de l'entonnoir (une ligne par semaine, mise à jour si elle existe). */
export async function saveFunnelEntry(_prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await requireUser("/app/entonnoir");
  const week = String(form.get("week_start") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(week)) return { error: "Semaine invalide." };
  const weekStart = mondayOf(new Date(`${week}T12:00:00Z`));
  if (weekStart > mondayOf()) return { error: "Cette semaine n'a pas encore commencé." };

  const row = {
    user_id: user.id,
    week_start: weekStart,
    visits: optionalInt(form.get("visits")),
    signups: optionalInt(form.get("signups")),
    checkouts: optionalInt(form.get("checkouts")),
    sales: optionalInt(form.get("sales")),
    ad_budget: optionalAmount(form.get("ad_budget")),
  };
  if ([row.visits, row.signups, row.checkouts, row.sales].every((v) => v === null)) {
    return { error: "Remplis au moins un chiffre." };
  }
  const { error } = await db().from("funnel_entries").upsert(row, { onConflict: "user_id,week_start" });
  if (error) return { error: "Enregistrement impossible. Réessaie." };
  revalidatePath("/app", "layout");
  return { ok: true };
}

/** Cocher / décocher une correction. */
export async function toggleFix(form: FormData) {
  const user = await requireUser("/app/corrections");
  const id = String(form.get("id") ?? "");
  const done = form.get("done") === "1";
  await db()
    .from("fixes")
    .update({ done, done_at: done ? new Date().toISOString() : null })
    .eq("id", id)
    .eq("email", user.email);
  revalidatePath("/app", "layout");
}
