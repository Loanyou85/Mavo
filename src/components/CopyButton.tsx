"use client";

import { useState } from "react";

export function CopyButton({ text, label = "Copier" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" onClick={copy} className="btn-secondary min-h-9 px-3 text-sm">
      <span aria-hidden="true">{copied ? "✓" : "⧉"}</span>
      <span aria-live="polite">{copied ? "Copié" : label}</span>
    </button>
  );
}

/** Bloc de prompt façon Notion : texte à chasse fixe + bouton Copier. */
export function PromptBlock({ text, title = "Prompt" }: { text: string; title?: string }) {
  return (
    <div className="overflow-hidden rounded-[8px] border border-line bg-block">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
        <span className="text-sm font-semibold">{title}</span>
        <CopyButton text={text} />
      </div>
      <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words px-4 py-3 font-mono text-[13px] leading-relaxed text-ink">
        {text}
      </pre>
    </div>
  );
}
