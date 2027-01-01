"use server";

import { db } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/auth";
import { ensureProfile } from "@/lib/account";
import { isToolId } from "@/lib/constants";
import { normalizeUrl } from "@/lib/validation";
import { clean, refHostOf, sourceOf } from "@/lib/suivi";

type Origine = { ref?: unknown; utm_source?: unknown } | undefined;

/** D'où vient le compte (première visite sur cet appareil). */
function sourceDe(o: Origine): string {
  return sourceOf(clean(o?.utm_source, 60), refHostOf(o?.ref));
}

export async function saveOnboarding(input: { site: string; target: string; tool: string; origine?: Origine }) {
  const user = await requireUser("/bienvenue");
  await ensureProfile(user.id, user.email);
  const site = input.site.trim() ? normalizeUrl(input.site) : null;
  if (input.site.trim() && !site) return { error: "Cette adresse ne semble pas valide. Exemple : monsaas.com" };
  await db()
    .from("profiles")
    .update({
      site_url: site,
      target: input.target.trim().slice(0, 300) || null,
      tool: isToolId(input.tool) ? input.tool : null,
      onboarded_at: new Date().toISOString(),
      source: sourceDe(input.origine),
    })
    .eq("user_id", user.id);
  return { ok: true };
}

export async function skipOnboarding(origine?: Origine) {
  const user = await requireUser("/bienvenue");
  await ensureProfile(user.id, user.email);
  await db().from("profiles").update({ onboarded_at: new Date().toISOString(), source: sourceDe(origine) }).eq("user_id", user.id).is("onboarded_at", null);
}
