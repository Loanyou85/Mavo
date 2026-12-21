/**
 * Lancé avant chaque build sur Vercel (npm run build). En production uniquement :
 *  1. installe / met à jour la base Supabase (supabase/migrations/0001_init.sql, rejouable) ;
 *  2. configure Stripe (3 prix, portail client, webhook) et enregistre le secret du webhook en base.
 * Ne fait jamais échouer le build : en cas de souci, il l'écrit dans les journaux et continue.
 * N'affiche jamais de clé ni de secret.
 */
import { readFile } from "node:fs/promises";
import postgres from "postgres";
import Stripe from "stripe";
import { ensureStripe } from "../src/lib/stripe-setup-core.mjs";

const log = (...a) => console.log("[setup]", ...a);

if (process.env.VERCEL_ENV !== "production" && process.env.SETUP_FORCE !== "1") {
  log("ignoré (pas un déploiement de production)");
  process.exit(0);
}

const dbUrl = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
let sql = null;

// 1. Base de données
if (!dbUrl) {
  log("base : POSTGRES_URL absente, étape ignorée");
} else {
  try {
    sql = postgres(dbUrl, { ssl: process.env.SETUP_NO_SSL === "1" ? false : "require", max: 1, connect_timeout: 15, onnotice: () => {} });
    const schema = await readFile(new URL("../supabase/migrations/0001_init.sql", import.meta.url), "utf8");
    await sql.unsafe(schema);
    log("base : schéma à jour");
  } catch (e) {
    log("base : ÉCHEC", e.message);
    sql = null;
  }
}

// 2. Stripe
let siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")
).replace(/\/$/, "");

// Stripe ne suit pas les redirections : si le domaine redirige (ex. maavo.io → www.maavo.io),
// le webhook doit viser l'adresse finale.
if (siteUrl.startsWith("https://")) {
  try {
    const res = await fetch(siteUrl, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(10_000) });
    const loc = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && loc) {
      const target = new URL(loc, siteUrl);
      if (target.protocol === "https:") {
        log(`adresse : ${siteUrl} redirige vers ${target.origin}, utilisée pour le webhook`);
        siteUrl = target.origin;
      }
    }
  } catch (e) {
    log("adresse : vérification de redirection impossible", e.message);
  }
}

// La clé du mode réel (posée à la main) a la priorité sur celle de l'intégration (mode test).
const stripeKey = process.env.STRIPE_LIVE_SECRET_KEY || process.env.STRIPE_SECRET_KEY;
if (!stripeKey) {
  log("stripe : aucune clé, étape ignorée");
} else if (!sql) {
  log("stripe : base indisponible, étape ignorée (le secret du webhook doit pouvoir être enregistré)");
} else if (!siteUrl.startsWith("https://")) {
  log("stripe : adresse publique du site inconnue, étape ignorée");
} else {
  try {
    const url = `${siteUrl}/api/webhooks/stripe`;
    const rows = await sql`select key, value from public.app_settings where key in ('stripe_webhook_secret', 'stripe_webhook_url')`;
    const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    const hasSecret = Boolean(saved.stripe_webhook_secret && saved.stripe_webhook_url === url);

    const r = await ensureStripe(new Stripe(stripeKey), { siteUrl, hasSecret });
    if (r.webhookSecret) {
      await sql`
        insert into public.app_settings ${sql([
          { key: "stripe_webhook_secret", value: r.webhookSecret, updated_at: new Date() },
          { key: "stripe_webhook_url", value: url, updated_at: new Date() },
        ])}
        on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at`;
      r.done.push("secret du webhook enregistré en base");
    }
    const mode = /^(sk|rk)_live/.test(stripeKey) ? "réel" : "test";
    log(`stripe (mode ${mode}) :`, r.done.join(" · "));
  } catch (e) {
    log("stripe : ÉCHEC", e.message);
  }
}

await sql?.end({ timeout: 5 });
