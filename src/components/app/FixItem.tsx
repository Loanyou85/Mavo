"use client";

import { useOptimistic, useTransition } from "react";
import { toggleFix } from "@/app/app/actions";
import { PromptBlock } from "@/components/app/ui";
import { IconCheck } from "@/components/icons";

export function FixItem({ id, title, why, prompt, done, highlight }: { id: string; title: string; why: string | null; prompt: string; done: boolean; highlight: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(done);
  const [, start] = useTransition();
  return (
    <li className={`card p-5 ${highlight && !optimistic ? "ring-2 ring-accent/40" : ""}`}>
      <div className="flex gap-3.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={optimistic}
          aria-label={optimistic ? "Marquer comme à faire" : "Marquer comme faite"}
          onClick={() =>
            start(async () => {
              setOptimistic(!optimistic);
              await toggleFix(id, !optimistic);
            })
          }
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
            optimistic ? "border-accent-ink bg-accent-ink text-white" : "border-[#c9c9c6] bg-white hover:border-accent"
          }`}
        >
          {optimistic && <IconCheck className="h-4 w-4" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className={`font-semibold ${optimistic ? "text-muted line-through" : "text-ink"}`}>{title}</p>
            {highlight && !optimistic && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-ink">Prochaine</span>}
          </div>
          {why && !optimistic && <p className="mt-1 text-[15px] text-muted">{why}</p>}
          {!optimistic && (
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-medium text-accent-ink">Voir la consigne</summary>
              <div className="mt-3">
                <PromptBlock text={prompt} />
              </div>
            </details>
          )}
        </div>
      </div>
    </li>
  );
}
