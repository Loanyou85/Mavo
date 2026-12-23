"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { PromptBlock } from "@/components/CopyButton";
import { TOOLS, isToolId, toolLabel, type ToolId } from "@/lib/constants";
import { adaptPromptToTool } from "@/lib/prompts";

/*
 * L'outil (Lovable, Claude Code, Cursor…) n'est plus demandé dans l'audit :
 * le client le choisit au moment où il reçoit un prompt. Le choix est gardé sur
 * l'appareil (localStorage) et partagé par tous les prompts de la page.
 */

const KEY = "mavo_outil";
const EVENT = "mavo-outil";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

function read(): ToolId | null {
  try {
    const v = localStorage.getItem(KEY);
    return isToolId(v) ? v : null;
  } catch {
    return null;
  }
}

export function useChosenTool(fallback: ToolId | null = null): [ToolId | null, (t: ToolId) => void] {
  const stored = useSyncExternalStore(subscribe, read, () => null);
  const set = (t: ToolId) => {
    try {
      localStorage.setItem(KEY, t);
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  };
  return [stored ?? fallback, set];
}

/** Grille de choix de l'outil. */
function ToolChoices({ value, onChange, legend }: { value: ToolId | null; onChange: (t: ToolId) => void; legend: string }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {TOOLS.map((t) => {
          const on = value === t.id;
          return (
            <label
              key={t.id}
              className={`inline-flex min-h-10 cursor-pointer items-center rounded-full border px-4 text-[14px] font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/40 ${
                on ? "border-accent bg-accent-soft text-accent-ink" : "border-line bg-white text-ink hover:bg-block"
              }`}
            >
              <input type="radio" name={name} value={t.id} checked={on} onChange={() => onChange(t.id)} className="sr-only" />
              {t.id === "autre" ? "Autre outil" : t.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Barre « Tes prompts sont écrits pour : … » en tête d'une page qui contient plusieurs prompts. */
export function ToolPicker({ fallback = null }: { fallback?: ToolId | null }) {
  const [tool, setTool] = useChosenTool(fallback);
  const [open, setOpen] = useState(false);

  if (tool && !open) {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[8px] bg-block px-4 py-3 text-[15px]">
        <span>
          Tes prompts sont écrits pour <strong>{tool === "autre" ? "ton outil" : toolLabel(tool)}</strong>.
        </span>
        <button type="button" onClick={() => setOpen(true)} className="link text-[15px]">
          Changer d&apos;outil
        </button>
      </div>
    );
  }
  return (
    <div className="card p-4 sm:p-5">
      <ToolChoices
        value={tool}
        legend="Avec quel outil vas-tu corriger ton site ?"
        onChange={(t) => {
          setTool(t);
          setOpen(false);
        }}
      />
    </div>
  );
}

/**
 * Un prompt, adapté à l'outil choisi.
 * Sans outil choisi : `chooser` affiche le choix de l'outil à la place du prompt ;
 * sinon (plusieurs prompts sur la page, avec un ToolPicker en haut), une simple consigne.
 */
export function ToolPrompt({
  text,
  title = "Prompt",
  fallback = null,
  chooser = true,
}: {
  text: string;
  title?: string;
  fallback?: ToolId | null;
  chooser?: boolean;
}) {
  const [tool, setTool] = useChosenTool(fallback);
  const [open, setOpen] = useState(false);

  if (!tool || open) {
    if (!chooser) {
      return <p className="rounded-[8px] bg-block px-4 py-3 text-[15px] text-muted">Choisis ton outil plus haut pour afficher ce prompt.</p>;
    }
    return (
      <div className="card p-4 sm:p-5">
        <ToolChoices
          value={tool}
          legend="Pour quel outil veux-tu ce prompt ?"
          onChange={(t) => {
            setTool(t);
            setOpen(false);
          }}
        />
        <p className="hint mt-3">On l&apos;écrit pour ton outil. Tu pourras en changer à tout moment.</p>
      </div>
    );
  }

  return (
    <div>
      <PromptBlock text={adaptPromptToTool(text, tool)} title={tool === "autre" ? title : `${title} · ${toolLabel(tool)}`} />
      {chooser && (
        <button type="button" onClick={() => setOpen(true)} className="link mt-2 text-sm">
          Changer d&apos;outil
        </button>
      )}
    </div>
  );
}
