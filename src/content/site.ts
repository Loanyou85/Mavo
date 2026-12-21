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
  /** Chemin de la photo dans /public, ex. "/fondateur.jpg" (carrée, 400 px mini). */
  photo: string;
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
  fondateur: null as Fondateur | null,

  /** [À REMPLIR] — analyses réelles publiées sur /exemples (vide = page masquée du menu). */
  exemples: [] as Exemple[],

  /** [À REMPLIR] — délai de livraison du diagnostic complet, ex. "48 h ouvrées". */
  delaiDiagnostic: null as string | null,
};

/**
 * NEXT_PUBLIC_ANALYSE_AUTO=1 (+ ANTHROPIC_API_KEY) : l'audit est analysé automatiquement et
 * s'affiche sur la page de résultat en moins d'une minute ; la promesse s'affiche alors partout.
 * Sinon : l'admin termine l'audit à la main et il s'affiche sur la même page sous 24 h.
 */
export const analyseAuto = process.env.NEXT_PUBLIC_ANALYSE_AUTO === "1";
export const delaiResultat = analyseAuto ? "Résultat en moins d'une minute" : "Résultat sous 24\u00a0h";
