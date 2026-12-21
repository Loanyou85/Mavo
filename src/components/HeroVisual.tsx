import { ScoreRing } from "@/components/ScoreRing";

const PROBLEMES = [
  { texte: "Le titre ne dit pas pour qui est l'outil", niveau: "Critique" },
  { texte: "Sur mobile, le bouton d'essai est sous l'écran", niveau: "Important" },
  { texte: "Le prix n'apparaît qu'après l'inscription", niveau: "Important" },
] as const;

const SOUS_NOTES = [
  { label: "Message", value: 38 },
  { label: "Confiance", value: 55 },
  { label: "Action", value: 31 },
  { label: "Mobile", value: 64 },
];

/**
 * Illustration du bandeau d'accueil : un rapport Mavo (données FICTIVES, signalées)
 * et le prompt prêt à coller. Purement décorative pour les lecteurs d'écran,
 * le texte du bandeau décrit déjà ce que fait Mavo.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[540px] lg:mr-0" aria-hidden="true">
      {/* Halo */}
      <div className="absolute -inset-10 -z-0 rounded-[48px] bg-accent/25 blur-3xl" />

      {/* Fenêtre du rapport */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] ring-1 ring-black/5">
        <div className="flex items-center gap-3 border-b border-line bg-block px-4 py-2.5">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5e3]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5e3]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#e5e5e3]" />
          </span>
          <span className="min-w-0 flex-1 truncate rounded-md border border-line bg-white px-2.5 py-1 text-center text-xs text-muted">
            mavo · rapport de tonsaas.com
          </span>
          <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[11px] text-muted">Exemple</span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-5">
            <ScoreRing score={42} size={104} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Score Mavo</p>
              <p className="mt-1 text-[17px] font-bold leading-snug tracking-tight">3 problèmes bloquent tes ventes</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
                {SOUS_NOTES.map((s) => (
                  <li key={s.label}>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-muted">{s.label}</span>
                      <span className="font-semibold tabular-nums">{s.value}</span>
                    </div>
                    <div className="mt-1 h-1 rounded-full bg-block">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${s.value}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ol className="mt-5 space-y-2">
            {PROBLEMES.map((p, i) => (
              <li key={p.texte} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-[13.5px]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-ink">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 truncate">{p.texte}</span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    p.niveau === "Critique" ? "bg-[#fdecea] text-[#b42318]" : "bg-[#fdf3e1] text-[#9a5b00]"
                  }`}
                >
                  {p.niveau}
                </span>
              </li>
            ))}
          </ol>
          {/* Espace pour la carte du prompt qui chevauche le bas de la fenêtre */}
          <div className="h-24 sm:h-20" />
        </div>
      </div>

      {/* Prompt prêt à coller */}
      <div className="animate-flotte absolute -bottom-10 left-3 right-3 rounded-2xl border border-white/10 bg-night-2 p-4 text-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] sm:-left-8 sm:right-auto sm:w-[360px]">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[13px] font-semibold">
            <span className="h-2 w-2 rounded-full bg-accent-bright" />
            Prompt · Lovable
          </span>
          <span className="rounded-md border border-white/15 px-2 py-0.5 text-[11px] text-white/70">Copier</span>
        </div>
        <p className="mt-2.5 font-mono text-[12px] leading-relaxed text-white/75">
          Dans mon projet Lovable, remplace le titre de l&apos;accueil par une phrase qui dit pour qui est
          l&apos;outil et ce qu&apos;il fait gagner. Ne touche à rien d&apos;autre.
          <span className="ml-0.5 inline-block h-3.5 w-[7px] translate-y-0.5 bg-accent-bright/80" />
        </p>
      </div>

      {/* Pastille */}
      <div className="absolute -right-3 -top-5 hidden items-center gap-2 rounded-full border border-white/15 bg-night-2/90 px-3.5 py-2 text-[13px] font-semibold text-white shadow-lg backdrop-blur sm:flex">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="#5AA9F5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.5 10.5l3.5 3.5 7.5-8" />
        </svg>
        Correction n°1 prête
      </div>
    </div>
  );
}
