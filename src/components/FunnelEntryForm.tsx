"use client";

import { useActionState } from "react";
import { saveFunnelEntry, type ActionState } from "@/app/app/actions";

const FIELDS = [
  { name: "visits", label: "Visites" },
  { name: "signups", label: "Inscriptions" },
  { name: "checkouts", label: "Écrans de paiement" },
  { name: "sales", label: "Ventes" },
  { name: "ad_budget", label: "Budget pub (€)" },
] as const;

type Defaults = Partial<Record<(typeof FIELDS)[number]["name"], number | null>>;

export function FunnelEntryForm({ week, defaults }: { week: string; defaults?: Defaults }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveFunnelEntry, null);
  return (
    <form action={action} className="card p-5 sm:p-6" key={week}>
      <div>
        <label htmlFor="week_start" className="label">
          Semaine du
        </label>
        <input id="week_start" name="week_start" type="date" defaultValue={week} className="field max-w-52" required />
        <p className="hint mt-1">N&apos;importe quel jour de la semaine : on l&apos;enregistre au lundi.</p>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {FIELDS.map((f) => (
          <div key={f.name} className={f.name === "ad_budget" ? "col-span-2 sm:col-span-1" : ""}>
            <label htmlFor={f.name} className="label text-[13px]">
              {f.label}
            </label>
            <input
              id={f.name}
              name={f.name}
              inputMode="decimal"
              className="field"
              defaultValue={defaults?.[f.name] ?? ""}
              placeholder="—"
            />
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Enregistrement…" : "Enregistrer la semaine"}
        </button>
        <p aria-live="polite" className={`text-sm ${state?.error ? "text-danger" : "text-muted"}`}>
          {state?.error ?? (state?.ok ? "✓ Semaine enregistrée." : "")}
        </p>
      </div>
    </form>
  );
}
