"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { normalizeUrl } from "@/lib/validation";

/**
 * Le seul appel à l'action de l'accueil : coller le lien de son site.
 * L'outil (Lovable, Claude Code…) n'est demandé qu'au moment du prompt.
 * `inverted` : posé sur un fond sombre ou bleu (message d'erreur en blanc).
 */
export function UrlForm({ inverted = false }: { inverted?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = normalizeUrl(value);
    if (!url) {
      setError("Ce lien ne semble pas valide. Exemple : monsaas.com");
      return;
    }
    router.push(`/audit?url=${encodeURIComponent(url)}`);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <div
        className={`rounded-2xl border p-2 transition-colors focus-within:border-accent ${
          inverted
            ? "border-white/50 bg-white/[0.88] shadow-[0_20px_40px_-20px_rgba(10,40,80,0.55)] backdrop-blur-md"
            : "border-line bg-white shadow-[0_1px_2px_rgba(15,15,15,0.04),0_12px_32px_-16px_rgba(15,15,15,0.18)]"
        }`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3 pl-3">
            <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" className="shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1" />
              <path d="M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1" />
            </svg>
            <label htmlFor={id} className="sr-only">
              Colle le lien de ton site
            </label>
            <input
              id={id}
              type="url"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Colle le lien de ton site…"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? `${id}-err` : undefined}
              className={`min-h-12 w-full min-w-0 bg-transparent text-[17px] font-medium text-ink focus:outline-none ${inverted ? "placeholder:text-[#5b5f66]" : "placeholder:text-[#767676]"}`}
            />
          </div>
          <button type="submit" className="btn-primary min-h-12 shrink-0 rounded-xl px-6 text-base">
            Analyser mon site
            <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 10h12M11 5l5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className={`mt-2 pl-1 text-sm font-medium ${inverted ? "text-white" : "text-danger"}`}>
          {error}
        </p>
      )}
    </form>
  );
}
