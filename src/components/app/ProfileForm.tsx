"use client";

import { useActionState } from "react";
import { saveProfile } from "@/app/app/actions";
import { TOOLS } from "@/lib/constants";

export function ProfileForm({ p }: { p: { first_name: string; site: string; target: string; tool: string } }) {
  const [state, action, pending] = useActionState(async (_: unknown, fd: FormData) => saveProfile(fd), null as null | { ok?: boolean; error?: string });
  return (
    <form action={action} className="grid gap-4">
      <div>
        <label htmlFor="first_name" className="label">
          Prénom
        </label>
        <input id="first_name" name="first_name" defaultValue={p.first_name} className="field" autoComplete="given-name" />
      </div>
      <div>
        <label htmlFor="site" className="label">
          Ton site
        </label>
        <input id="site" name="site" defaultValue={p.site} className="field" placeholder="monsaas.com" inputMode="url" autoCapitalize="none" />
      </div>
      <div>
        <label htmlFor="target" className="label">
          Ta cible
        </label>
        <input id="target" name="target" defaultValue={p.target} className="field" placeholder="Les freelances qui…" />
      </div>
      <div>
        <label htmlFor="tool" className="label">
          Ton site est construit avec
        </label>
        <select id="tool" name="tool" defaultValue={p.tool} className="field">
          <option value="">Non précisé</option>
          {TOOLS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn-dark">
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        {state?.ok && <span className="text-sm text-success">Enregistré</span>}
        {state?.error && (
          <span role="alert" className="text-sm text-danger">
            {state.error}
          </span>
        )}
      </div>
    </form>
  );
}
