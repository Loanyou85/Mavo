/**
 * ============================================================================
 * CONTENU RÉEL À REMPLIR
 * ============================================================================
 * Tout ce qui vaut `null` ou une liste vide est MASQUÉ en production.
 * En développement (npm run dev), un cadre pointillé « [À REMPLIR] » montre
 * l'emplacement. N'invente rien : ne mets ici que des faits vérifiables.
 */

/** Les 4 étapes de l'entonnoir d'Hormyx. */
export type EntonnoirHormyx = {
  visites: number | null;
  commences: number | null;
  termines: number | null;
  ventes: number | null;
};

/** Rapport Maavo d'Hormyx : ne recopier que ce qui est écrit dans le vrai rapport. */
export type RapportHormyx = {
  score: number | null;
  message: number | null;
  confiance: number | null;
  action: number | null;
  mobile: number | null;
  entonnoir: EntonnoirHormyx;
  /** Titres des 3 corrections, dans l'ordre du rapport. */
  corrections: [string | null, string | null, string | null];
  /** Prompt de la correction n°1. */
  prompt: string | null;
  /** Outil pour lequel ce prompt a été écrit, ex. "Lovable". */
  outil: string | null;
};

export type Fondateur = {
  /** Chemin de la photo dans /public, ex. "/fondateur.jpg" (carrée, 400 px mini). Sans photo : l'initiale du prénom. */
  photo: string | null;
  nom: string;
  /** Exactement 3 lignes courtes. */
  lignes: [string, string, string];
  /** Ligne affichée sous le nom. */
  role: string;
  /** Adresse complète du profil LinkedIn. Vide : pas de lien. */
  linkedin: string | null;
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

export type Temoignage = {
  /** Les mots exacts du client, sans les réécrire. */
  texte: string;
  nom: string;
  /** Son site, ex. "monsaas.fr". */
  site: string;
  /** Uniquement un vrai client de Maavo, avec son accord écrit. */
  accordObtenu: true;
};

export const site = {
  /** Vrais avis de clients, affichés sous l'étude de cas (vide = bloc masqué). */
  temoignages: [] as Temoignage[],

  /** [CHIFFRE RÉEL] ×4 — bloc « Après les 3 corrections Maavo ». Un seul champ vide = bloc masqué. */
  hormyxApres: { visites: null, commences: null, termines: null, ventes: null } as EntonnoirHormyx,

  /** [CORRECTION 1], [CORRECTION 2], [CORRECTION 3] — ligne « Ce qu'on a changé ». */
  hormyxCorrections: [null, null, null] as [string | null, string | null, string | null],

  /** [SCORE AVANT] et [SCORE APRÈS], sur 100. */
  hormyxScore: { avant: null, apres: null } as { avant: number | null; apres: number | null },

  /**
   * [À REMPLIR] — vrai rapport d'Hormyx. Sert à la section Fonctionnalités et à la fenêtre
   * « Voir un exemple de rapport complet ». Tant qu'une valeur manque, l'exemple fictif (signalé
   * comme tel) reste affiché et le lien vers l'exemple est masqué.
   */
  hormyxRapport: {
    score: null,
    message: null,
    confiance: null,
    action: null,
    mobile: null,
    entonnoir: { visites: null, commences: null, termines: null, ventes: null },
    corrections: [null, null, null],
    prompt: null,
    outil: null,
  } as RapportHormyx,

  /** Adresse de contact affichée partout (FAQ, pied de page, pages légales). */
  emailContact: "maavosupport@gmail.com",

  /** [À REMPLIR] — section « Qui est derrière Maavo ». */
  fondateur: {
    /** [PHOTO À AJOUTER] */
    photo: null,
    nom: "Loan You",
    role: "Fondateur de Maavo et d'Hormyx",
    /** [URL LINKEDIN] */
    linkedin: null,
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

/** Vrai si toutes les valeurs sont remplies (0 compte comme rempli, une chaîne vide non). */
type Rempli<T> = T extends readonly unknown[] | object ? { [K in keyof T]: Rempli<T[K]> } : NonNullable<T>;

export function estRempli<T>(v: T): v is T & Rempli<T> {
  if (v === null || v === undefined) return false;
  if (typeof v === "string") return v.trim() !== "";
  if (typeof v === "object") return Object.values(v).every((x) => estRempli(x));
  return true;
}

export function etapesHormyx(e: EntonnoirHormyx) {
  return [
    { label: "Visites", value: e.visites },
    { label: "Bilans commencés", value: e.commences },
    { label: "Bilans terminés", value: e.termines },
    { label: "Ventes", value: e.ventes },
  ];
}
