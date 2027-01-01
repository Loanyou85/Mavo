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
