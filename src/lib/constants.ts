export const TOOLS = [
  { id: "lovable", label: "Lovable" },
  { id: "claude_code", label: "Claude Code" },
  { id: "cursor", label: "Cursor" },
  { id: "replit", label: "Replit" },
  { id: "codex", label: "Codex" },
  { id: "bolt", label: "Bolt" },
  { id: "v0", label: "v0" },
  { id: "webflow", label: "Webflow" },
  { id: "shopify", label: "Shopify" },
  { id: "wix", label: "Wix" },
  { id: "autre", label: "Autre" },
] as const;

export type ToolId = (typeof TOOLS)[number]["id"];

export const TOOL_IDS = TOOLS.map((t) => t.id) as ToolId[];

export function toolLabel(id: string | null | undefined): string {
  if (!id) return "Outil non choisi";
  return TOOLS.find((t) => t.id === id)?.label ?? "Autre";
}

export function isToolId(id: unknown): id is ToolId {
  return typeof id === "string" && (TOOL_IDS as string[]).includes(id);
}

/** Outils sans code : on donne une liste de modifications à faire à la main. */
export const NO_CODE_TOOLS: ToolId[] = ["webflow", "wix", "shopify"];

export const OFFERS = {
  express: {
    id: "express",
    nom: "Audit express",
    prix: "2,99 €",
    detail: "une fois",
    points: ["Score sur 100", "Les 3 plus gros problèmes", "Un mini-prompt pour corriger le n°1"],
  },
  diagnostic: {
    id: "diagnostic",
    nom: "Diagnostic complet",
    badge: "Sans abonnement",
    accroche: "Un plan en 3 corrections, avec les prompts prêts à coller.",
    prix: "39 €",
    detail: "une fois",
    points: [
      "L'audit express",
      "Analyse de ton entonnoir",
      "Plan d'action en 3 corrections",
      "Le prompt complet (ou la liste de modifications à faire à la main pour Webflow, Wix, Shopify)",
      process.env.NEXT_PUBLIC_ANALYSE_AUTO !== "0" ? "Livré instantanément, juste après le paiement" : "Livré sous 24\u00a0h",
    ],
    garantie: "Garantie : remboursé si on ne trouve aucun problème à corriger.",
  },
  suivi: {
    id: "suivi",
    nom: "Suivi",
    badge: "Le plus complet",
    accroche: "Le diagnostic, puis une nouvelle correction chaque semaine.",
    prix: "19 €",
    detail: "/mois sans engagement",
    alternative: "ou 149 €/an, soit 12,42 €/mois",
    points: [
      "Le diagnostic complet inclus",
      "Ton entonnoir mis à jour chaque semaine",
      "Une nouvelle correction et son prompt chaque semaine",
      "L'historique de ta progression",
    ],
  },
} as const;

/** Étapes de l'entonnoir d'un client. */
export const FUNNEL_STEPS = [
  { key: "visits", label: "Visites" },
  { key: "signups", label: "Inscriptions" },
  { key: "checkouts", label: "Écrans de paiement" },
  { key: "sales", label: "Ventes" },
] as const;

export type FunnelKey = (typeof FUNNEL_STEPS)[number]["key"];
