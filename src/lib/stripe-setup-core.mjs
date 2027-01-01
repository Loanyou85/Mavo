/**
 * Configuration Stripe idempotente, partagée entre :
 * - le script de déploiement (scripts/setup-deploy.mjs), lancé à chaque déploiement ;
 * - le bouton « Configurer Stripe » de /admin.
 * JavaScript simple (pas d'alias « @/ ») pour que Node puisse l'exécuter tel quel.
 *
 * Offres : Starter, Pro, Max, chacune en mensuel ou en annuel (annuel = 10 mois : 2 mois offerts).
 * Pour changer un prix : modifie PRICES ci-dessous (en centimes) ET src/lib/plans.ts, puis redéploie.
 */

export const LOOKUP_KEYS = {
  starter_mensuel: "maavo_starter_mensuel",
  starter_annuel: "maavo_starter_annuel",
  pro_mensuel: "maavo_pro_mensuel",
  pro_annuel: "maavo_pro_annuel",
  max_mensuel: "maavo_max_mensuel",
  max_annuel: "maavo_max_annuel",
};

/** Anciennes offres (avant le connecteur) : seulement pour reconnaître d'anciens abonnés. */
export const LEGACY_LOOKUP_KEYS = {
  suivi_mensuel: "maavo_suivi_mensuel",
  suivi_annuel: "maavo_suivi_annuel",
};

const PRICES = {
  starter_mensuel: { amount: 1900, interval: "month", product: "starter", nickname: "Starter — 19 €/mois" },
  starter_annuel: { amount: 19000, interval: "year", product: "starter", nickname: "Starter — 190 €/an" },
  pro_mensuel: { amount: 3900, interval: "month", product: "pro", nickname: "Pro — 39 €/mois" },
  pro_annuel: { amount: 39000, interval: "year", product: "pro", nickname: "Pro — 390 €/an" },
  max_mensuel: { amount: 7900, interval: "month", product: "max", nickname: "Max — 79 €/mois" },
  max_annuel: { amount: 79000, interval: "year", product: "max", nickname: "Max — 790 €/an" },
};

const PRODUCTS = {
  starter: {
    name: "Maavo Starter",
    statement_descriptor: "MAAVO",
    description: "Le connecteur Maavo pour 1 site : audits, score sur 100 et corrections prêtes à coller.",
  },
  pro: {
    name: "Maavo Pro",
    statement_descriptor: "MAAVO",
    description: "Le connecteur Maavo pour 3 sites, avec le suivi de l'entonnoir et le plan d'action complet.",
  },
  max: {
    name: "Maavo Max",
    statement_descriptor: "MAAVO",
    description: "Le connecteur Maavo pour 10 sites, avec le support prioritaire.",
  },
};

export const WEBHOOK_EVENTS = [
  "checkout.session.completed",
  "invoice.paid",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "charge.refunded",
];

async function findPrice(stripe, plan) {
  const list = await stripe.prices.list({ lookup_keys: [LOOKUP_KEYS[plan]], active: true, limit: 1 });
  return list.data[0] ?? null;
}

async function findOrCreateProduct(stripe, kind) {
  const list = await stripe.products.list({ active: true, limit: 100 });
  const found = list.data.find((p) => p.metadata?.maavo === kind);
  if (found) return found.id;
  const p = await stripe.products.create({ ...PRODUCTS[kind], metadata: { maavo: kind } });
  return p.id;
}

/**
 * Crée ce qui manque : 6 prix, portail client, webhook (6 événements).
 * Si un montant a changé dans PRICES, un nouveau prix est créé et reprend la « lookup key ».
 * L'ancien prix reste actif : les abonnés en cours gardent leur tarif.
 * - siteUrl : adresse publique (https) du site en production.
 * - hasSecret : un secret de webhook est déjà enregistré pour cette adresse.
 * - pricesOnly : ne touche ni au portail ni au webhook (déploiements de test).
 * Renvoie le secret du webhook UNIQUEMENT s'il vient d'être créé.
 */
