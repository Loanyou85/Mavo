"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PricingCards } from "@/components/PricingCards";
import { IconClose } from "@/components/icons";
import type { Billing, Tier } from "@/lib/plans";

/** Fenêtre des offres, ouverte par ?offres=1 (comme la fenêtre « Essayez… » de l'inspiration). */
export function OffersModal({ currentTier, hasSubscription, offered = false }: { currentTier: Tier | null; hasSubscription: boolean; offered?: boolean }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  // Accès offert (admin) : la fenêtre ne s'ouvre pas toute seule après l'onboarding (?offres=1), seulement sur demande (?offres=2).
  const open = sp.get("offres") === "2" || (sp.get("offres") === "1" && !offered);
  const plan = sp.get("plan") ?? "";
  const [t, b] = plan.split("_") as [Tier | undefined, Billing | undefined];

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const close = () => router.replace(path, { scroll: false });

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => e.target === ref.current && close()}
      className="m-auto w-[min(100%-1.5rem,64rem)] rounded-3xl bg-white p-0 shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
      aria-labelledby="offres-titre"
    >
      <div className="max-h-[90dvh] overflow-y-auto px-5 pt-5 sm:px-8 sm:pt-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="offres-titre" className="title-md">
            {hasSubscription ? "Changer de forfait" : "Mets ton forfait Maavo à niveau"}
          </h2>
          <button type="button" onClick={close} className="btn-ghost -mt-1 -mr-2 min-h-10 px-2.5" aria-label="Fermer">
            <IconClose />
          </button>
        </div>
        <div className="mt-5">
          {open && (
            <PricingCards
              loggedIn
              compact
              currentTier={hasSubscription ? currentTier : null}
              defaultTier={t === "starter" || t === "pro" || t === "max" ? t : "pro"}
              defaultBilling={b === "annuel" ? "annuel" : "mensuel"}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
