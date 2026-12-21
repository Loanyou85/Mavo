"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { normalizeUrl } from "@/lib/validation";
import { TOOLS, type ToolId } from "@/lib/constants";

/** Outils proposés en raccourci sur l'accueil (les autres se choisissent dans l'audit). */
const CHOIX: ToolId[] = ["lovable", "claude_code", "cursor", "replit", "codex", "bolt", "v0", "autre"];
const CHOIX_OUTILS = CHOIX.map((id) => TOOLS.find((t) => t.id === id)!);

/**
 * Le seul appel à l'action de l'accueil : choisir l'outil pour lequel le prompt
 * sera écrit, puis coller le lien de son site.
 * `tone="dark"` pour les bandeaux sombres, `tone="light"` sur fond clair.
 */
export function UrlForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const router = useRouter();
  const id = useId();
  const [value, setValue] = useState("");
  const [tool, setTool] = useState<ToolId>("lovable");
  const [error, setError] = useState<string | null>(null);
  const dark = tone === "dark";

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = normalizeUrl(value);
    if (!url) {
      setError("Ce lien ne semble pas valide. Exemple : monsaas.com");
      return;
    }
    router.push(`/audit?url=${encodeURIComponent(url)}&outil=${encodeURIComponent(tool)}`);
  }

  const shell = dark
    ? "border-white/14 bg-white/[0.06] shadow-[0_20px_60px_-20px_rgba(35,131,226,0.45)] focus-within:border-accent-bright/70"
    : "border-line bg-white shadow-[0_8px_30px_-12px_rgba(15,15,15,0.12)] focus-within:border-accent";

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      <fieldset>
        <legend className={`mb-2.5 text-sm font-medium ${dark ? "text-white/60" : "text-muted"}`}>Ton prompt pour :</legend>
        <div className="flex flex-wrap gap-1.5">
          {CHOIX_OUTILS.map((t) => {
            const on = tool === t.id;
            return (
              <label
                key={t.id}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors has-[:focus-visible]:ring-2 ${
                  dark
                    ? on
                      ? "border-accent-bright bg-accent/25 text-white has-[:focus-visible]:ring-accent-bright/50"
                      : "border-white/12 bg-white/[0.04] text-white/70 hover:border-white/25 hover:text-white has-[:focus-visible]:ring-accent-bright/50"
                    : on
                      ? "border-accent bg-accent-soft text-accent-ink has-[:focus-visible]:ring-accent/40"
                      : "border-line bg-white text-muted hover:text-ink has-[:focus-visible]:ring-accent/40"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-outil`}
                  value={t.id}
                  checked={on}
                  onChange={() => setTool(t.id)}
                  className="sr-only"
                />
                {t.id === "autre" ? "Autre" : t.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className={`mt-3 rounded-2xl border p-2 transition-colors ${shell}`}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3 pl-3">
            <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" className={dark ? "shrink-0 text-accent-bright" : "shrink-0 text-accent"} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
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
              className={`min-h-12 w-full min-w-0 bg-transparent text-[17px] font-medium focus:outline-none ${
                dark ? "text-white placeholder:text-white/45" : "text-ink placeholder:text-[#767676]"
              }`}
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
        <p id={`${id}-err`} role="alert" className={`mt-2 pl-1 text-sm ${dark ? "text-[#ff9b93]" : "text-danger"}`}>
          {error}
        </p>
      )}
    </form>
  );
}