export async function ensureStripe(stripe, { siteUrl, hasSecret, recreateWebhook = false, pricesOnly = false }) {
  const done = [];
  const productIds = {};
  const priceIds = {};

  for (const plan of Object.keys(PRICES)) {
    const existing = await findPrice(stripe, plan);
    const def = PRICES[plan];
    if (existing && existing.unit_amount === def.amount) {
      priceIds[plan] = existing.id;
      productIds[def.product] ??= typeof existing.product === "string" ? existing.product : existing.product.id;
      continue;
    }
    if (existing) productIds[def.product] ??= typeof existing.product === "string" ? existing.product : existing.product.id;
    if (!productIds[def.product]) productIds[def.product] = await findOrCreateProduct(stripe, def.product);
    const price = await stripe.prices.create({
      product: productIds[def.product],
      currency: "eur",
      unit_amount: def.amount,
      nickname: def.nickname,
      lookup_key: LOOKUP_KEYS[plan],
      transfer_lookup_key: true,
      recurring: { interval: def.interval },
      metadata: { maavo_plan: plan },
    });
    priceIds[plan] = price.id;
    if (existing) await stripe.prices.update(existing.id, { metadata: { maavo_plan: plan } });
    done.push(`Prix ${existing ? "remplacé" : "créé"} : ${def.nickname}`);
  }

  if (pricesOnly) {
    if (!done.length) done.push("Prix déjà en place.");
    return { done, webhookSecret: undefined, priceIds };
  }

  // Portail client : résiliation, factures, carte, et changement d'offre entre les 6 prix.
  const portalProducts = ["starter", "pro", "max"].map((kind) => ({
    product: productIds[kind],
    prices: Object.keys(PRICES)
      .filter((p) => PRICES[p].product === kind)
      .map((p) => priceIds[p]),
  }));
  const allPrices = Object.values(priceIds);
  const confs = await stripe.billingPortal.configurations.list({
    active: true,
    limit: 100,
    expand: ["data.features.subscription_update.products"],
  });
  const portal = confs.data.find((c) => c.metadata?.maavo === "1");
  const subscriptionUpdate = {
    enabled: true,
    default_allowed_updates: ["price"],
    proration_behavior: "create_prorations",
    products: portalProducts,
  };
  if (portal) {
    const offered = (portal.features?.subscription_update?.products ?? []).flatMap((p) => p.prices);
    if (allPrices.some((id) => !offered.includes(id))) {
      await stripe.billingPortal.configurations.update(portal.id, {
        default_return_url: `${siteUrl}/app/abonnement`,
        features: { subscription_update: subscriptionUpdate },
      });
      done.push("Portail client mis à jour (offres Starter, Pro, Max)");
    }
  } else {
    await stripe.billingPortal.configurations.create({
      metadata: { maavo: "1" },
      business_profile: { headline: "Maavo : gère ton abonnement et tes factures" },
      default_return_url: `${siteUrl}/app/abonnement`,
      features: {
        customer_update: { enabled: true, allowed_updates: ["email", "name", "address", "tax_id"] },
        invoice_history: { enabled: true },
        payment_method_update: { enabled: true },
        subscription_cancel: { enabled: true, mode: "at_period_end", proration_behavior: "none" },
        subscription_update: subscriptionUpdate,
      },
    });
    done.push("Portail client activé (résiliation, factures, carte, changement d'offre)");
  }

  let webhookSecret;
  const url = `${siteUrl}/api/webhooks/stripe`;
  if (!url.startsWith("https://")) {
    done.push(`Webhook non créé : l'adresse du site (${siteUrl}) n'est pas publique.`);
  } else {
    const hooks = await stripe.webhookEndpoints.list({ limit: 100 });
    const mine = hooks.data.filter((h) => h.metadata?.maavo === "1" || h.url === url);
    const current = mine.filter((h) => h.url === url);

    for (const h of mine.filter((h) => h.url !== url)) {
      await stripe.webhookEndpoints.del(h.id);
      done.push(`Ancien webhook supprimé : ${h.url}`);
    }

    const recreate = recreateWebhook || !hasSecret;
    if (current.length && recreate) {
      for (const h of current) await stripe.webhookEndpoints.del(h.id);
    }
    if (!current.length || recreate) {
      const hook = await stripe.webhookEndpoints.create({
        url,
        enabled_events: WEBHOOK_EVENTS,
        description: "Maavo : paiements et abonnements",
        metadata: { maavo: "1" },
      });
      webhookSecret = hook.secret ?? undefined;
      done.push(`Webhook créé : ${url} (6 événements)`);
    } else {
      const hook = current[0];
      const enabled = new Set(hook.enabled_events);
      if (hook.status !== "enabled" || (!enabled.has("*") && WEBHOOK_EVENTS.some((e) => !enabled.has(e)))) {
        await stripe.webhookEndpoints.update(hook.id, { enabled_events: WEBHOOK_EVENTS, disabled: false });
        done.push("Webhook existant mis à jour (6 événements)");
      }
    }
  }

  if (!done.length) done.push("Tout était déjà configuré.");
  return { done, webhookSecret, priceIds };
}
