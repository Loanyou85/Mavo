"use client";

import { useState, useTransition } from "react";
import { newPersonalKey, revokeKey } from "@/app/app/actions";
import { CopyButton } from "@/components/CopyButton";

type Conn = { id: string; label: string; created_at: string; last_used_at: string | null; access_prefix: string | null; personal: boolean };

const d = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" }) : "jamais";

export function KeyManager({ connections }: { connections: Conn[] }) {
  const [key, setKey] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div>
      {connections.length === 0 ? (
        <p className="text-[15px] text-muted">Aucun outil connecté pour l&apos;instant.</p>
      ) : (
        <ul className="divide-y divide-line rounded-xl border border-line">
          {connections.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium text-ink">
                  {c.label}
                  {c.personal && c.access_prefix && <span className="ml-2 font-mono text-xs text-muted">{c.access_prefix}…</span>}
                </p>
                <p className="text-xs text-muted">
                  Connecté le {d(c.created_at)} · dernière utilisation : {d(c.last_used_at)}
                </p>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  if (confirm(`Couper l'accès de « ${c.label} » à Maavo ?`)) start(() => revokeKey(c.id));
                }}
                className="btn-secondary min-h-9 shrink-0 px-3 text-sm"
              >
                Déconnecter
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 rounded-xl bg-block p-4">
        <p className="font-medium text-ink">Clé personnelle</p>
        <p className="mt-1 text-sm text-muted">
          Pour les outils qui demandent une « clé API » ou un « Bearer token » au lieu du bouton Connecter. Garde-la secrète : elle donne
          accès à ton compte Maavo.
        </p>
        {key ? (
          <div className="mt-3">
            <div className="flex items-center gap-2 rounded-xl border border-line bg-white py-1.5 pr-1.5 pl-3.5">
              <code className="min-w-0 flex-1 truncate font-mono text-[13px]">{key}</code>
              <CopyButton text={key} />
            </div>
            <p className="mt-2 text-xs text-danger">Copie-la maintenant : elle ne sera plus jamais affichée.</p>
          </div>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await newPersonalKey();
                setKey(r.key);
              })
            }
            className="btn-secondary mt-3 min-h-9 px-3 text-sm"
          >
            Créer une clé
          </button>
        )}
      </div>
    </div>
  );
}
