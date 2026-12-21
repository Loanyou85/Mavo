/**
 * ============================================================================
 * CONTENU RÉEL À REMPLIR
 * ============================================================================
 * Tout ce qui vaut `null` ou une liste vide est MASQUÉ en production.
 * En développement (npm run dev), un cadre pointillé « [À REMPLIR] » montre
 * l'emplacement. N'invente rien : ne mets ici que des faits vérifiables.
 */

export type CasApres = {
  /** Ex. : { visites: 900, commences: 120, termines: 40, ventes: 6 } */
  visites: number;
  commences: number;
  termines: number;
  ventes: number;
  /** Une phrase factuelle sur ce qui a été corrigé. */
  texte: string;
};

export type Fondateur = {
  /** Chemin de la photo dans /public, ex. "/fondateur.jpg" (carrée, 400 px mini). Sans photo : l'initiale du prénom. */
  photo: string | null;
  nom: string;
  /** Exactement 3 lignes courtes. */
  lignes: [string, string, string];
};

export type Exemple = {
  slug: string;
  site: string;
  outil: string;
  scoreAvant: number;
  scoreApres: number | null;
  resume: string;
  /** Uniquement avec l'accord écrit du fondateur concerné. */
  accordObtenu: true;
};

export const site = {
  /** [À REMPLIR : chiffres après corrections] — cas Hormyx, après corrections. */
  hormyxApres: null as CasApres | null,

  /** [À REMPLIR] — section « Qui est derrière Maavo ». */
  fondateur: {
    photo: null,
    nom: "Loan You",
    lignes: ["J'ai lancé Hormyx.", "Je l'ai vu ne pas vendre.", "Alors j'ai construit Maavo pour trouver pourquoi."],
  } as Fondateur | null,

  /** [À REMPLIR] — analyses réelles publiées sur /exemples (vide = page masquée du menu). */
  exemples: [] as Exemple[],

  /** Délai de livraison du diagnostic complet (écrit par l'IA juste après le paiement). */
  delaiDiagnostic: (process.env.NEXT_PUBLIC_ANALYSE_AUTO !== "0" ? "instantané" : "24\u00a0h") as string | null,
};

/**
 * Analyse automatique activée par défaut (il faut ANTHROPIC_API_KEY sur Vercel) : l'audit
 * s'affiche sur la page de résultat dès qu'il est prêt, d'où « Résultat instantané ».
 * NEXT_PUBLIC_ANALYSE_AUTO=0 la coupe : l'admin termine l'audit à la main (sous 24 h).
 */
export const analyseAuto = process.env.NEXT_PUBLIC_ANALYSE_AUTO !== "0";
export const delaiResultat = analyseAuto ? "Résultat instantané" : "Résultat sous 24\u00a0h";
