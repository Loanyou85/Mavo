/**
 * ============================================================================
 * CONTENU DU SITE À METTRE À JOUR
 * ============================================================================
 */

export type Avis = {
  /** Les mots exacts du client. */
  texte: string;
  nom: string;
  /** Ligne sous le nom, ex. « Fondateur de monsaas.com ». */
  role: string;
  /** Photo dans /public (carrée), ou null pour l'initiale. */
  photo: string | null;
  /**
   * true = avis d'EXEMPLE, écrit pour la maquette. Affiché uniquement sur les versions de test
   * (avec la mention « Avis d'exemple »), JAMAIS sur le site en production : un faux avis présenté
   * comme vrai est interdit (pratique commerciale trompeuse).
   * Pour publier un vrai avis : mets exemple: false, avec l'accord écrit du client.
   */
  exemple: boolean;
};

const AVIS_EXEMPLES: Avis[] = [
  {
    texte:
      "J'ai branché Maavo dans Lovable, demandé pourquoi mon site ne vendait pas, et il m'a montré que mon bouton d'inscription n'apparaissait pas sur mobile. Corrigé en deux minutes.",
    nom: "Julie",
    role: "Fondatrice d'un SaaS de facturation",
    photo: null,
    exemple: true,
  },
  {
    texte:
      "Plus besoin de copier-coller un rapport. Je demande à Claude, il appelle Maavo, et la correction est appliquée directement dans mon code.",
    nom: "Thomas",
    role: "Développeur solo",
    photo: null,
    exemple: true,
  },
  {
    texte:
      "Le suivi de l'entonnoir chaque lundi m'a fait voir que je perdais tout le monde à l'écran de paiement. C'est la première chose qu'on a réglée.",
    nom: "Sarah",
    role: "Cofondatrice d'une appli de réservation",
    photo: null,
    exemple: true,
  },
  {
    texte: "Ce que j'aime : une seule priorité à la fois. Pas trente conseils, juste la correction qui rapporte le plus.",
    nom: "Karim",
    role: "Fondateur d'un outil no-code",
    photo: null,
    exemple: true,
  },
  {
    texte:
      "J'ai audité le site de mon concurrent principal. Maavo m'a dit précisément ce qu'il faisait mieux sur sa page de prix. Repris le soir même.",
    nom: "Emma",
    role: "Fondatrice d'un SaaS RH",
    photo: null,
    exemple: true,
  },
  {
    texte: "Installation en une minute dans Claude. Le score avant / après entre deux audits, c'est ce qui me motive à corriger chaque semaine.",
    nom: "Hugo",
    role: "Indie hacker",
    photo: null,
    exemple: true,
  },
];

/** Vrais avis de clients (avec leur accord écrit). Dès qu'il y en a 3, ils remplacent les exemples. */
const AVIS_REELS: Avis[] = [];

/** Versions de test (preview Vercel, local) : les exemples sont visibles, avec la mention « Avis d'exemple ». */
const estVersionDeTest = process.env.NEXT_PUBLIC_VERCEL_ENV !== "production";

export const avis: Avis[] = AVIS_REELS.length >= 3 ? AVIS_REELS : estVersionDeTest ? AVIS_EXEMPLES : AVIS_REELS;
export const avisSontDesExemples = avis.length > 0 && avis.every((a) => a.exemple);

export const site = {
  /** Adresse de contact affichée partout (FAQ, pied de page, pages légales). */
  emailContact: "maavosupport@gmail.com",
};

/** Section « Qui est derrière Maavo » de l'accueil. N'y écris que des choses vraies. */
export const fondateur: { nom: string; role: string; photo: string | null; texte: string[] } = {
  nom: "Loan",
  role: "Fondateur de Maavo",
  /** Photo carrée dans /public, ex. "/loan.jpg". null = l'initiale. */
  photo: null,
  texte: [
    "Je m'appelle Loan et j'édite Maavo en entreprise individuelle, en France.",
    "Une question avant de t'abonner, ou un audit qui ne te paraît pas juste ? Écris-moi.",
  ],
};
