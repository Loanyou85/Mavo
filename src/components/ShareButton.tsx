"use client";

import { useState } from "react";

/** Le rapport est privé par défaut. Ce bouton le rend public (le score seulement), puis le partage. */
export function ShareButton({ auditId, accessKey, initialPublic, publicUrl }: { auditId: string; accessKey?: string; initialPublic: boolean; publicUrl: string }) {
  const [isPublic, setIsPublic] = useState(initialPublic);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function setVisibility(pub: boolean) {
    const res = await fetch(`/api/audits/${auditId}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ public: pub, k: accessKey }),
    });
    if (!res.ok) throw new Error("Action impossible pour le moment.");
    setIsPublic(pub);
  }

  async function share() {
    setBusy(true);
    setMsg(null);
    try {
      if (!isPublic) await setVisibility(true);
      const data = { title: "Mon score Maavo", text: "Voici le score de mon site sur Maavo.", url: publicUrl };
      if (navigator.share) {
        await navigator.share(data).catch(() => {});
      } else {
        await navigator.clipboard.writeText(publicUrl);
        setMsg("Lien copié. Ton score est maintenant visible par toute personne qui a ce lien.");
      }
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function makePrivate() {
    setBusy(true);
    try {
      await setVisibility(false);
      setMsg("Ton rapport est de nouveau privé.");
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={share} disabled={busy} className="btn-secondary">
          <span aria-hidden="true">↗</span> Partager mon score
        </button>
        {isPublic && (
          <button type="button" onClick={makePrivate} disabled={busy} className="btn-ghost text-sm text-muted">
            Rendre privé
          </button>
        )}
      </div>
      <p className="mt-2 text-xs text-muted" aria-live="polite">
        {msg ??
          (isPublic
            ? "Public : le score et les 3 problèmes sont visibles avec le lien. Ton e-mail et tes prompts restent privés."
            : "Privé : personne d'autre que toi ne voit ce rapport.")}
      </p>
    </div>
  );
}
