"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/auth";
import { getAccount } from "@/lib/account";
import { hostOf, markFixTool, mondayOf } from "@/lib/connector";
import { createPersonalKey, revokeConnection } from "@/lib/oauth";
import { isToolId } from "@/lib/constants";
import { normalizeUrl, optionalInt } from "@/lib/validation";

export async function toggleFix(id: string, done: boolean) {
  const user = await requireUser("/app/corrections");
  const account = await getAccount(user.id, user.email);
  await markFixTool(account, id, done);
  revalidatePath("/app/corrections");
  revalidatePath("/app");
}

export async function saveFunnelWeek(formData: FormData) {
  const user = await requireUser("/app/entonnoir");
  const account = await getAccount(user.id, user.email);
  if (!account.info?.funnel) return { error: "Le suivi de l'entonnoir n'est pas inclus dans ton forfait. Mets-le à niveau pour y accéder." };
  const site = normalizeUrl(String(formData.get("site") ?? ""));
  if (!site) return { error: "Adresse du site invalide." };
  const weekRaw = String(formData.get("week") ?? "");
  const week = mondayOf(weekRaw ? new Date(weekRaw) : new Date());
  const row = {
    user_id: user.id,
    host: hostOf(site),
    week_start: week,
    visits: optionalInt(formData.get("visits")),
    signups: optionalInt(formData.get("signups")),
    checkouts: optionalInt(formData.get("checkouts")),
    sales: optionalInt(formData.get("sales")),
  };
  const { error } = await db().from("site_funnel").upsert(row, { onConflict: "user_id,host,week_start" });
  if (error) return { error: "Enregistrement impossible pour le moment." };
  revalidatePath("/app/entonnoir");
  return { ok: true };
}

export async function newPersonalKey() {
  const user = await requireUser("/app/connecteur");
  const key = await createPersonalKey(user.id);
  revalidatePath("/app/connecteur");
  return { key };
}

export async function revokeKey(id: string) {
  const user = await requireUser("/app/connecteur");
  await revokeConnection(user.id, id);
  revalidatePath("/app/connecteur");
}

export async function saveProfile(formData: FormData) {
  const user = await requireUser("/app/parametres");
  const siteRaw = String(formData.get("site") ?? "").trim();
  const site = siteRaw ? normalizeUrl(siteRaw) : null;
  if (siteRaw && !site) return { error: "Adresse du site invalide." };
  const tool = String(formData.get("tool") ?? "");
  await db()
    .from("profiles")
    .update({
      first_name: String(formData.get("first_name") ?? "").trim().slice(0, 60) || null,
      site_url: site,
      target: String(formData.get("target") ?? "").trim().slice(0, 300) || null,
      tool: isToolId(tool) ? tool : null,
    })
    .eq("user_id", user.id);
  revalidatePath("/app", "layout");
  return { ok: true };
}
