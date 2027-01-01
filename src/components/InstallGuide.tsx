"use client";

import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { IconExternal } from "@/components/icons";

export type InstallTool = "claude" | "lovable" | "cursor" | "claude-code" | "autre";

const TABS: { id: InstallTool; label: string }[] = [
  { id: "claude", label: "Claude" },
  { id: "lovable", label: "Lovable" },
  { id: "cursor", label: "Cursor" },
  { id: "claude-code", label: "Claude Code" },
  { id: "autre", label: "Autre outil" },
];

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3.5">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-ink">
        {n}
      </span>
      <div className="min-w-0 flex-1 pt-0.5 text-[15px] leading-relaxed text-ink">{children}</div>
    </li>
  );
}

function CodeLine({ text }: { text: string }) {
  return (
    <div className="mt-2 flex items-center gap-2 rounded-xl border border-line bg-block py-1.5 pr-1.5 pl-3.5">
      <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink">{text}</code>
      <CopyButton text={text} />
    </div>
  );
}

/** Guide d'installation du connecteur, outil par outil (onglets). */
export function InstallGuide({ mcpUrl, initial = "claude", anchors = false }: { mcpUrl: string; initial?: InstallTool; anchors?: boolean }) {
  const [tab, setTab] = useState<InstallTool>(initial);
  const cursorConfig = encodeURIComponent(btoa(JSON.stringify({ url: mcpUrl })));
  const cursorLink = `cursor://anysphere.cursor-deeplink/mcp/install?name=maavo&config=${cursorConfig}`;

  return (
    <div>
      <div role="tablist" aria-label="Outil" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={anchors ? t.id : undefined}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`scroll-mt-28 rounded-full border px-4 py-2 text-[15px] font-medium transition-colors ${
              tab === t.id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-soft hover:bg-block"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-6">
        {tab === "claude" && (
          <ol className="space-y-5">
            <Step n={1}>
              Ouvre Claude, puis <strong>Personnaliser › Connecteurs</strong>.
              <a href="https://claude.ai/customize/connectors" target="_blank" rel="noreferrer" className="btn-secondary mt-2 min-h-9 px-3 text-sm">
                Ouvrir les connecteurs de Claude <IconExternal />
              </a>
            </Step>
            <Step n={2}>
              Clique sur <strong>+</strong>, puis <strong>Ajouter un connecteur personnalisé</strong>. Nom : <strong>Maavo</strong>. Adresse :
              <CodeLine text={mcpUrl} />
            </Step>
            <Step n={3}>
              Clique sur <strong>Connecter</strong> et choisis ton compte Maavo (le même compte Google).
            </Step>
            <Step n={4}>
              Dans une conversation, écris : <em>« Maavo, pourquoi monsaas.com ne vend pas ? »</em>
              <span className="mt-1 block text-sm text-muted">
                Si Claude ne l&apos;utilise pas, active Maavo dans le menu <strong>+ › Connecteurs</strong> de la conversation. Sur l&apos;offre
                gratuite de Claude, un seul connecteur personnalisé est possible.
              </span>
            </Step>
          </ol>
        )}

        {tab === "lovable" && (
          <ol className="space-y-5">
            <Step n={1}>
              Dans Lovable, ouvre <strong>Paramètres › Connecteurs</strong> (Connectors).
            </Step>
            <Step n={2}>
              Clique sur <strong>Ajouter un connecteur personnalisé</strong> (Add custom) puis <strong>Serveur MCP</strong>. Nom : <strong>Maavo</strong>.
              Adresse du serveur :
              <CodeLine text={mcpUrl} />
            </Step>
            <Step n={3}>
              Garde l&apos;authentification <strong>OAuth</strong>, puis connecte ton compte Maavo.
            </Step>
            <Step n={4}>
              Dans le chat de ton projet : <em>« Maavo, audite mon site et applique la correction n°1 »</em>. Lovable reçoit l&apos;audit et modifie
              ton site directement.
            </Step>
          </ol>
        )}

        {tab === "cursor" && (
          <ol className="space-y-5">
            <Step n={1}>
              Installe Maavo dans Cursor en un clic :
              <a href={cursorLink} className="btn-dark mt-2 min-h-10 px-4 text-sm">
                Ajouter à Cursor
              </a>
              <span className="mt-2 block text-sm text-muted">
                Ou à la main dans <code className="font-mono text-[13px]">~/.cursor/mcp.json</code> :
              </span>
              <CodeLine text={`{"mcpServers":{"maavo":{"url":"${mcpUrl}"}}}`} />
            </Step>
            <Step n={2}>
              Dans <strong>Réglages › MCP</strong>, clique sur <strong>Se connecter</strong> à côté de Maavo et autorise ton compte.
            </Step>
            <Step n={3}>
              Dans le chat de Cursor : <em>« Maavo, audite monsaas.com puis applique la correction n°1 dans ce projet »</em>.
            </Step>
          </ol>
        )}

        {tab === "claude-code" && (
          <ol className="space-y-5">
            <Step n={1}>
              Dans ton terminal :
              <CodeLine text={`claude mcp add --transport http maavo ${mcpUrl}`} />
            </Step>
            <Step n={2}>
              Lance <code className="font-mono text-[13px]">claude</code>, tape <code className="font-mono text-[13px]">/mcp</code>, choisis Maavo et
              connecte ton compte.
            </Step>
            <Step n={3}>
              Demande : <em>« Maavo, pourquoi mon site ne vend pas ? Applique la correction n°1. »</em>
            </Step>
          </ol>
        )}

        {tab === "autre" && (
          <ol className="space-y-5">
            <Step n={1}>
              Ajoute un connecteur (ou serveur) MCP distant, transport HTTP, avec cette adresse :
              <CodeLine text={mcpUrl} />
            </Step>
            <Step n={2}>
              Si ton outil propose OAuth, choisis-le : la connexion se fait avec ton compte Maavo. S&apos;il demande une <strong>clé API</strong> ou
              un <strong>Bearer token</strong>, crée une clé personnelle dans ton espace, rubrique Connecteur.
            </Step>
          </ol>
        )}
      </div>
    </div>
  );
}
