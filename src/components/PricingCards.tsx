"use client";

import { useState } from "react";
import { IconCheck } from "@/components/icons";
import { TIERS, monthlyEquivalent, type Billing, type Tier } from "@/lib/plans";

const fmt = (n: number) => n.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0");

/**
 * Les 3 offres avec le choix Mensuel / Annuel (2 mois offerts).
 * - Pas d'abonnement : « Continuer » ouvre le paiement Stripe (ou la connexion si besoin).
 * - Déjà abonné : le changement d'offre passe par le portail Stripe (pas de second abonnement).
 */
export function PricingCards({
  currentTier = null,
  defaultTier = "pro",
  defaultBilling = "mensuel",
  loggedIn,
  compact = false,
}: {
  currentTier?: Tier | null;
  defaultTier?: Tier;
  defaultBilling?: Billing;
  loggedIn: boolean;
  compact?: boolean;
}) {
  const [billing, setBilling] = useState<Billing>(defaultBilling);
  const [selected, setSelected] = useState<Tier>(defaultTier);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chosen = TIERS.find((t) => t.id === selected)!;

  async function go() {
    setError(null);
    const plan = `${selected}_${billing}`;
    if (!loggedIn) {
      window.location.href = `/connexion?inscription=1&next=${encodeURIComponent(`/app?offres=1&plan=${plan}`)}`;
      return;
    }
    setBusy(true);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => ({}))) as { url?: string; error?: string; login?: string } | undefined;
    if (res?.status === 401 && data?.login) {
      window.location.href = data.login;
      return;
    }
    if (!res?.ok || !data?.url) {
      setBusy(false);
      setError(data?.error ?? "Le paiement est momentanément indisponible. Réessaie dans un instant.");
      return;
    }
    window.location.href = data.url;
  }

  const price = billing === "mensuel" ? `${fmt(chosen.monthly)}\u00a0€/mois` : `${fmt(chosen.yearly)}\u00a0€/an`;

  return (
    <div>
      <div className="flex justify-center">
        <div role="radiogroup" aria-label="Rythme de paiement" className="inline-flex rounded-full bg-block p-1 ring-1 ring-line">
          {(["mensuel", "annuel"] as Billing[]).map((b) => (
            <button
              key={b}
              type="button"
              role="radio"
              aria-checked={billing === b}
              onClick={() => setBilling(b)}
              className={`rounded-full px-5 py-2 text-[15px] font-medium transition-all ${
                billing === b ? "bg-white text-ink shadow-[0_1px_3px_rgba(0,0,0,0.12)]" : "text-muted hover:text-ink"
              }`}
            >
              {b === "mensuel" ? "Mensuel" : (
                <>
                  Annuel <span className="text-accent-ink">· 2 mois offerts</span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      <div role="radiogroup" aria-label="Offre" className={`mt-7 grid gap-4 ${compact ? "md:grid-cols-3" : "md:grid-cols-3 md:gap-5"}`}>
        {TIERS.map((t) => {
          const on = selected === t.id;
          const current = currentTier === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setSelected(t.id)}
              className={`relative flex flex-col rounded-2xl border p-6 text-left transition-all ${
                on
                  ? "border-accent bg-gradient-to-b from-accent-soft to-white shadow-[0_0_0_1px_var(--color-accent),0_12px_32px_-12px_rgba(35,131,226,0.35)]"
                  : "border-line bg-white hover:border-[#d6d6d3]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 ${on ? "border-accent-ink" : "border-[#c9c9c6]"}`}
                  >
                    {on && <span className="h-2 w-2 rounded-full bg-accent-ink" />}
                  </span>
                  <span className="text-xl font-semibold text-ink">{t.name}</span>
                </span>
                {current ? (
                  <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-medium text-white">Ton offre</span>
                ) : t.recommended ? (
                  <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-xs font-medium text-ink-soft">Recommandé</span>
                ) : null}
              </div>
              <span className="mt-1.5 text-[15px] text-muted">{t.tagline}</span>
              <span className="mt-5 flex items-baseline gap-1.5">
                <span className="font-display text-[2.6rem] leading-none font-extrabold tracking-[-0.04em] text-ink">
                  {fmt(billing === "mensuel" ? t.monthly : t.yearly)}€
                </span>
                <span className="text-muted">/ {billing === "mensuel" ? "mois" : "an"}</span>
              </span>
              <span className="mt-1 h-5 text-[13px] text-muted">
                {billing === "annuel" ? `soit ${monthlyEquivalent(t)}\u00a0€ par mois` : "sans engagement"}
              </span>
              <ul className="mt-5 space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2.5 text-[15px] text-ink">
                    <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
                    {f}
                  </li>
                ))}
              </ul>
              {t.plus && (
                <>
                  <p className="mt-5 text-[15px] font-medium text-ink">{t.plusTitle}</p>
                  <ul className="mt-2.5 space-y-2.5">
                    {t.plus.map((f) => (
                      <li key={f} className="flex gap-2.5 text-[15px] text-ink">
                        <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div
        className={`mx-auto mt-7 max-w-md text-center ${compact ? "sticky bottom-0 -mx-5 max-w-none bg-linear-to-t from-white from-70% to-white/0 px-5 pt-6 pb-5 sm:-mx-8 sm:px-8 sm:pb-8" : ""}`}
      >
        <div className={compact ? "mx-auto max-w-md" : ""}>
        {currentTier ? (
          currentTier === selected ? (
            <p className="text-[15px] text-muted">C&apos;est ton offre actuelle.</p>
          ) : (
            <form action="/api/portal" method="post">
              <button type="submit" className="btn-dark btn-lg w-full">
                Passer à {chosen.name}
              </button>
              <p className="mt-3 text-[13px] text-muted">Le changement se fait dans ton espace de paiement Stripe, au prorata.</p>
            </form>
          )
        ) : (
          <>
            <button type="button" onClick={go} disabled={busy} className="btn-dark btn-lg w-full">
              {busy ? "Ouverture du paiement…" : `Continuer avec ${chosen.name} · ${price}`}
            </button>
            <p className="mt-3 text-[13px] text-muted">Paiement sécurisé par Stripe · Sans engagement · Résiliable en 1 clic</p>
          </>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}
        </div>
      </div>
    </div>
  );
}
