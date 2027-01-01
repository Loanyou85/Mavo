"use client";

import { useActionState } from "react";
import { saveFunnelWeek } from "@/app/app/actions";

export function FunnelForm({ site, week }: { site: string; week: string }) {
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => saveFunnelWeek(fd), null as null | { ok?: boolean; error?: string });
  const fields: [string, string][] = [
    ["visits", "Visites"],
    ["signups", "Inscriptions"],
    ["checkouts", "Paiements commencés"],
    ["sales", "Ventes"],
  ];
  return (
    <form action={action} className="card p-5 sm:p-6">
      <input type="hidden" name="site" value={site} />
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="week" className="label">
            Semaine du
          </label>
          <input id="week" name="week" type="date" defaultValue={week} className="field w-44" />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {fields.map(([n, l]) => (
          <div key={n}>
            <label htmlFor={n} className="label">
              {l}
            </label>
            <input id={n} name={n} inputMode="numeric" className="field" placeholder="0" />
          </div>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn-dark">
          {pending ? "Enregistrement…" : "Enregistrer la semaine"}
        </button>
        {state?.ok && <span className="text-sm text-success">Enregistré</span>}
        {state?.error && (
          <span role="alert" className="text-sm text-danger">
            {state.error}
          </span>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">Ou dis-le à ton IA : « Maavo, cette semaine : 900 visites, 40 inscriptions, 3 ventes ».</p>
    </form>
  );
}
