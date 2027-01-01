/**
 * Les 3 offres du connecteur Maavo. Source unique pour le site, le paiement et les limites.
 * Annuel = 10 mois payés : 2 mois offerts.
 * Pour changer un prix : modifie ici ET dans src/lib/stripe-setup-core.mjs (PRICES), puis redéploie.
 */

export type Tier = "starter" | "pro" | "max";
export type Billing = "mensuel" | "annuel";
export type PlanKey = `${Tier}_${Billing}`;

export type TierInfo = {
  id: Tier;
  name: string;
  tagline: string;
  monthly: number; // €/mois, paiement mensuel
  yearly: number; // €/an
  sites: number;
  auditsPerMonth: number;
  problemsPerAudit: number;
  funnel: boolean; // suivi de l'entonnoir
  competitors: boolean; // audit des concurrents
  compare: boolean; // comparaison avant / après
  priority: boolean; // support prioritaire
  features: string[];
  plusTitle?: string;
  plus?: string[];
  recommended?: boolean;
};

export const TIERS: TierInfo[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Pour trouver ce qui bloque",
    monthly: 19,
    yearly: 190,
    sites: 1,
    auditsPerMonth: 20,
    problemsPerAudit: 3,
    funnel: false,
    competitors: false,
    compare: false,
    priority: false,
    features: [
      "1 site",
      "20 audits par mois",
      "Score sur 100 et tes 3 plus gros problèmes",
      "La correction prête à coller pour ton outil",
      "Historique de tes audits",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Pour corriger chaque semaine",
    monthly: 39,
    yearly: 390,
    sites: 3,
    auditsPerMonth: 100,
    problemsPerAudit: 5,
    funnel: true,
    competitors: true,
    compare: true,
    priority: false,
    recommended: true,
    features: ["3 sites", "100 audits par mois"],
    plusTitle: "Tout Starter, plus :",
    plus: [
      "Plan d'action complet : 5 corrections par audit",
      "Suivi de ton entonnoir semaine par semaine",
      "Avant / après : ce qui a bougé depuis le dernier audit",
      "Audit des sites de tes concurrents",
    ],
  },
  {
    id: "max",
    name: "Max",
    tagline: "Pour plusieurs produits",
    monthly: 79,
    yearly: 790,
    sites: 10,
    auditsPerMonth: 300,
    problemsPerAudit: 5,
    funnel: true,
    competitors: true,
    compare: true,
    priority: true,
    features: ["10 sites", "300 audits par mois"],
    plusTitle: "Tout Pro, plus :",
    plus: ["Support prioritaire par e-mail", "Idéal pour un studio ou plusieurs SaaS"],
  },
];

export const tierInfo = (t: Tier) => TIERS.find((x) => x.id === t)!;

export const PLAN_KEYS: PlanKey[] = TIERS.flatMap((t) => [`${t.id}_mensuel`, `${t.id}_annuel`] as PlanKey[]);

export function isPlanKey(v: unknown): v is PlanKey {
  return typeof v === "string" && (PLAN_KEYS as string[]).includes(v);
}

export function tierOfPlan(plan: string | null | undefined): Tier | null {
  if (!plan) return null;
  if (plan.startsWith("starter_")) return "starter";
  if (plan.startsWith("pro_")) return "pro";
  if (plan.startsWith("max_")) return "max";
  // Anciens abonnés « Suivi » : équivalent Starter.
  if (plan.startsWith("suivi_")) return "starter";
  return null;
}

/** Prix affiché par mois pour l'annuel (ex. 15,83). */
export function monthlyEquivalent(t: TierInfo): string {
  return (t.yearly / 12).toFixed(2).replace(".", ",");
}

export const euros = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2).replace(".", ",")}\u00a0€`;
