import "server-only";
import { db } from "@/lib/supabase/admin";

/** Réglages internes stockés en base (table app_settings, sans accès public). */
export async function getSetting(key: string): Promise<string | null> {
  const { data } = await db().from("app_settings").select("value").eq("key", key).maybeSingle();
  return (data?.value as string | undefined) ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const { error } = await db()
    .from("app_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw new Error(`Réglage ${key} : ${error.message}`);
}

export const WEBHOOK_SECRET_KEY = "stripe_webhook_secret";
export const WEBHOOK_URL_KEY = "stripe_webhook_url";
