"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveOnboarding, skipOnboarding } from "@/app/bienvenue/actions";
import { InstallGuide, type InstallTool } from "@/components/InstallGuide";
import { FIRST_TOUCH } from "@/components/Tracker";
import { IconArrowLeft, IconArrowRight, IconCheck, MaavoMark } from "@/components/icons";

function origine(): { ref?: string; utm_source?: string } {
  try {
    return JSON.parse(localStorage.getItem(FIRST_TOUCH) ?? "{}");
  } catch {
    return {};
  }
}

type Step = "prep" | 1 | 2 | 3 | "connect" | "finish";

const BUILD_TOOLS: [string, string][] = [
  ["lovable", "Lovable"],
  ["claude_code", "Claude Code"],
  ["cursor", "Cursor"],
  ["bolt", "Bolt"],
  ["v0", "v0"],
  ["replit", "Replit"],
  ["webflow", "Webflow"],
  ["wix", "Wix"],
  ["shopify", "Shopify"],
  ["autre", "Autre"],
];

const CONNECT_TOOLS: { id: InstallTool; label: string }[] = [
  { id: "claude", label: "Claude" },
  { id: "lovable", label: "Lovable" },
  { id: "cursor", label: "Cursor" },
  { id: "claude-code", label: "Claude Code" },
];

function Dots({ step }: { step: number }) {
  return (
    <div className="flex gap-2" aria-label={`Étape ${step} sur 3`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={`h-2 w-2 rounded-full ${i === step ? "bg-ink" : "bg-[#c9c9c6]"}`} />
      ))}
    </div>
  );
}

