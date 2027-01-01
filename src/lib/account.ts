import "server-only";
import { db } from "@/lib/supabase/admin";
import { hasFreeAccess } from "@/lib/env";
import { tierInfo, tierOfPlan, type Tier, type TierInfo } from "@/lib/plans";

export type Profile = {
  user_id: string;
  email: string;
  first_name: string | null;
  site_url: string | null;
  target: string | null;
  tool: string | null;
  onboarded_at: string | null;
  connected_at: string | null;
  source?: string | null;
  checkout_started_at?: string | null;
  last_seen_at?: string | null;
};

export type SubscriptionRow = {
  stripe_subscription_id: string;
  status: string;
  plan: string;
  amount: number;
  interval: "month" | "year";
  current_period_end: string | null;
  cancel_at_period_end: boolean;
};

export type Account = {
  userId: string;
  email: string;
  /** Offre active (Max pour l'admin et les accès offerts), null sans abonnement. */
  tier: Tier | null;
  info: TierInfo | null;
  offered: boolean;
  subscription: SubscriptionRow | null;
  auditsThisMonth: number;
  sitesThisMonth: string[];
};

const ACTIVE = ["active", "trialing", "past_due"];

export function monthStart(d = new Date()): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

/** Crée le profil au premier passage (après la connexion). Ne remplace jamais les réponses existantes. */
export async function ensureProfile(userId: string, email: string, firstName?: string | null): Promise<Profile> {
  const { data } = await db().from("profiles").select("*").eq("user_id", userId).maybeSingle();
  if (data) {
    if (firstName && !data.first_name) {
      await db().from("profiles").update({ first_name: firstName }).eq("user_id", userId);
      data.first_name = firstName;
    }
    return data as Profile;
  }
  const row = { user_id: userId, email: email.toLowerCase(), first_name: firstName ?? null };
  const { data: created, error } = await db().from("profiles").upsert(row, { onConflict: "user_id" }).select("*").single();
  if (error) throw new Error(`Profil : ${error.message}`);
  return created as Profile;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data } = await db().from("profiles").select("*").eq("user_id", userId).maybeSingle();
  return (data as Profile | null) ?? null;
}

export async function activeSubscription(email: string): Promise<SubscriptionRow | null> {
  const { data } = await db()
    .from("subscriptions")
    .select("stripe_subscription_id, status, plan, amount, interval, current_period_end, cancel_at_period_end")
    .eq("email", email.toLowerCase())
    .in("status", ACTIVE)
    .order("created_at", { ascending: false })
    .limit(1);
  return (data?.[0] as SubscriptionRow | undefined) ?? null;
}

export async function getAccount(userId: string, email: string): Promise<Account> {
  const offered = hasFreeAccess(email);
  const subscription = await activeSubscription(email);
  const tier: Tier | null = offered ? "max" : tierOfPlan(subscription?.plan);

  const { data: rows } = await db()
    .from("site_audits")
    .select("host, competitor")
    .eq("user_id", userId)
    .gte("created_at", monthStart().toISOString())
    .neq("status", "erreur");
  const audits = rows ?? [];
  const sites = [...new Set(audits.filter((r) => !r.competitor).map((r) => r.host as string))];

  return {
    userId,
    email,
    tier,
    info: tier ? tierInfo(tier) : null,
    offered,
    subscription,
    auditsThisMonth: audits.length,
    sitesThisMonth: sites,
  };
}

/** Prénom à afficher : celui du profil, sinon le début de l'e-mail. */
export function displayName(p: Pick<Profile, "first_name" | "email"> | null, email: string): string {
  const n = p?.first_name?.trim();
  if (n) return n;
  const local = email.split("@")[0].split(/[._-]/)[0] ?? "";
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : "toi";
}
