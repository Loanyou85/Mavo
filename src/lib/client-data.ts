import "server-only";
import { db } from "@/lib/supabase/admin";
import { hasFreeAccess } from "@/lib/env";
import type { Audit, Fix, FunnelEntry, Subscription } from "@/lib/types";

export async function getAudits(email: string): Promise<Audit[]> {
  const { data } = await db().from("audits").select("*").eq("email", email).order("created_at", { ascending: false });
  return (data ?? []) as Audit[];
}

export async function getFixes(email: string): Promise<Fix[]> {
  const { data } = await db().from("fixes").select("*").eq("email", email).order("week_of", { ascending: false }).order("created_at", { ascending: false });
  return (data ?? []) as Fix[];
}

export async function getFunnel(userId: string): Promise<FunnelEntry[]> {
  const { data } = await db().from("funnel_entries").select("*").eq("user_id", userId).order("week_start", { ascending: true });
  return (data ?? []) as FunnelEntry[];
}

export async function getSubscription(email: string): Promise<Subscription | null> {
  const { data } = await db()
    .from("subscriptions")
    .select("*")
    .eq("email", email)
    .order("created_at", { ascending: false })
    .limit(5);
  const subs = (data ?? []) as Subscription[];
  const live = subs.find((s) => ["active", "trialing", "past_due"].includes(s.status));
  if (live) return live;
  if (hasFreeAccess(email)) {
    return {
      stripe_subscription_id: "offert",
      stripe_customer_id: "",
      email,
      status: "active",
      plan: "suivi_annuel",
      amount: 0,
      interval: "year",
      current_period_end: null,
      cancel_at_period_end: false,
      canceled_at: null,
      created_at: new Date(0).toISOString(),
      offert: true,
    };
  }
  return subs[0] ?? null;
}

export const isActive = (s: Subscription | null) => Boolean(s && ["active", "trialing", "past_due"].includes(s.status));

/** Lundi de la semaine (AAAA-MM-JJ), en UTC. */
export function mondayOf(d = new Date()): string {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() - day + 1);
  return x.toISOString().slice(0, 10);
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });

export const formatEuros = (cents: number) =>
  (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0 });
