"use client";

import { useId, useRef } from "react";

/** Lien qui ouvre son contenu dans une fenêtre (élément natif <dialog> : Échap ferme, le focus reste dedans). */
export function Fenetre({ bouton, titre, children }: { bouton: string; titre: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="link mb-3 min-h-11 w-full text-center text-[15px]">
        {bouton}
      </button>
      <dialog
        ref={ref}
        aria-labelledby={id}
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        className="m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl bg-white text-left text-ink backdrop:bg-black/55"
      >
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line py-2 pl-5 pr-2">
            <h3 id={id} className="text-base">{titre}</h3>
            <button type="button" onClick={() => ref.current?.close()} className="btn-ghost shrink-0 px-3" aria-label="Fermer">
              ✕
            </button>
          </div>
          <div className="space-y-7 overflow-y-auto p-5">{children}</div>
        </div>
      </dialog>
    </>
  );
}
