import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { NO_CODE_TOOLS, toolLabel, type ToolId } from "@/lib/constants";
import { finalizePrompt, PROMPT_FOOTER } from "@/lib/prompts";
import type { Capture } from "@/lib/analysis/screenshots";

/**
 * PHASE 2 — analyse automatique par Claude (préparée, NON branchée).
 * Reçoit les captures + les réponses du formulaire, renvoie score, sous-notes,
 * 3 problèmes et le mini-prompt du problème n°1, au format JSON validé.
 */

const AuditSchema = z.object({
  score: z.number().int().describe("Score global sur 100"),
  score_message: z.number().int().describe("Clarté du message : pour qui, quoi, pourquoi maintenant (0-100)"),
  score_confiance: z.number().int().describe("Éléments de confiance : preuves, transparence, prix, mentions (0-100)"),
  score_action: z.number().int().describe("Appel à l'action : visible, unique, sans friction (0-100)"),
  score_mobile: z.number().int().describe("Expérience sur mobile (0-100)"),
  problemes: z
    .array(z.object({ titre: z.string(), explication: z.string() }))
    .describe("Exactement 3 problèmes, du plus coûteux en ventes au moins coûteux"),
  mini_prompt: z.string().describe("Prompt (ou liste de modifications à la main) pour corriger le problème n°1"),
});

export type AiAudit = {
  score: number;
  score_message: number;
  score_confiance: number;
  score_action: number;
  score_mobile: number;
  problems: { titre: string; explication: string }[];
  mini_prompt: string;
  raw: unknown;
};

const SYSTEM = `Tu es l'analyste de Mavo. Tu audites la page d'accueil de SaaS de fondateurs solo ou de petites équipes qui ont un peu de trafic mais peu ou pas de ventes.
Tu écris en français, en tutoyant, avec des phrases courtes et concrètes. Tu ne juges que ce qui est visible sur les captures : si une information manque, dis-le au lieu de l'inventer.
Les quatre sous-notes : Message (comprend-on en 5 secondes pour qui c'est, ce que ça fait et ce qu'on y gagne ?), Confiance (preuves réelles, prix visible, mentions, qui est derrière), Action (un appel à l'action clair, visible sans défiler, sans friction inutile), Mobile (lisibilité et utilisabilité sur téléphone : la majorité du trafic vient de TikTok et Instagram).
Classe les 3 problèmes par impact sur les ventes. Chaque explication tient en une phrase.
Le mini-prompt corrige uniquement le problème n°1, il est précis (textes exacts à mettre si utile) et il se termine exactement par : « ${PROMPT_FOOTER} »`;

export async function analyzeWithClaude(input: {
  url: string;
  tool: ToolId;
  target: string;
  offerPrice: string;
  numbers: { visits: number | null; signups: number | null; checkouts: number | null; sales: number | null; adBudget: number | null };
  captures: Capture[];
}): Promise<AiAudit> {
  const client = new Anthropic(); // lit ANTHROPIC_API_KEY

  const noCode = NO_CODE_TOOLS.includes(input.tool);
  const consigneOutil = noCode
    ? `Le site est fait avec ${toolLabel(input.tool)} (sans code) : le « mini_prompt » doit être une liste numérotée de modifications à faire à la main dans l'éditeur ${toolLabel(input.tool)}.`
    : `Le site est fait avec ${toolLabel(input.tool)} : le « mini_prompt » doit être un prompt à coller dans ${toolLabel(input.tool)}, qui précise de ne rien toucher d'autre et de vérifier le rendu mobile.`;

  const n = input.numbers;
  const chiffres = [
    `Visites : ${n.visits ?? "inconnu"}`,
    `Inscriptions : ${n.signups ?? "inconnu"}`,
    `Écrans de paiement : ${n.checkouts ?? "inconnu"}`,
    `Ventes : ${n.sales ?? "inconnu"}`,
    `Budget pub : ${n.adBudget ?? "inconnu"} €`,
  ].join(" · ");

  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  for (const c of input.captures) {
    content.push({ type: "text", text: c.label });
    content.push({ type: "image", source: { type: "base64", media_type: c.mediaType, data: c.base64 } });
  }
  content.push({
    type: "text",
    text:
      `Site : ${input.url}\nCible déclarée : ${input.target}\nPrix de l'offre : ${input.offerPrice}\nChiffres sur 30 jours : ${chiffres}\n\n` +
      `${consigneOutil}\nProduis l'audit.`,
  });

  const response = await client.beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(AuditSchema) },
    system: SYSTEM,
    messages: [{ role: "user", content }],
  });

  if (response.stop_reason === "refusal") throw new Error("L'analyse a été refusée par le modèle.");
  if (response.stop_reason === "max_tokens") throw new Error("Réponse tronquée.");
  const out = response.parsed_output;
  if (!out) throw new Error("Réponse illisible.");

  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
  const problems = out.problemes.slice(0, 3);
  if (problems.length < 3) throw new Error("Moins de 3 problèmes renvoyés.");

  return {
    score: clamp(out.score),
    score_message: clamp(out.score_message),
    score_confiance: clamp(out.score_confiance),
    score_action: clamp(out.score_action),
    score_mobile: clamp(out.score_mobile),
    problems,
    mini_prompt: finalizePrompt(out.mini_prompt),
    raw: out,
  };
}
