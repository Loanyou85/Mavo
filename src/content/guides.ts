/**
 * Guides publics (référencement) : chaque guide répond à une question que les fondateurs tapent dans Google.
 * Règle : des conseils vrais et utilisables même sans Maavo. Pas de chiffres inventés.
 */

export type GuideSection = {
  titre: string;
  paragraphes: string[];
  liste?: string[];
};

export type Guide = {
  slug: string;
  /** Titre affiché (h1). */
  titre: string;
  /** Titre pour Google (≤ 60 caractères idéalement). */
  titreSeo: string;
  /** Description pour Google (≤ 155 caractères idéalement). */
  description: string;
  /** Date de publication, format AAAA-MM-JJ. */
  date: string;
  intro: string;
  sections: GuideSection[];
  faq: { q: string; r: string }[];
};

export const guides: Guide[] = [
  {
    slug: "site-visites-mais-pas-de-ventes",
    titre: "Mon site a des visites mais ne vend pas : que faire ?",
    titreSeo: "Des visites mais pas de ventes : que faire ?",
    description:
      "Ton site attire du monde mais personne n'achète ? Voici comment trouver l'étape où tu perds tes visiteurs et quoi corriger en premier.",
    date: "2026-12-21",
    intro:
      "Avoir des visites sans ventes est une bonne nouvelle déguisée : les gens te trouvent. Le problème est entre leur arrivée et le paiement. Il faut trouver l'étape exacte où ils partent, puis corriger celle-là d'abord, pas tout le site d'un coup.",
    sections: [
      {
        titre: "1. Découpe ton parcours en étapes",
        paragraphes: [
          "Un visiteur ne « n'achète pas » d'un bloc. Il arrive, comprend (ou pas) ce que tu vends, commence une action (inscription, panier, essai), puis paie. Chaque étape perd des gens.",
          "Note pour chaque étape le nombre de personnes qui l'atteignent sur une même période. C'est ton entonnoir. L'étape qui perd le plus de monde en proportion est ta priorité.",
        ],
        liste: [
          "Visites de la page d'accueil ou de la page d'arrivée",
          "Clics sur le bouton principal (essai, inscription, achat)",
          "Formulaires ou inscriptions commencés",
          "Formulaires ou inscriptions terminés",
          "Paiements",
        ],
      },
      {
        titre: "2. Vérifie que ton offre se comprend en 5 secondes",
        paragraphes: [
          "La cause la plus fréquente : le visiteur ne comprend pas assez vite ce que tu fais, pour qui, et ce qu'il y gagne. Montre ta page d'accueil à quelqu'un qui ne connaît pas ton produit pendant 5 secondes, cache-la, et demande-lui ce que tu vends.",
          "Si la réponse est floue, réécris ton titre principal : ce que ça fait + pour qui + le résultat. Évite les formules vagues comme « la plateforme tout-en-un ».",
        ],
      },
      {
        titre: "3. Regarde ton bouton principal",
        paragraphes: [
          "Un seul bouton principal par écran, visible sans défiler, avec un texte qui dit ce qui va se passer (« Essayer gratuitement », « Voir les tarifs ») plutôt que « Envoyer » ou « En savoir plus ».",
          "Si tu as cinq boutons de même importance, le visiteur n'en clique aucun.",
        ],
      },
      {
        titre: "4. Enlève les freins avant le paiement",
        paragraphes: [
          "Chaque champ de formulaire en plus, chaque création de compte obligatoire avant de voir le produit, chaque prix caché fait partir des gens. Demande-toi pour chaque étape : est-ce vraiment nécessaire maintenant ?",
        ],
        liste: [
          "Prix visible avant l'inscription",
          "Formulaire réduit au strict minimum",
          "Paiement possible par carte, Apple Pay et Google Pay",
          "Pas de surprise au moment de payer (frais, engagement)",
        ],
      },
      {
        titre: "5. Ajoute des preuves",
        paragraphes: [
          "Un visiteur qui ne te connaît pas a besoin de raisons de te faire confiance : un exemple concret de résultat, un avis client réel, une garantie claire, ton visage et ton nom. Une seule vraie preuve vaut mieux que dix logos inventés.",
        ],
      },
      {
        titre: "6. Corrige une chose à la fois et mesure",
        paragraphes: [
          "Change l'étape qui perd le plus de monde, attends d'avoir assez de visites pour comparer, puis passe à la suivante. Si tu changes tout en même temps, tu ne sauras pas ce qui a marché.",
        ],
      },
    ],
    faq: [
      {
        q: "Combien de visites faut-il pour juger qu'un site ne vend pas ?",
        r: "Il n'y a pas de seuil universel, mais quelques centaines de visites de personnes ciblées sans aucune inscription ni vente montrent en général un problème de message ou de parcours, pas seulement de trafic.",
      },
      {
        q: "Faut-il d'abord acheter plus de trafic ?",
        r: "Non. Si le site ne convertit pas les visiteurs actuels, plus de trafic coûtera plus cher sans plus de ventes. Corrige d'abord l'étape qui perd le plus de monde.",
      },
      {
        q: "Comment savoir à quelle étape je perds mes visiteurs ?",
        r: "Compte les personnes à chaque étape (visites, clics sur le bouton principal, inscriptions commencées, terminées, paiements) avec ton outil de statistiques, ou fais analyser ton site par un audit de conversion.",
      },
    ],
  },
  {
    slug: "que-faire-si-mon-site-ne-vend-pas",
    titre: "Que faire si mon site ne vend pas ? La méthode en 5 étapes",
    titreSeo: "Que faire si mon site ne vend pas ? (méthode simple)",
    description:
      "Ton site ne génère aucune vente ? Une méthode simple en 5 étapes pour trouver la vraie cause et corriger ce qui compte, sans tout refaire.",
    date: "2026-12-21",
    intro:
      "Quand un site ne vend pas, le réflexe est de tout refaire : nouveau design, nouvel outil, nouvelle offre. C'est rarement la bonne réponse. Dans la plupart des cas, une ou deux causes précises bloquent les ventes. Voici comment les trouver.",
    sections: [
      {
        titre: "Étape 1 : vérifie que les bonnes personnes arrivent",
        paragraphes: [
          "Regarde d'où viennent tes visiteurs. Si la plupart arrivent par des recherches ou des publications sans rapport avec ton offre, le problème est l'acquisition, pas le site. Si les visiteurs correspondent à ta cible, continue.",
        ],
      },
      {
        titre: "Étape 2 : relis ta page comme un inconnu",
        paragraphes: [
          "Le titre dit-il ce que tu vends, pour qui, et le résultat obtenu ? Le bouton principal est-il visible tout de suite ? Le prix est-il trouvable ? Ces trois points expliquent une grande partie des sites qui ne vendent pas.",
        ],
      },
      {
        titre: "Étape 3 : teste ton parcours d'achat jusqu'au bout",
        paragraphes: [
          "Fais le parcours toi-même sur téléphone, en navigation privée : de la page d'accueil jusqu'au paiement. Note chaque hésitation, chaque bug, chaque champ inutile. Un bouton cassé sur mobile suffit à bloquer toutes les ventes.",
        ],
      },
      {
        titre: "Étape 4 : choisis UN problème à corriger",
        paragraphes: [
          "Classe ce que tu as trouvé selon deux critères : combien de visiteurs ça touche, et à quel point c'est simple à corriger. Commence par ce qui touche le plus de monde et se corrige vite.",
        ],
      },
      {
        titre: "Étape 5 : corrige, mesure, recommence",
        paragraphes: [
          "Après chaque correction, laisse passer assez de visites pour comparer avant et après. Puis passe au problème suivant. C'est cette boucle, répétée chaque semaine, qui fait remonter les ventes.",
        ],
      },
    ],
    faq: [
      {
        q: "Mon site est beau, pourquoi il ne vend pas ?",
        r: "Un beau design ne suffit pas : les visiteurs achètent quand ils comprennent vite l'offre, lui font confiance et trouvent facilement comment payer. Un site simple et clair vend souvent mieux qu'un site travaillé mais confus.",
      },
      {
        q: "Faut-il changer d'outil (Webflow, Shopify, Lovable…) ?",
        r: "Presque jamais. Les causes qui bloquent les ventes (message, bouton, prix, confiance, formulaire) existent sur tous les outils et se corrigent sans changer de plateforme.",
      },
      {
        q: "En combien de temps voit-on un résultat ?",
        r: "Ça dépend de ton trafic : plus tu as de visites, plus vite tu peux comparer avant et après une correction.",
      },
    ],
  },
  {
    slug: "comment-analyser-son-site",
    titre: "Comment analyser son site pour savoir pourquoi il ne convertit pas",
    titreSeo: "Comment analyser son site web (conversion)",
    description:
      "Les points à vérifier pour analyser ton site : message, bouton principal, parcours, confiance, mobile. Une grille simple pour trouver ce qui bloque.",
    date: "2026-12-21",
    intro:
      "Analyser un site, ce n'est pas lister tout ce qui pourrait être mieux. C'est trouver ce qui empêche les visiteurs de passer à l'action, et le classer par importance. Voici la grille à suivre.",
    sections: [
      {
        titre: "Le message",
        paragraphes: [
          "En haut de ta page, sans défiler : est-ce qu'on comprend ce que tu vends, pour qui, et ce qu'on y gagne ? C'est le premier point à analyser, parce qu'un visiteur qui ne comprend pas ne lit pas la suite.",
        ],
      },
      {
        titre: "L'action principale",
        paragraphes: ["Quelle est l'action que tu veux que le visiteur fasse ? Vérifie qu'elle est unique, visible et explicite."],
        liste: [
          "Un bouton principal par écran",
          "Un texte de bouton qui décrit ce qui se passe",
          "Un contraste suffisant pour qu'on le voie immédiatement",
        ],
      },
      {
        titre: "Le parcours",
        paragraphes: [
          "Compte les étapes entre l'arrivée et le paiement. Chaque page, chaque champ et chaque clic en plus fait perdre des visiteurs. Cherche ce qui peut être supprimé ou repoussé après l'achat.",
        ],
      },
      {
        titre: "La confiance",
        paragraphes: [
          "Qui est derrière le site ? Y a-t-il un exemple concret, un avis réel, une garantie, des mentions légales, un moyen de contact ? Pour un inconnu, ce sont ces éléments qui décident s'il sort sa carte.",
        ],
      },
      {
        titre: "Le mobile et la vitesse",
        paragraphes: [
          "Une grande partie des visites se fait sur téléphone. Teste ton site sur un vrai téléphone : textes lisibles, boutons cliquables, formulaire utilisable, page qui s'affiche vite.",
        ],
      },
      {
        titre: "Classer ce que tu trouves",
        paragraphes: [
          "Une analyse utile se termine par une liste courte et ordonnée : le problème n°1 à corriger cette semaine, puis le n°2, puis le n°3. Une liste de cinquante remarques sans priorité ne sert à rien.",
        ],
      },
    ],
    faq: [
      {
        q: "Quels outils utiliser pour analyser son site ?",
        r: "Un outil de statistiques pour compter les visiteurs à chaque étape, un test sur ton propre téléphone, et l'avis de personnes qui ne connaissent pas ton produit. Un audit de conversion automatique peut faire une première passe en quelques minutes.",
      },
      {
        q: "Quelle différence entre une analyse SEO et une analyse de conversion ?",
        r: "L'analyse SEO regarde comment les gens te trouvent sur Google. L'analyse de conversion regarde pourquoi, une fois arrivés, ils n'achètent pas. Si tu as déjà des visites, c'est la seconde qui compte d'abord.",
      },
      {
        q: "À quelle fréquence analyser son site ?",
        r: "À chaque changement important (nouvelle offre, nouvelle page, nouveau prix), et idéalement un point rapide chaque semaine sur l'étape qui perd le plus de monde.",
      },
    ],
  },
  {
    slug: "pourquoi-mon-saas-ne-vend-pas",
    titre: "Pourquoi mon SaaS ne vend pas ? Les causes les plus fréquentes",
    titreSeo: "Pourquoi mon SaaS ne vend pas ? Les causes fréquentes",
    description:
      "Inscriptions sans abonnés, essais sans paiement, visiteurs qui repartent : les causes les plus fréquentes d'un SaaS qui ne vend pas, et comment les corriger.",
    date: "2026-12-21",
    intro:
      "Un SaaS qui ne vend pas a presque toujours un des mêmes problèmes. La bonne nouvelle : ils se voient, et ils se corrigent. Voici les plus fréquents, du plus courant au moins courant.",
    sections: [
      {
        titre: "On ne comprend pas ce que fait le produit",
        paragraphes: [
          "Le titre parle de la technologie ou d'une promesse vague au lieu du problème du client. Remplace « La plateforme IA tout-en-un » par ce que l'utilisateur obtient concrètement.",
        ],
      },
      {
        titre: "L'inscription demande trop, trop tôt",
        paragraphes: [
          "Carte bancaire, numéro de téléphone, nom de l'entreprise avant même d'avoir vu le produit : chaque demande fait fuir. Laisse l'utilisateur essayer d'abord, demande le reste quand il a vu la valeur.",
        ],
      },
      {
        titre: "L'utilisateur s'inscrit mais ne voit jamais la valeur",
        paragraphes: [
          "Après l'inscription, il tombe sur un tableau vide et ne sait pas quoi faire. Guide-le vers le premier résultat utile en quelques minutes : un exemple pré-rempli, une première action évidente.",
        ],
      },
      {
        titre: "Le prix est caché ou flou",
        paragraphes: [
          "Si le visiteur doit s'inscrire ou « contacter les ventes » pour connaître le prix, beaucoup partent. Affiche un prix clair, ce qu'il inclut, et ce qui se passe si on arrête.",
        ],
      },
      {
        titre: "Rien ne rassure",
        paragraphes: [
          "Pas de visage, pas d'exemple, pas de garantie, pas de contact. Pour un SaaS inconnu, la confiance est un frein majeur. Montre qui tu es et un résultat réel, même petit.",
        ],
      },
      {
        titre: "Le passage au payant est mal placé",
        paragraphes: [
          "Proposer de payer au mauvais moment (trop tôt, ou jamais) bloque les ventes. Le bon moment est juste après que l'utilisateur a obtenu un premier résultat qui lui plaît.",
        ],
      },
    ],
    faq: [
      {
        q: "Mon SaaS a des inscriptions mais pas d'abonnés, pourquoi ?",
        r: "En général, les utilisateurs ne voient pas assez vite la valeur après l'inscription, ou la proposition de payer arrive au mauvais moment. Regarde ce qu'ils font dans les premières minutes après l'inscription.",
      },
      {
        q: "Faut-il proposer un essai gratuit ou une offre gratuite ?",
        r: "Les deux peuvent marcher. L'important est que l'utilisateur obtienne un vrai résultat pendant la partie gratuite, et comprenne ce qu'il gagne en payant.",
      },
      {
        q: "Mon SaaS a été fait avec un outil IA, est-ce un problème ?",
        r: "Non, l'outil n'est pas la cause. Les sites générés par IA ont souvent les mêmes défauts (message vague, trop de sections, boutons multiples), qui se corrigent avec un bon prompt.",
      },
    ],
  },
  {
    slug: "site-lovable-bolt-ne-vend-pas",
    titre: "Site fait avec Lovable, Bolt ou v0 qui ne vend pas : quoi corriger",
    titreSeo: "Site Lovable, Bolt ou v0 qui ne vend pas : quoi corriger",
    description:
      "Ton site créé avec Lovable, Bolt, v0 ou un autre outil IA ne vend pas ? Les défauts typiques des sites générés par IA et les prompts pour les corriger.",
    date: "2026-12-21",
    intro:
      "Les outils comme Lovable, Bolt, v0 ou Claude Code permettent de lancer un site en quelques heures. Mais ils produisent souvent les mêmes défauts, qui freinent les ventes. Voici les plus courants et comment les corriger avec un prompt.",
    sections: [
      {
        titre: "Un titre générique",
        paragraphes: [
          "Les outils IA écrivent volontiers « Transformez votre façon de travailler » ou « La solution tout-en-un ». Ça ne dit rien. Demande à ton outil de réécrire le titre avec ce que fait le produit, pour qui, et le résultat.",
        ],
      },
      {
        titre: "Trop de sections, trop de boutons",
        paragraphes: [
          "Une page générée empile souvent fonctionnalités, témoignages fictifs, FAQ, tarifs, avec un bouton à chaque section. Garde un seul bouton principal et supprime les sections qui ne servent pas la décision d'achat.",
        ],
      },
      {
        titre: "Des preuves inventées",
        paragraphes: [
          "Faux témoignages, faux logos de clients, chiffres inventés : les visiteurs les repèrent et perdent confiance. Remplace-les par une vraie preuve, même modeste, ou retire-les.",
        ],
      },
      {
        titre: "Un parcours d'achat qui casse",
        paragraphes: [
          "Bouton de paiement qui ne mène nulle part, formulaire qui n'envoie rien, page cassée sur mobile : teste ton parcours de bout en bout sur téléphone, en navigation privée.",
        ],
      },
      {
        titre: "Comment écrire le prompt de correction",
        paragraphes: [
          "Un bon prompt de correction vise un seul problème, décrit précisément ce qui doit changer et ce qui ne doit pas bouger. Par exemple : « Sur la page d'accueil, remplace uniquement le titre principal par… Ne modifie aucune autre section. »",
        ],
      },
    ],
    faq: [
      {
        q: "Lovable, Bolt ou v0 font-ils des sites qui vendent ?",
        r: "Ils font des sites qui fonctionnent. Qu'ils vendent dépend du message, du parcours et de la confiance, des choses que l'outil ne connaît pas sans que tu les lui donnes.",
      },
      {
        q: "Faut-il refaire le site à la main ?",
        r: "Non. La plupart des défauts se corrigent avec quelques prompts ciblés, un problème à la fois.",
      },
      {
        q: "Comment savoir quoi demander à l'IA ?",
        r: "Commence par trouver le problème qui fait perdre le plus de visiteurs, puis demande une correction précise de ce seul problème. Un audit de conversion te donne ce problème et le prompt prêt à coller.",
      },
    ],
  },
];

export function getGuide(slug: string) {
  return guides.find((g) => g.slug === slug) ?? null;
}
