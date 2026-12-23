"use client";

import { useActionState } from "react";
import { configurerStripe, type SetupState } from "@/app/admin/paiements/actions";

export function StripeSetupForm({ webhookExists }: { webhookExists: boolean }) {
  const [state, action, pending] = useActionState<SetupState, FormData>(configurerStripe, null);

  return (
    <div className="space-y-4">
      <form action={action} className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "Configuration…" : "Configurer Stripe"}
        </button>
        {webhookExists && (
          <label className="flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" name="recreer" value="1" className="h-4 w-4" />
            Recréer le webhook
          </label>
        )}
      </form>

      {state?.error && (
        <p role="alert" className="rounded-[8px] border border-danger/30 bg-[#fef3f2] p-4 text-sm text-danger">
          {state.error}
        </p>
      )}

      {state?.ok && (
        <div role="status" className="rounded-[8px] bg-accent-soft p-4 text-sm">
          <ul className="list-disc space-y-1 pl-5">
            {state.done.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      )}

    </div>
  );
}
