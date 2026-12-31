/**
 * Accès centralisé aux variables d'environnement.
 * Les fonctions lèvent une erreur claire si une variable obligatoire manque,
 * au moment où elle sert (et pas au build).
 */

import { site } from "@/content/site";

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
  // Version de test (preview) : sa propre adresse, pour que connexion, paiement et connecteur y reviennent.
  (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : "") ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "http://localhost:3000"
).replace(/\/$/, "");

/** Adresse affichée partout. Se change dans src/content/site.ts (emailContact). */
export const contactEmail = site.emailContact;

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

/**
 * Clé Stripe : STRIPE_LIVE_SECRET_KEY (clé du mode réel, posée à la main) a la priorité sur
 * STRIPE_SECRET_KEY (posée par l'intégration Stripe de Vercel, en mode test).
 */
export function stripeSecretKey() {
  return required("STRIPE_LIVE_SECRET_KEY", process.env.STRIPE_LIVE_SECRET_KEY || process.env.STRIPE_SECRET_KEY);
}

export type { PlanKey as Plan } from "@/lib/plans";

/** E-mails autorisés sur /admin (ADMIN_EMAIL, séparés par des virgules). */
export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAIL || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/** Comptes qui reçoivent les réponses du connecteur en québécois : l'admin, plus TON_QUEBECOIS_EMAILS (séparés par des virgules). */
export function wantsQuebecois(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = [...adminEmails(), ...(process.env.TON_QUEBECOIS_EMAILS || "").split(",")].map((e) => e.trim().toLowerCase());
  return list.includes(email.toLowerCase());
}

/**
 * Accès complet offert (suivi + diagnostic, sans paiement) : les e-mails admin
 * et ceux de ACCES_OFFERT_EMAILS (séparés par des virgules).
 */
export function hasFreeAccess(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = [...adminEmails(), ...(process.env.ACCES_OFFERT_EMAILS || "").split(",")]
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}

export const isProduction = process.env.NODE_ENV === "production";
