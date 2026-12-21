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
 * Modèle de prompt pour pré-remplir le formulaire admin (phase 1) et servir de
 * consigne à l'IA (phase 2). Il est écrit SANS outil : le client choisit son outil
 * au moment où il reçoit le prompt, et `adaptPromptToTool` ajoute alors la bonne entrée en matière.
 */
export function buildPromptTemplate(url: string, problem: string, explication = ""): string {
  const contexte = explication ? `\nPourquoi c'est un problème : ${explication}` : "";
  return finalizePrompt(
    `Corrige ce problème sur la page d'accueil (${url}) :\n` +
      `${problem}${contexte}\n\n` +
      `Ce que je veux :\n- [Changement précis attendu, avec le texte exact si utile]\n- Garde le style actuel du site.\n` +
      `- Vérifie le rendu sur mobile (largeur 390 px).\n` +
      `Ne touche à rien d'autre que ce qui est demandé.`,
  );
}

/** Entrée en matière ajoutée en tête du prompt selon l'outil choisi par le client. */
const INTRO: Partial<Record<ToolId, string>> = {
  lovable: "Dans mon projet Lovable :",
  claude_code: "Dans ce dépôt (Claude Code) :",
  cursor: "Dans ce projet ouvert dans Cursor :",
  replit: "Dans mon projet Replit :",
  codex: "Dans ce dépôt (Codex) :",
  bolt: "Dans mon projet Bolt :",
  v0: "Dans mon projet v0 :",
};

/**
 * Adapte un prompt écrit sans outil à l'outil choisi par le client.
 * Outils sans code (Webflow, Wix, Shopify) : le texte devient une liste de modifications à faire à la main.
 */
export function adaptPromptToTool(text: string | null | undefined, tool: ToolId | null | undefined): string {
  const body = finalizePrompt(text);
  if (!body || !tool || tool === "autre") return body;
  if (NO_CODE_TOOLS.includes(tool)) {
    return `À faire à la main dans l'éditeur ${toolLabel(tool)} (pas besoin de code) :\n\n${body}`;
  }
  const intro = INTRO[tool];
  if (!intro || body.startsWith(intro)) return body;
  return `${intro}\n\n${body}`;
}
