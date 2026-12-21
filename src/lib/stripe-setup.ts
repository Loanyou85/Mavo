import "server-only";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { siteUrl, type Plan } from "@/lib/env";

/**
 * Configuration Stripe sans copier-coller d'identifiants :
 * les prix sont retrouvés par leur « lookup key », le portail client par une métadonnée.
 * Le bouton « Configurer Stripe » de /admin/paiements crée ce qui manque, dans le compte
 * Stripe dont la clé est posée sur Vercel (test ou réel).
 */

export const LOOKUP_KEYS: Record<Plan, string> = {
  diagnostic: "maavo_diagnostic",
  suivi_mensuel: "maavo_suivi_mensuel",
  suivi_annuel: "maavo_suivi_annuel",
};

const PRICES: Record<Plan, { amount: number; interval?: "month" | "year"; product: "diagnostic" | "suivi"; nickname: string }> = {
  diagnostic: { amount: 7900, product: "diagnostic", nickname: "Diagnostic complet — 79 €" },
  suivi_mensuel: { amount: 2400, interval: "month", product: "suivi", nickname: "Suivi — 24 €/mois" },
  suivi_annuel: { amount: 19900, interval: "year", product: "suivi", nickname: "Suivi — 199 €/an" },
};

const PRODUCTS = {
  diagnostic: {
    name: "Diagnostic complet Maavo",
    description: "Analyse de l'entonnoir, plan d'action en 3 corrections et prompt complet.",
  },
  suivi: {
    name: "Suivi Maavo",
    description: "Le diagnostic complet, puis une nouvelle correction et son prompt chaque semaine.",
  },
};

export const WEBHOOK_EVENTS: Stripe.WebhookEndpointCreateParams.EnabledEvent[] = [
  "checkout.session.completed",
  "invoice.paid",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "charge.refunded",
];

export const webhookUrl = () => `${siteUrl}/api/webhooks/stripe`;

const ENV_PRICE: Record<Plan, string | undefined> = {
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
  let lookup = typeof price === "string" ? undefined : price.lookup_key;
  if (lookup === undefined) {
    try {
      lookup = (await stripe().prices.retrieve(id)).lookup_key;
    } catch {
      return null;
    }
  }
  const found = (Object.keys(LOOKUP_KEYS) as Plan[]).find((p) => LOOKUP_KEYS[p] === lookup);
  return found ?? null;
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
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  const base: StripeStatus = {
    mode: !key ? "absent" : key.startsWith("sk_live") || key.startsWith("rk_live") ? "reel" : "test",
    prices: { diagnostic: null, suivi_mensuel: null, suivi_annuel: null },
    portal: false,
    webhook: { exists: false, missingEvents: [...WEBHOOK_EVENTS] },
    webhookSecretSet: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
    webhookUrl: webhookUrl(),
    siteIsPublic: siteUrl.startsWith("https://"),
  };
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

async function findOrCreateProduct(kind: "diagnostic" | "suivi"): Promise<string> {
  const found = await stripe().products.search({ query: `metadata['maavo']:'${kind}' AND active:'true'`, limit: 1 });
  if (found.data[0]) return found.data[0].id;
  const p = await stripe().products.create({ ...PRODUCTS[kind], metadata: { maavo: kind } });
  return p.id;
}

/**
 * Crée ce qui manque : produits, 3 prix, portail client, webhook (6 événements).
 * Renvoie le secret du webhook UNIQUEMENT s'il vient d'être créé (Stripe ne le redonne jamais).
 */
export async function setupStripe(opts: { recreateWebhook: boolean }): Promise<{ done: string[]; webhookSecret?: string }> {
  const done: string[] = [];
  const productIds = { diagnostic: "", suivi: "" };

  for (const plan of Object.keys(PRICES) as Plan[]) {
    if (await priceIdFor(plan)) continue;
    const def = PRICES[plan];
    if (!productIds[def.product]) productIds[def.product] = await findOrCreateProduct(def.product);
    const price = await stripe().prices.create({
      product: productIds[def.product],
      currency: "eur",
      unit_amount: def.amount,
      nickname: def.nickname,
      lookup_key: LOOKUP_KEYS[plan],
      transfer_lookup_key: true,
      ...(def.interval ? { recurring: { interval: def.interval } } : {}),
    });
    priceCache.set(plan, price.id);
    done.push(`Prix créé : ${def.nickname}`);
  }

  if (!(await portalConfigurationId())) {
    const monthly = (await priceIdFor("suivi_mensuel"))!;
    const yearly = (await priceIdFor("suivi_annuel"))!;
    const suiviProduct = (await stripe().prices.retrieve(monthly)).product as string;
    const conf = await stripe().billingPortal.configurations.create({
      metadata: { maavo: "1" },
      business_profile: { headline: "Maavo : gère ton abonnement et tes factures" },
      default_return_url: `${siteUrl}/app/compte`,
      features: {
        customer_update: { enabled: true, allowed_updates: ["email", "name", "address", "tax_id"] },
        invoice_history: { enabled: true },
        payment_method_update: { enabled: true },
        subscription_cancel: { enabled: true, mode: "at_period_end", proration_behavior: "none" },
        subscription_update: {
          enabled: true,
          default_allowed_updates: ["price"],
          proration_behavior: "create_prorations",
          products: [{ product: suiviProduct, prices: [monthly, yearly] }],
        },
      },
    });
    portalCache = conf.id;
    done.push("Portail client activé (résiliation, factures, carte, passage mensuel ↔ annuel)");
  }

  let webhookSecret: string | undefined;
  const url = webhookUrl();
  if (!url.startsWith("https://")) {
    done.push(`Webhook non créé : l'adresse du site (${siteUrl}) n'est pas publique.`);
  } else {
    const hooks = await stripe().webhookEndpoints.list({ limit: 100 });
    const existing = hooks.data.filter((h) => h.url === url);
    if (existing.length && opts.recreateWebhook) {
      for (const h of existing) await stripe().webhookEndpoints.del(h.id);
      done.push("Ancien webhook supprimé");
    }
    if (!existing.length || opts.recreateWebhook) {
      const hook = await stripe().webhookEndpoints.create({
        url,
        enabled_events: WEBHOOK_EVENTS,
        description: "Maavo : paiements et abonnements",
      });
      webhookSecret = hook.secret ?? undefined;
      done.push(`Webhook créé : ${url} (6 événements)`);
    } else {
      const hook = existing[0];
      const enabled = new Set<string>(hook.enabled_events);
      if (hook.status !== "enabled" || (!enabled.has("*") && WEBHOOK_EVENTS.some((e) => !enabled.has(e)))) {
        await stripe().webhookEndpoints.update(hook.id, { enabled_events: WEBHOOK_EVENTS, disabled: false });
        done.push("Webhook existant mis à jour (6 événements)");
      }
    }
  }

  if (!done.length) done.push("Tout était déjà configuré.");
  return { done, webhookSecret };
}
