/**
 * Lancé avant chaque build sur Vercel (npm run build) :
 *  1. installe / met à jour la base Supabase (supabase/migrations/*.sql, dans l'ordre, rejouables) ;
 *  2. configure Stripe (prix, portail client, webhook) et enregistre le secret du webhook en base.
 * En production : tout. En version de test (preview) : la base et les prix seulement
 * (le portail et le webhook de production ne sont jamais touchés depuis une preview).
 * Ne fait jamais échouer le build : en cas de souci, il l'écrit dans les journaux et continue.
 * N'affiche jamais de clé ni de secret.
 */
import { readFile, readdir } from "node:fs/promises";
import postgres from "postgres";
import Stripe from "stripe";
import { ensureStripe } from "../src/lib/stripe-setup-core.mjs";

const log = (...a) => console.log("[setup]", ...a);

const isProd = process.env.VERCEL_ENV === "production" || process.env.SETUP_FORCE === "1";
if (!isProd && process.env.VERCEL_ENV !== "preview") {
  log("ignoré (ni production ni preview)");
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
    const dir = new URL("../supabase/migrations/", import.meta.url);
    const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
    for (const f of files) {
      await sql.unsafe(await readFile(new URL(f, dir), "utf8"));
    }
    log(`base : schéma à jour (${files.join(", ")})`);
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

    const r = await ensureStripe(new Stripe(stripeKey), { siteUrl, hasSecret, pricesOnly: !isProd });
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
