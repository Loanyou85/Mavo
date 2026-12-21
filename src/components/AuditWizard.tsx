"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TOOLS, TOOL_IDS, type ToolId } from "@/lib/constants";
import { isValidEmail, normalizeUrl } from "@/lib/validation";
import { trackOnce } from "@/lib/track";

const DRAFT_KEY = "mavo_audit_brouillon_v1";
const TOTAL = 5;

type Data = {
  url: string;
  tool: ToolId | "";
  target: string;
  offer_price: string;
  visits: string;
  signups: string;
  checkouts: string;
  sales: string;
  ad_budget: string;
  email: string;
  marketing_opt_in: boolean;
};

const EMPTY: Data = {
  url: "",
  tool: "",
  target: "",
  offer_price: "",
  visits: "",
  signups: "",
  checkouts: "",
  sales: "",
  ad_budget: "",
  email: "",
  marketing_opt_in: false,
};

const NUMBERS: { key: keyof Data; label: string; suffix?: string }[] = [
  { key: "visits", label: "Visites" },
  { key: "signups", label: "Inscriptions" },
  { key: "checkouts", label: "Écrans de paiement affichés" },
  { key: "sales", label: "Ventes" },
  { key: "ad_budget", label: "Budget pub", suffix: "€" },
];

export function AuditWizard({ initialUrl, initialTool }: { initialUrl?: string; initialTool?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Data>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [ready, setReady] = useState(false);
  const honeypot = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Restaure le brouillon (ou démarre avec le lien venu de l'accueil).
  useEffect(() => {
    let restored: { step: number; data: Data } | null = null;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) restored = JSON.parse(raw);
    } catch {}
    const fromHome = initialUrl ? normalizeUrl(initialUrl) : null;
    const toolFromHome = TOOL_IDS.find((t) => t === initialTool);
    /* eslint-disable react-hooks/set-state-in-effect -- restauration du brouillon local au montage */
    if (fromHome && (!restored || restored.data.url !== fromHome)) {
      const base = { ...EMPTY, ...(restored?.data ?? {}), url: fromHome };
      setData(toolFromHome ? { ...base, tool: toolFromHome } : base);
      setStep(1);
    } else if (restored) {
      setData({ ...EMPTY, ...restored.data });
      setStep(Math.min(Math.max(1, restored.step), TOTAL));
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    trackOnce("audit_commence");
  }, [initialUrl, initialTool]);

  // Sauvegarde à chaque changement.
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ step, data }));
    } catch {}
  }, [ready, step, data]);

  // Place le focus sur le titre de l'écran (lecteurs d'écran, clavier).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const set = <K extends keyof Data>(key: K, value: Data[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    if (error) setError(null);
  };

  function validate(): string | null {
    if (step === 1) {
      const url = normalizeUrl(data.url);
      if (!url) return "Ce lien ne semble pas valide. Exemple : monsaas.com";
    }
    if (step === 2 && !data.tool) return "Choisis l'outil avec lequel ton site est fait.";
    if (step === 3) {
      if (data.target.trim().length < 3) return "Décris ta cible en une phrase.";
      if (!data.offer_price.trim()) return "Indique le prix de ton offre (même approximatif).";
    }
    if (step === 4) {
      for (const n of NUMBERS) {
        const v = String(data[n.key]).trim();
        if (v && !/^\d[\d\s]*([.,]\d+)?$/.test(v)) return `« ${n.label} » doit être un nombre (ou rester vide).`;
      }
    }
    if (step === 5 && !isValidEmail(data.email)) return "Cette adresse e-mail ne semble pas valide.";
    return null;
  }

  async function next(e: React.FormEvent) {
    e.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    if (step === 1) set("url", normalizeUrl(data.url)!);
    trackOnce("audit_etape_validee", step);
    if (step < TOTAL) {
      setStep(step + 1);
      return;
    }
    await submit();
  }

  async function submit() {
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, url: normalizeUrl(data.url), website: honeypot.current?.value ?? "" }),
      });
      const out = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !out.id) throw new Error(out.error || "Impossible d'envoyer l'audit.");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      router.push(`/audit/resultat/${out.id}`);
    } catch (err) {
      setError((err as Error).message);
      setSending(false);
    }
  }

  const titles: Record<number, string> = {
    1: "Quel est le lien de ton site ?",
    2: "Avec quel outil est-il fait ?",
    3: "À qui tu vends, et combien ?",
    4: "Tes chiffres sur 30 jours",
    5: "Où t'envoyer ton rapport ?",
  };

  return (
    <div className="mx-auto w-full max-w-xl">
      {/* Progression honnête : 5 écrans, ni plus ni moins */}
      <div className="mb-8">
        <div className="mb-2 flex items-center justify-between text-sm">
          {step > 1 ? (
            <button type="button" onClick={() => { setError(null); setStep(step - 1); }} className="btn-ghost -ml-3 min-h-9 px-3 text-sm">
              ← Retour
            </button>
          ) : (
            <span />
          )}
          <span className="text-muted" aria-live="polite">
            Étape {step} sur {TOTAL}
          </span>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-block"
          role="progressbar"
          aria-label="Progression de l'audit"
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={step - 1}
          aria-valuetext={`${step - 1} étape${step - 1 > 1 ? "s" : ""} terminée${step - 1 > 1 ? "s" : ""} sur ${TOTAL}`}
        >
          <div className="h-full rounded-full bg-accent transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${((step - 1) / TOTAL) * 100}%` }} />
        </div>
      </div>

      <form onSubmit={next} noValidate>
        <h1 ref={headingRef} tabIndex={-1} className="text-[28px] leading-tight outline-none sm:text-[34px]">
          {titles[step]}
        </h1>

        {/* Champ piège pour les robots (invisible pour les humains et les lecteurs d'écran) */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Ne pas remplir
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="mt-6 space-y-5">
          {step === 1 && (
            <div>
              <label htmlFor="url" className="label">
                Lien du site
              </label>
              <input
                id="url"
                className="field"
                type="url"
                inputMode="url"
                autoComplete="url"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="monsaas.com"
                value={data.url}
                onChange={(e) => set("url", e.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "erreur" : undefined}
                autoFocus
              />
            </div>
          )}

          {step === 2 && (
            <fieldset>
              <legend className="label">Outil utilisé</legend>
              <div className="grid grid-cols-2 gap-2">
                {TOOLS.map((t) => (
                  <label
                    key={t.id}
                    className={`flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[8px] border px-3.5 text-[15px] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                      data.tool === t.id ? "border-accent bg-accent-soft" : "border-line hover:bg-block"
                    }`}
                  >
                    <input
                      type="radio"
                      name="tool"
                      value={t.id}
                      checked={data.tool === t.id}
                      onChange={() => set("tool", t.id)}
                      className="h-4 w-4 accent-[#1F75CB]"
                    />
                    {t.label}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {step === 3 && (
            <>
              <div>
                <label htmlFor="target" className="label">
                  Ta cible, en une phrase
                </label>
                <textarea
                  id="target"
                  className="field min-h-24 py-3"
                  maxLength={300}
                  placeholder="Ex. : les coachs sportifs indépendants qui gèrent leurs clients sur Excel"
                  value={data.target}
                  onChange={(e) => set("target", e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="price" className="label">
                  Prix de ton offre
                </label>
                <input
                  id="price"
                  className="field"
                  maxLength={100}
                  placeholder="Ex. : 29 €/mois"
                  value={data.offer_price}
                  onChange={(e) => set("offer_price", e.target.value)}
                />
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <p className="hint -mt-2">
                Tout est facultatif. Laisse vide ce que tu ne sais pas : on analysera quand même ton site.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {NUMBERS.map((n) => (
                  <div key={n.key} className={n.key === "ad_budget" ? "col-span-2 sm:col-span-1" : ""}>
                    <label htmlFor={n.key} className="label">
                      {n.label}
                      {n.suffix ? ` (${n.suffix})` : ""}
                    </label>
                    <input
                      id={n.key}
                      className="field"
                      inputMode="decimal"
                      placeholder="—"
                      value={String(data[n.key])}
                      onChange={(e) => set(n.key, e.target.value as never)}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div>
                <label htmlFor="email" className="label">
                  Ton e-mail pour recevoir le rapport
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
                  value={data.email}
                  onChange={(e) => set("email", e.target.value)}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "erreur" : undefined}
                  autoFocus
                />
                <p className="hint mt-1.5">Ton rapport reste privé. On l&apos;utilise seulement pour te l&apos;envoyer.</p>
              </div>
              <label className="flex cursor-pointer items-start gap-3 text-[15px]">
                <input
                  type="checkbox"
                  checked={data.marketing_opt_in}
                  onChange={(e) => set("marketing_opt_in", e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#1F75CB]"
                />
                <span>
                  Recevoir des conseils par e-mail <span className="text-muted">(facultatif, désinscription en un clic)</span>
                </span>
              </label>
              <p className="text-xs text-muted">
                En envoyant, tu acceptes notre{" "}
                <Link href="/legal/confidentialite" className="link">
                  politique de confidentialité
                </Link>
                .
              </p>
            </>
          )}
        </div>

        {error && (
          <p id="erreur" role="alert" className="mt-4 text-sm font-medium text-danger">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-2">
          <button type="submit" className="btn-primary min-h-12 w-full text-base" disabled={sending || !ready}>
            {step < TOTAL ? "Continuer" : sending ? "Envoi…" : "Recevoir mon audit"}
          </button>
          {step === 4 && (
            <button
              type="button"
              className="btn-ghost w-full text-sm text-muted"
              onClick={() => {
                setData((d) => ({ ...d, visits: "", signups: "", checkouts: "", sales: "", ad_budget: "" }));
                setError(null);
                trackOnce("audit_etape_validee", 4);
                setStep(5);
              }}
            >
              Je n&apos;ai pas de chiffres, passer
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
