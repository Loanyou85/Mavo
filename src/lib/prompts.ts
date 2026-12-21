import { NO_CODE_TOOLS, toolLabel, type ToolId } from "@/lib/constants";

/** Phrase obligatoire à la fin de chaque prompt généré. */
export const PROMPT_FOOTER = "Vérifie les changements avant de les mettre en ligne.";

/** Garantit que le prompt se termine par la phrase obligatoire (sans la doubler). */
export function finalizePrompt(text: string | null | undefined): string {
  const body = (text ?? "").trim();
  if (!body) return "";
  if (body.endsWith(PROMPT_FOOTER)) return body;
  return `${body}\n\n${PROMPT_FOOTER}`;
}

/**
 * Modèle de mini-prompt adapté à l'outil, pour pré-remplir le formulaire admin
 * (phase 1) et servir de consigne à l'IA (phase 2).
 */
export function buildPromptTemplate(tool: ToolId, url: string, problem: string, explication = ""): string {
  const contexte = explication ? `\nPourquoi c'est un problème : ${explication}` : "";

  if (NO_CODE_TOOLS.includes(tool)) {
    return finalizePrompt(
      `Modifications à faire à la main dans ${toolLabel(tool)} sur ${url} :\n` +
        `Problème à corriger : ${problem}${contexte}\n\n` +
        `1. [Page / section à ouvrir dans l'éditeur]\n` +
        `2. [Élément à modifier et nouveau texte exact]\n` +
        `3. [Vérifier l'affichage sur mobile dans l'aperçu ${toolLabel(tool)}]`,
    );
  }

  const intro: Record<string, string> = {
    lovable: "Dans mon projet Lovable",
    cursor: "Dans ce projet (ouvert dans Cursor)",
    bolt: "Dans mon projet Bolt",
    claude_code: "Dans ce dépôt",
    replit: "Dans mon projet Replit",
    codex: "Dans ce dépôt",
    v0: "Dans mon projet v0",
    autre: "Sur mon site",
  };

  return finalizePrompt(
    `${intro[tool] ?? intro.autre}, corrige ce problème sur la page d'accueil (${url}) :\n` +
      `${problem}${contexte}\n\n` +
      `Ce que je veux :\n- [Changement précis attendu]\n- Garde le style actuel du site.\n` +
      `- Vérifie le rendu sur mobile (largeur 390 px).\n` +
      `Ne touche à rien d'autre que ce qui est demandé.`,
  );
}
