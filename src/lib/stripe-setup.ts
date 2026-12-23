import "server-only";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { siteUrl, type Plan } from "@/lib/env";
import { getSetting, setSetting, WEBHOOK_SECRET_KEY, WEBHOOK_URL_KEY } from "@/lib/settings";
import { ensureStripe, LOOKUP_KEYS, WEBHOOK_EVENTS } from "@/lib/stripe-setup-core.mjs";

/**
 * Stripe sans copier-coller d'identifiants :
 * - à chaque déploiement en production, scripts/setup-deploy.mjs crée ce qui manque
 *   (prix, portail, webhook) et enregistre le secret du webhook en base ;
 * - les prix sont retrouvés par leur « lookup key », le portail par une métadonnée.
 */

export { LOOKUP_KEYS, WEBHOOK_EVENTS };

export const webhookUrl = () => `${siteUrl}/api/webhooks/stripe`;

const ENV_PRICE: Record<Plan, string | undefined> = {
  audit_express: process.env.STRIPE_PRICE_AUDIT_EXPRESS,
  diagnostic: process.env.STRIPE_PRICE_DIAGNOSTIC,
  suivi_mensuel: process.env.STRIPE_PRICE_SUIVI_MENSUEL,
  suivi_annuel: process.env.STRIPE_PRICE_SUIVI_ANNUEL,
};

const priceCache = new Map<Plan, string>();

/** Identifiant du prix : variable STRIPE_PRICE_* si elle existe, sinon recherche par lookup key. */
export async function priceIdFor(plan: Plan): Promise<string | null> {
  if (ENV_PRICE[plan]) return ENV_PRICE[plan]!;
  const cached = priceCache.get(plan);
  if (cached) return cached;
  const list = await stripe().prices.list({ lookup_keys: [LOOKUP_KEYS[plan]], active: true, limit: 1 });
  const id = list.data[0]?.id ?? null;
  if (id) priceCache.set(plan, id);
  return id;
}

/** Retrouve l'offre à partir d'un prix Stripe (objet ou identifiant). */
export async function planFromPrice(price: string | Stripe.Price | null | undefined): Promise<Plan | null> {
  if (!price) return null;
  const id = typeof price === "string" ? price : price.id;
  for (const plan of Object.keys(LOOKUP_KEYS) as Plan[]) {
    if (ENV_PRICE[plan] === id || priceCache.get(plan) === id) return plan;
  }
  let full = typeof price === "string" ? null : price;
  if (!full) {
    try {
      full = await stripe().prices.retrieve(id);
    } catch {
      return null;
    }
  }
  // Un ancien prix (tarif modifié depuis) n'a plus de lookup key, mais garde son offre en métadonnée.
  const { lookup_key: lookup, metadata } = full;
  return (Object.keys(LOOKUP_KEYS) as Plan[]).find((p) => LOOKUP_KEYS[p] === lookup || metadata?.maavo_plan === p) ?? null;
}

let portalCache: string | null = null;

/** Configuration du portail client créée par Maavo (métadonnée maavo=1), si elle existe. */
export async function portalConfigurationId(): Promise<string | undefined> {
  if (portalCache) return portalCache;
  const list = await stripe().billingPortal.configurations.list({ active: true, limit: 100 });
  const conf = list.data.find((c) => c.metadata?.maavo === "1");
  if (conf) portalCache = conf.id;
  return conf?.id;
}

/** Secrets acceptés pour vérifier la signature du webhook : celui en base, puis la variable d'env. */
export async function webhookSecrets(): Promise<string[]> {
  const fromDb = await getSetting(WEBHOOK_SECRET_KEY).catch(() => null);
  return [fromDb, process.env.STRIPE_WEBHOOK_SECRET].filter((s): s is string => Boolean(s));
}

export type StripeStatus = {
  mode: "test" | "reel" | "absent";
  prices: Record<Plan, string | null>;
  portal: boolean;
  webhook: { exists: boolean; missingEvents: string[] };
  webhookSecretSet: boolean;
  webhookUrl: string;
  siteIsPublic: boolean;
  error?: string;
};

export async function stripeStatus(): Promise<StripeStatus> {
  const key = process.env.STRIPE_LIVE_SECRET_KEY || process.env.STRIPE_SECRET_KEY || "";
  const base: StripeStatus = {
    mode: !key ? "absent" : key.startsWith("sk_live") || key.startsWith("rk_live") ? "reel" : "test",
    prices: { audit_express: null, diagnostic: null, suivi_mensuel: null, suivi_annuel: null },
    portal: false,
    webhook: { exists: false, missingEvents: [...WEBHOOK_EVENTS] },
    webhookSecretSet: false,
    webhookUrl: webhookUrl(),
    siteIsPublic: siteUrl.startsWith("https://"),
  };
  try {
    base.webhookSecretSet = (await webhookSecrets()).length > 0;
  } catch {}
  if (!key) return base;
  try {
    for (const plan of Object.keys(LOOKUP_KEYS) as Plan[]) base.prices[plan] = await priceIdFor(plan);
    base.portal = Boolean(await portalConfigurationId());
    const hooks = await stripe().webhookEndpoints.list({ limit: 100 });
    const hook = hooks.data.find((h) => h.url === base.webhookUrl && h.status === "enabled");
    if (hook) {
      const enabled = new Set<string>(hook.enabled_events);
      base.webhook = {
        exists: true,
        missingEvents: enabled.has("*") ? [] : WEBHOOK_EVENTS.filter((e) => !enabled.has(e)),
      };
    }
  } catch (e) {
    base.error = (e as Error).message;
  }
  return base;
}

/** Bouton de /admin/paiements : même configuration que celle du déploiement. */
export async function setupStripe(opts: { recreateWebhook: boolean }): Promise<{ done: string[] }> {
  const url = webhookUrl();
  const [secret, savedUrl] = await Promise.all([getSetting(WEBHOOK_SECRET_KEY), getSetting(WEBHOOK_URL_KEY)]);
  const r = await ensureStripe(stripe(), {
    siteUrl,
    hasSecret: Boolean(secret && savedUrl === url),
    recreateWebhook: opts.recreateWebhook,
  });
  if (r.webhookSecret) {
    await setSetting(WEBHOOK_SECRET_KEY, r.webhookSecret);
    await setSetting(WEBHOOK_URL_KEY, url);
    r.done.push("Secret du webhook enregistré automatiquement.");
  }
  for (const [plan, id] of Object.entries(r.priceIds) as [Plan, string][]) priceCache.set(plan, id);
  portalCache = null;
  return { done: r.done };
}