export function Onboarding({
  mcpUrl,
  startAt,
  initial,
  alreadyConnected,
}: {
  mcpUrl: string;
  startAt: "prep" | "connect";
  initial: { site: string; target: string; tool: string };
  alreadyConnected: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(startAt);
  const [site, setSite] = useState(initial.site);
  const [target, setTarget] = useState(initial.target);
  const [tool, setTool] = useState(initial.tool);
  const [connectTool, setConnectTool] = useState<InstallTool>(
    initial.tool === "lovable" ? "lovable" : initial.tool === "cursor" ? "cursor" : initial.tool === "claude_code" ? "claude-code" : "claude",
  );
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(alreadyConnected);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (step !== "prep") return;
    const t = setTimeout(() => setStep(1), 1600);
    return () => clearTimeout(t);
  }, [step]);

  // Attend que l'IA du client se connecte (première autorisation OAuth ou première clé utilisée).
  useEffect(() => {
    if (step !== "finish" || connected) return;
    const t = setInterval(async () => {
      const r = await fetch("/api/connexion-statut", { cache: "no-store" }).catch(() => null);
      const d = (await r?.json().catch(() => null)) as { connected?: boolean } | null;
      if (d?.connected) setConnected(true);
    }, 3000);
    return () => clearInterval(t);
  }, [step, connected]);

  function finishQuestions() {
    setError(null);
    start(async () => {
      const r = await saveOnboarding({ site, target, tool, origine: origine() });
      if (r && "error" in r && r.error) {
        setError(r.error);
        setStep(1);
        return;
      }
      setStep("connect");
    });
  }

  function skipAll() {
    start(async () => {
      await skipOnboarding(origine());
      router.push("/app?offres=1");
    });
  }

  const next = () => {
    setError(null);
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else if (step === 3) finishQuestions();
  };
  const back = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === "finish") setStep("connect");
  };

  const top = (
    <div className="flex h-16 items-center justify-between px-5 sm:px-8">
      {step === 2 || step === 3 || step === "finish" ? (
        <button type="button" onClick={back} className="btn-ghost -ml-3 px-3" aria-label="Retour">
          <IconArrowLeft />
        </button>
      ) : (
        <span />
      )}
      {typeof step === "number" && <Dots step={step} />}
      {step !== "prep" ? (
        <button type="button" onClick={skipAll} className="text-[15px] text-muted hover:text-ink" disabled={pending}>
          Passer
        </button>
      ) : (
        <span />
      )}
    </div>
  );

  if (step === "prep") {
    return (
      <main className="glow-top flex min-h-dvh items-center justify-center px-5">
        <p className="text-shimmer text-2xl font-medium">On prépare ton compte…</p>
      </main>
    );
  }

  const question = (title: string, sub: string, field: React.ReactNode, canContinue: boolean, skipLabel: string) => (
    <div className="animate-fade-up mx-auto w-full max-w-xl px-5 text-center" key={String(step)}>
      <h1 className="title-lg">{title}</h1>
      <p className="mt-3 text-lg text-muted">{sub}</p>
      <div className="mt-8 text-left">{field}</div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button type="button" onClick={next} disabled={!canContinue || pending} className="btn-dark mt-6 min-h-12 rounded-full px-7 text-base">
        Continuer <IconArrowRight />
      </button>
      <div>
        <button type="button" onClick={next} disabled={pending} className="mt-4 text-[15px] text-accent-ink hover:underline">
          {skipLabel}
        </button>
      </div>
    </div>
  );

  return (
    <main className="glow-top flex min-h-dvh flex-col">
      {top}
      <div className="flex flex-1 items-start justify-center pt-[8vh] pb-16 sm:pt-[12vh]">
        {step === 1 &&
          question(
            "Quel est ton site ?",
            "Celui qui a du trafic mais pas assez de ventes.",
            <input
              className="card w-full px-5 py-5 text-lg outline-none focus:ring-2 focus:ring-accent/30"
              placeholder="monsaas.com"
              inputMode="url"
              autoCapitalize="none"
              spellCheck={false}
              value={site}
              onChange={(e) => setSite(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && site.trim() && next()}
              aria-label="Adresse de ton site"
              autoFocus
            />,
            Boolean(site.trim()),
            "Je n'ai pas encore de site",
          )}
        {step === 2 &&
          question(
            "Qui est ta cible ?",
            "Décris ton client idéal en une phrase.",
            <textarea
              className="card min-h-32 w-full resize-none px-5 py-4 text-lg outline-none focus:ring-2 focus:ring-accent/30"
              placeholder="Les freelances qui perdent du temps à relancer leurs factures."
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              aria-label="Ta cible"
              autoFocus
            />,
            Boolean(target.trim()),
            "Je ne sais pas encore",
          )}
        {step === 3 &&
          question(
            "Avec quoi as-tu construit ton site ?",
            "Maavo écrira les corrections dans le bon format.",
            <div className="flex flex-wrap justify-center gap-2.5" role="radiogroup" aria-label="Outil">
              {BUILD_TOOLS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={tool === id}
                  onClick={() => setTool(id)}
                  className={`rounded-full border px-4 py-2.5 text-[15px] font-medium transition-colors ${
                    tool === id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:bg-block"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>,
            Boolean(tool),
            "Je ne sais pas",
          )}

        {step === "connect" && (
          <div className="animate-fade-up mx-auto w-full max-w-xl px-5 text-center">
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-accent-ink shadow-[0_12px_34px_-8px_rgba(31,117,203,0.6)]">
              <MaavoMark className="h-11 w-11" color="#ffffff" />
            </span>
            <h1 className="title-lg mt-8">Connecte Maavo à ton IA</h1>
            <p className="mx-auto mt-4 max-w-md text-lg text-muted">
              Branche Maavo une fois : ton IA pourra ensuite auditer ton site et appliquer les corrections, directement dans ta conversation.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Ton IA">
              {CONNECT_TOOLS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={connectTool === t.id}
                  onClick={() => setConnectTool(t.id)}
                  className={`rounded-full border px-4 py-2 text-[15px] font-medium ${
                    connectTool === t.id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:bg-block"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setStep("finish")} className="btn-dark mt-7 min-h-12 rounded-full px-7 text-base">
              Connecter {CONNECT_TOOLS.find((t) => t.id === connectTool)?.label} <span className="text-white/50">·</span> 1 minute <IconArrowRight />
            </button>
            {connectTool === "claude" && (
              <p className="mt-5 text-[15px] text-muted">
                Pas encore de compte Claude ?{" "}
                <a href="https://claude.ai" target="_blank" rel="noreferrer" className="text-accent-ink hover:underline">
                  Crées-en un
                </a>{" "}
                (gratuit)
              </p>
            )}
          </div>
        )}

        {step === "finish" && (
          <div className="animate-fade-up mx-auto w-full max-w-2xl px-5">
            <div className="text-center">
              <h1 className="title-lg">Termine dans {CONNECT_TOOLS.find((t) => t.id === connectTool)?.label}</h1>
              <p className="mt-3 text-lg text-muted">2 minutes, puis Maavo audite ton site</p>
            </div>
            <div className="card mt-8 p-6 sm:p-8">
              <InstallGuide mcpUrl={mcpUrl} initial={connectTool} key={connectTool} />
            </div>
            <div className="mt-7 flex flex-col items-center gap-4">
              {connected ? (
                <>
                  <p className="flex items-center gap-2 font-semibold text-success" role="status">
                    <IconCheck /> Maavo est branché
                  </p>
                  <button type="button" onClick={() => router.push("/app?offres=1")} className="btn-dark min-h-12 rounded-full px-7 text-base">
                    Aller à mon espace <IconArrowRight />
                  </button>
                </>
              ) : (
                <>
                  <p className="flex items-center gap-2.5 font-semibold text-ink" role="status">
                    <span className="animate-pulse-dot h-3 w-3 rounded-full bg-[#e5534b]" /> En attente de la connexion…
                  </p>
                  <button type="button" onClick={() => router.push("/app?offres=1")} className="text-[15px] text-muted hover:text-ink">
                    Je le ferai plus tard
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
