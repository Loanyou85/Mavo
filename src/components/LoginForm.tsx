"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { isValidEmail } from "@/lib/validation";

export function LoginForm({ next, defaultEmail = "", linkError = false }: { next: string; defaultEmail?: string; linkError?: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState(defaultEmail);
  const [sent, setSent] = useState(false);
  const [viaCode, setViaCode] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(linkError ? "Ce lien a expiré ou a déjà servi. Demande un nouveau lien." : null);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError("Cette adresse e-mail ne semble pas valide.");
      return;
    }
    setBusy(true);
    setError(null);

    // 1. Code envoyé par Maavo (Resend). 2. Sinon, envoi par défaut de Supabase.
    const res = await fetch("/api/auth/code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), next }),
    }).catch(() => null);
    if (res && res.status !== 501) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setBusy(false);
      if (!res.ok) {
        setError(data.error || "Impossible d'envoyer le code pour le moment. Réessaie dans un instant.");
        return;
      }
      setViaCode(true);
      setSent(true);
      return;
    }

    const { error } = await supabaseBrowser().auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        shouldCreateUser: true,
      },
    });
    setBusy(false);
    if (error) {
      setError(
        error.status === 429
          ? "Trop de demandes. Attends une minute avant de redemander un lien."
          : "Impossible d'envoyer le lien pour le moment. Réessaie dans un instant.",
      );
      return;
    }
    setSent(true);
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    const token = code.replace(/\s/g, "");
    if (!/^\d{6,10}$/.test(token)) {
      setError("Le code contient uniquement des chiffres.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.verifyOtp({ email: email.trim().toLowerCase(), token, type: "email" });
    if (error) {
      setBusy(false);
      setError("Code incorrect ou expiré.");
      return;
    }
    router.replace(next);
    router.refresh();
  }

  if (sent) {
    return (
      <div>
        <div className="block-soft p-5" role="status">
          <p className="text-lg font-semibold">📬 Regarde ta boîte mail</p>
          {viaCode ? (
            <p className="mt-1 text-[15px] text-muted">
              On a envoyé un code de connexion à <strong className="text-ink">{email}</strong>. Entre-le ci-dessous. Pense à
              vérifier les indésirables.
            </p>
          ) : (
            <p className="mt-1 text-[15px] text-muted">
              On a envoyé un lien de connexion à <strong className="text-ink">{email}</strong>. Clique dessus depuis ce
              téléphone ou cet ordinateur. Pense à vérifier les indésirables.
            </p>
          )}
        </div>
        <form onSubmit={verifyCode} className="mt-6" noValidate>
          <label htmlFor="code" className="label">
            {viaCode ? "Code reçu par e-mail" : "Ou entre le code reçu dans l'e-mail"}
          </label>
          <div className="flex gap-2">
            <input
              id="code"
              className="field flex-1 tracking-[0.3em]"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-err" : undefined}
            />
            <button type="submit" className="btn-primary" disabled={busy}>
              Valider
            </button>
          </div>
          <p className="hint mt-2">Pratique si le lien s&apos;ouvre dans un autre navigateur (TikTok, Instagram…).</p>
        </form>
        {error && (
          <p id="login-err" role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        )}
        <button type="button" className="btn-ghost mt-4 -ml-3 text-sm text-muted" onClick={() => { setSent(false); setCode(""); setError(null); }}>
          ← Changer d&apos;adresse
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={sendLink} noValidate>
      <label htmlFor="email" className="label">
        Adresse e-mail
      </label>
      <input
        id="email"
        className="field"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="toi@monsaas.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError(null);
        }}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "login-err" : undefined}
        autoFocus
      />
      {error && (
        <p id="login-err" role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
      <button type="submit" className="btn-primary mt-4 min-h-12 w-full text-base" disabled={busy}>
        {busy ? "Envoi…" : "Recevoir mon lien de connexion"}
      </button>
      <p className="hint mt-3">Pas de mot de passe. Utilise l&apos;adresse donnée lors de ton audit ou de ton paiement.</p>
    </form>
  );
}
