/**
 * Configuration Stripe idempotente, partagée entre :
 * - le script de déploiement (scripts/setup-deploy.mjs), lancé à chaque déploiement en production ;
 * - le bouton « Configurer Stripe » de /admin/paiements.
 * JavaScript simple (pas d'alias « @/ ») pour que Node puisse l'exécuter tel quel.
 */

export const LOOKUP_KEYS = {
  audit_express: "maavo_audit_express",
  diagnostic: "maavo_diagnostic",
  suivi_mensuel: "maavo_suivi_mensuel",
  suivi_annuel: "maavo_suivi_annuel",
};

const PRICES = {
  audit_express: { amount: 299, product: "audit", nickname: "Audit express — 2,99 €" },
  diagnostic: { amount: 3900, product: "diagnostic", nickname: "Diagnostic complet — 39 €" },
  suivi_mensuel: { amount: 1900, interval: "month", product: "suivi", nickname: "Suivi — 19 €/mois" },
  suivi_annuel: { amount: 14900, interval: "year", product: "suivi", nickname: "Suivi — 149 €/an" },
};

const PRODUCTS = {
  audit: {
    name: "Audit express Maavo",
    description: "Score sur 100, tes 3 plus gros problèmes et le prompt pour corriger le premier.",
  },
  diagnostic: {
    name: "Diagnostic complet Maavo",
    description: "Analyse de l'entonnoir, plan d'action en 3 corrections et prompt complet.",
  },
  suivi: {
    name: "Suivi Maavo",
    // Abonnements : Stripe prend le libellé bancaire sur le produit (« … MAAVO » sur le relevé).
    statement_descriptor: "MAAVO",
    description: "Le diagnostic complet, puis une nouvelle correction et son prompt chaque semaine.",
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
 * Crée ce qui manque : 4 prix, portail client, webhook (6 événements).
 * Si un montant a changé dans PRICES, un nouveau prix est créé et reprend la « lookup key ».
 * L'ancien prix reste actif : les abonnés en cours gardent leur tarif.
 * - siteUrl : adresse publique (https) du site en production.
 * - hasSecret : un secret de webhook est déjà enregistré pour cette adresse.
 * Renvoie le secret du webhook UNIQUEMENT s'il vient d'être créé.
 */
export async function ensureStripe(stripe, { siteUrl, hasSecret, recreateWebhook = false }) {
  const done = [];
  const productIds = { diagnostic: "", suivi: "" };
  const priceIds = {};

  for (const plan of Object.keys(PRICES)) {
    const existing = await findPrice(stripe, plan);
    const def = PRICES[plan];
    if (existing && existing.unit_amount === def.amount) {
      priceIds[plan] = existing.id;
      continue;
    }
    if (existing) productIds[def.product] = typeof existing.product === "string" ? existing.product : existing.product.id;
    if (!productIds[def.product]) productIds[def.product] = await findOrCreateProduct(stripe, def.product);
    const price = await stripe.prices.create({
      product: productIds[def.product],
      currency: "eur",
      unit_amount: def.amount,
      nickname: def.nickname,
      lookup_key: LOOKUP_KEYS[plan],
      transfer_lookup_key: true,
      ...(def.interval ? { recurring: { interval: def.interval } } : {}),
    });
    priceIds[plan] = price.id;
    // L'ancien prix perd sa lookup key : on garde l'offre en métadonnée pour reconnaître les abonnés existants.
    if (existing) await stripe.prices.update(existing.id, { metadata: { maavo_plan: plan } });
    done.push(`Prix ${existing ? "remplacé" : "créé"} : ${def.nickname}`);
  }

  const confs = await stripe.billingPortal.configurations.list({
    active: true,
    limit: 100,
    expand: ["data.features.subscription_update.products"],
  });
  const suiviPrices = [priceIds.suivi_mensuel, priceIds.suivi_annuel];
  const portal = confs.data.find((c) => c.metadata?.maavo === "1");
  if (portal) {
    const offered = (portal.features?.subscription_update?.products ?? []).flatMap((p) => p.prices);
    if (suiviPrices.some((id) => !offered.includes(id))) {
      const monthly = await stripe.prices.retrieve(priceIds.suivi_mensuel);
      await stripe.billingPortal.configurations.update(portal.id, {
        features: {
          subscription_update: {
            enabled: true,
            default_allowed_updates: ["price"],
            proration_behavior: "create_prorations",
            products: [{ product: monthly.product, prices: suiviPrices }],
          },
        },
      });
      done.push("Portail client mis à jour (nouveaux prix du suivi)");
    }
  } else {
    const monthly = await stripe.prices.retrieve(priceIds.suivi_mensuel);
    await stripe.billingPortal.configurations.create({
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
          products: [{ product: monthly.product, prices: suiviPrices }],
        },
      },
    });
    done.push("Portail client activé (résiliation, factures, carte, passage mensuel ↔ annuel)");
  }

  let webhookSecret;
  const url = `${siteUrl}/api/webhooks/stripe`;
  if (!url.startsWith("https://")) {
    done.push(`Webhook non créé : l'adresse du site (${siteUrl}) n'est pas publique.`);
  } else {
    const hooks = await stripe.webhookEndpoints.list({ limit: 100 });
    const mine = hooks.data.filter((h) => h.metadata?.maavo === "1" || h.url === url);
    const current = mine.filter((h) => h.url === url);

    // Anciennes adresses (ex. avant le nom de domaine) : supprimées pour ne pas recevoir deux fois.
    for (const h of mine.filter((h) => h.url !== url)) {
      await stripe.webhookEndpoints.del(h.id);
      done.push(`Ancien webhook supprimé : ${h.url}`);
    }

    // Sans secret connu, on recrée : Stripe ne redonne jamais le secret d'un webhook existant.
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
