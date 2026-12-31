"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconArrowUp, IconTarget, IconWrench, IconFunnel } from "@/components/icons";

/** La grande zone « Quel site veux-tu auditer ? » du tableau de bord. */
export function AuditBox({ defaultSite, active, competitors }: { defaultSite: string; active: boolean; competitors: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [competitor, setCompetitor] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(target?: string, asCompetitor = competitor) {
    setError(null);
    if (!active) {
      router.push("?offres=1", { scroll: false });
      return;
    }
    const u = (target ?? url).trim() || defaultSite;
    if (!u) {
      setError("Donne l'adresse du site à auditer.");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/site-audits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: u, competitor: asCompetitor }),
    }).catch(() => null);
    const d = (await res?.json().catch(() => ({}))) as { id?: string; error?: string; offres?: boolean } | undefined;
    if (d?.offres) {
      setBusy(false);
      router.push("?offres=1", { scroll: false });
      return;
    }
    if (!res?.ok || !d?.id) {
      setBusy(false);
      setError(d?.error ?? "Impossible de lancer l'audit pour le moment.");
      return;
    }
    router.push(`/app/audits/${d.id}`);
  }

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
        className="card px-5 pt-4 pb-3"
      >
        <label htmlFor="audit-url" className="sr-only">
          Site à auditer
        </label>
        <input
          id="audit-url"
          className="w-full bg-transparent py-2 text-lg outline-none placeholder:text-[#9b9b9b]"
          placeholder={defaultSite ? `Auditer ${defaultSite.replace(/^https?:\/\//, "")}…` : "Quel site veux-tu auditer ?"}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
        />
        <div className="mt-4 flex items-center justify-between gap-3">
          {competitors ? (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
              <input type="checkbox" checked={competitor} onChange={(e) => setCompetitor(e.target.checked)} className="h-4 w-4 accent-[#1f75cb]" />
              C&apos;est un concurrent
            </label>
          ) : (
            <span className="text-sm text-muted">Environ 1 minute</span>
          )}
          <button
            type="submit"
            disabled={busy}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white disabled:opacity-50"
            aria-label="Lancer l'audit"
          >
            {busy ? <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <IconArrowUp />}
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-center text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => run(defaultSite, false)} className="chip" disabled={busy}>
          <IconTarget className="h-4 w-4" /> Auditer mon site
        </button>
        <a href="/app/corrections" className="chip">
          <IconWrench className="h-4 w-4" /> Ma prochaine correction
        </a>
        <a href="/app/entonnoir" className="chip">
          <IconFunnel className="h-4 w-4" /> Mes chiffres de la semaine
        </a>
      </div>
    </div>
  );
}
