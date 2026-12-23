"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { setupStripe } from "@/lib/stripe-setup";

export type SetupState = { ok: boolean; done: string[]; error?: string } | null;

export async function configurerStripe(_prev: SetupState, form: FormData): Promise<SetupState> {
  await requireAdmin();
  if (!process.env.STRIPE_LIVE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY) {
    return { ok: false, done: [], error: "Aucune clé Stripe n'est posée sur Vercel." };
  }
  try {
    const r = await setupStripe({ recreateWebhook: form.get("recreer") === "1" });
    revalidatePath("/admin/paiements");
    return { ok: true, ...r };
  } catch (e) {
    return { ok: false, done: [], error: (e as Error).message };
  }
}
