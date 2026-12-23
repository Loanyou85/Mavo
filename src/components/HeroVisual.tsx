import { ScoreRing } from "@/components/ScoreRing";
import { Rings } from "@/components/Rings";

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
 * Illustration du bandeau d'accueil : un rapport Maavo (données FICTIVES, signalées)
 * posé sur le panneau bleu de la marque, avec les anneaux de la cible du logo,
 * et le prompt prêt à coller. Décorative pour les lecteurs d'écran.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[560px] pb-10 lg:mr-0" aria-hidden="true">
      {/* Panneau bleu + anneaux */}
      <div className="stage-blue relative rounded-[28px] p-4 pb-24 shadow-[0_30px_60px_-30px_rgba(24,93,163,0.6)] sm:p-8 sm:pb-24">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]">
          <Rings className="absolute -right-48 -top-48 h-[620px] w-[620px]" />
        </div>

        {/* Fenêtre du rapport */}
        <div className="relative overflow-hidden rounded-2xl bg-white text-ink shadow-[0_24px_48px_-24px_rgba(10,30,60,0.55)]">
          <div className="flex items-center gap-3 border-b border-line bg-block px-4 py-2.5">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e2e1de]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e2e1de]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e2e1de]" />
            </span>
            <span className="min-w-0 flex-1 truncate rounded-md border border-line bg-white px-2.5 py-1 text-center text-xs text-muted">
              Rapport Maavo · tonsaas.com
            </span>
            <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[11px] text-muted">Exemple</span>
          </div>

          <div className="p-4 sm:p-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <ScoreRing score={42} size={96} />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Score Maavo</p>
                <p className="mt-1 text-[16px] font-bold leading-snug tracking-tight sm:text-[17px]">3 problèmes bloquent tes ventes</p>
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
                <li key={p.texte} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-[13px] sm:text-[13.5px]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-ink">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 leading-snug sm:truncate">{p.texte}</span>
                  <span
                    className={`hidden shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold min-[420px]:inline ${
                      p.niveau === "Critique" ? "bg-[#fdecea] text-[#b42318]" : "bg-[#fdf3e1] text-[#9a5b00]"
                    }`}
                  >
                    {p.niveau}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Prompt prêt à coller */}
      <div className="animate-flotte absolute bottom-0 left-3 right-3 rounded-2xl bg-ink p-4 text-white shadow-[0_24px_48px_-20px_rgba(0,0,0,0.5)] sm:-left-6 sm:right-auto sm:w-[360px]">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[13px] font-semibold">
            <span className="h-2 w-2 rounded-full bg-[#5aa9f5]" />
            Prompt · Lovable
          </span>
          <span className="rounded-md border border-white/15 px-2 py-0.5 text-[11px] text-white/70">Copier</span>
        </div>
        <p className="mt-2.5 font-mono text-[12px] leading-relaxed text-white/75">
          Dans mon projet Lovable, remplace le titre de l&apos;accueil par une phrase qui dit pour qui est
          l&apos;outil et ce qu&apos;il fait gagner. Ne touche à rien d&apos;autre.
        </p>
      </div>
    </div>
  );
}
