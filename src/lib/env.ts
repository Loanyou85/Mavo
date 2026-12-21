/**
 * Accès centralisé aux variables d'environnement.
 * Les fonctions lèvent une erreur claire si une variable obligatoire manque,
 * au moment où elle sert (et pas au build).
 */

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Variable d'environnement manquante : ${name}. Voir .env.example.`);
  }
  return value;
}

/**
 * URL publique du site. Sur Vercel, si NEXT_PUBLIC_SITE_URL n'est pas définie,
 * on prend le domaine de production fourni automatiquement par Vercel.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "http://localhost:3000"
).replace(/\/$/, "");

export const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

export function supabaseUrl() {
  return required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function supabaseAnonKey() {
  return required(
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function supabaseServiceKey() {
  // L'intégration Supabase de Vercel pose SUPABASE_SERVICE_ROLE_KEY (ou SUPABASE_SECRET_KEY selon la version).
  return required("SUPABASE_SERVICE_ROLE_KEY", process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY);
}

export function stripeSecretKey() {
  return required("STRIPE_SECRET_KEY", process.env.STRIPE_SECRET_KEY);
}

export function stripeWebhookSecret() {
  return required("STRIPE_WEBHOOK_SECRET", process.env.STRIPE_WEBHOOK_SECRET);
}

export type Plan = "diagnostic" | "suivi_mensuel" | "suivi_annuel";

export function stripePriceId(plan: Plan): string {
  const map: Record<Plan, [string, string | undefined]> = {
    diagnostic: ["STRIPE_PRICE_DIAGNOSTIC", process.env.STRIPE_PRICE_DIAGNOSTIC],
    suivi_mensuel: ["STRIPE_PRICE_SUIVI_MENSUEL", process.env.STRIPE_PRICE_SUIVI_MENSUEL],
    suivi_annuel: ["STRIPE_PRICE_SUIVI_ANNUEL", process.env.STRIPE_PRICE_SUIVI_ANNUEL],
  };
  const [name, value] = map[plan];
  return required(name, value);
}

export function planFromPriceId(priceId: string | null | undefined): Plan | null {
  if (!priceId) return null;
  if (priceId === process.env.STRIPE_PRICE_DIAGNOSTIC) return "diagnostic";
  if (priceId === process.env.STRIPE_PRICE_SUIVI_MENSUEL) return "suivi_mensuel";
  if (priceId === process.env.STRIPE_PRICE_SUIVI_ANNUEL) return "suivi_annuel";
  return null;
}

/** E-mails autorisés sur /admin (ADMIN_EMAIL, séparés par des virgules). */
export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAIL || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export const isProduction = process.env.NODE_ENV === "production";
