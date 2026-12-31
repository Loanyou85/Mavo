import { IconArrowUp, IconCheck, IconPlus, MaavoMark } from "@/components/icons";

/** Maquettes illustratives de l'accueil (contenu d'exemple, pas de vraies données). */

export function BrowserFrame({ url, children, className = "" }: { url: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`card overflow-hidden ${className}`}>
      <div className="flex items-center gap-3 border-b border-line bg-[#f3f2ef] px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ec6a5e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#f4bf4f]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#61c554]" />
        </span>
        <span className="flex-1 truncate rounded-md bg-white px-3 py-1 text-center text-[11px] text-muted">{url}</span>
      </div>
      {children}
    </div>
  );
}

/** La barre de saisie : « Maavo, pourquoi monsaas.com ne vend pas ? » */
export function ChatPrompt({ text = "Maavo, pourquoi monsaas.com ne vend pas ?", tool = "Claude" }: { text?: string; tool?: string }) {
  return (
    <div className="card mx-auto w-full max-w-xl px-5 pt-5 pb-3.5">
      <p className="text-left text-lg text-ink sm:text-xl">{text}</p>
      <div className="mt-5 flex items-center justify-between">
        <IconPlus className="h-5 w-5 text-muted" />
        <span className="flex items-center gap-3">
          <span className="text-[15px] text-muted">{tool}</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-accent-ink text-white">
            <IconArrowUp className="h-4.5 w-4.5" />
          </span>
        </span>
      </div>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0" aria-hidden="true">
      <circle cx="32" cy="32" r={r} fill="none" stroke="#E9E9E7" strokeWidth="7" />
      <circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke="#2383E2"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={`${(score / 100) * c} ${c}`}
        transform="rotate(-90 32 32)"
      />
      <text x="32" y="37" textAnchor="middle" className="fill-ink text-[15px] font-bold">
        {score}
      </text>
    </svg>
  );
}

function ToolCall({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs text-muted">
      <MaavoMark className="h-3.5 w-3.5" />
      maavo · <span className="font-mono text-ink">{name}</span>
      <IconCheck className="h-3.5 w-3.5 text-success" />
    </span>
  );
}

/** Réponse de l'IA avec l'audit Maavo. */
export function AuditMock() {
  const subs = [
    ["Message", 48],
    ["Confiance", 31],
    ["Action", 57],
    ["Mobile", 66],
  ] as const;
  return (
    <div className="card w-full p-5 sm:p-6">
      <ToolCall name="auditer_site" />
      <div className="mt-4 flex items-center gap-4">
        <ScoreRing score={51} />
        <div>
          <p className="text-[13px] text-muted">Audit de monsaas.com</p>
          <p className="text-lg font-semibold text-ink">51 / 100</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2.5">
        {subs.map(([l, v]) => (
          <div key={l}>
            <div className="flex justify-between text-xs text-muted">
              <span>{l}</span>
              <span>{v}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-line">
              <div className="h-1.5 rounded-full bg-accent" style={{ width: `${v}%` }} />
            </div>
          </div>
        ))}
      </div>
      <ol className="mt-5 space-y-2.5 text-[13px] leading-snug">
        {[
          ["On ne comprend pas ce que fait le produit", "le titre parle de toi, pas du résultat client."],
          ["Aucune preuve", "ni avis, ni chiffre, ni visage derrière le produit."],
          ["Le bouton n'apparaît pas sur mobile", "il faut défiler deux écrans pour le voir."],
        ].map(([t, d], i) => (
          <li key={t} className="flex gap-2.5">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent-ink">
              {i + 1}
            </span>
            <span>
              <strong className="font-semibold text-ink">{t}</strong> <span className="text-muted">— {d}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** La correction appliquée dans le code par l'IA. */
export function FixMock() {
  return (
    <BrowserFrame url="lovable.dev/projects/monsaas">
      <div className="grid sm:grid-cols-[0.9fr_1.1fr]">
        <div className="border-b border-line bg-block p-4 sm:border-r sm:border-b-0">
          <p className="rounded-xl bg-white px-3 py-2 text-[12px] text-ink shadow-sm">Applique la correction n°1 de Maavo</p>
          <div className="mt-3">
            <ToolCall name="prochaine_correction" />
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            Je remplace le titre par une promesse claire et j&apos;ajoute le bouton dans le premier écran mobile.
          </p>
        </div>
        <div className="p-4 font-mono text-[11.5px] leading-[1.7]">
          <p className="text-muted">src/pages/Index.tsx</p>
          <p className="mt-2 rounded bg-[#fdecec] px-2 text-[#a1322c]">- &lt;h1&gt;La plateforme nouvelle génération&lt;/h1&gt;</p>
          <p className="rounded bg-[#e7f5ec] px-2 text-[#1e6b3e]">+ &lt;h1&gt;Tes factures relancées toutes seules&lt;/h1&gt;</p>
          <p className="rounded bg-[#e7f5ec] px-2 text-[#1e6b3e]">+ &lt;p&gt;Fini les impayés. 5 min par mois.&lt;/p&gt;</p>
          <p className="rounded bg-[#e7f5ec] px-2 text-[#1e6b3e]">+ &lt;Button&gt;Essayer gratuitement&lt;/Button&gt;</p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#e7f5ec] px-2.5 py-1 font-sans text-[11px] font-medium text-success">
            <IconCheck className="h-3.5 w-3.5" /> Correction appliquée
          </p>
        </div>
      </div>
    </BrowserFrame>
  );
}

/** Liste des corrections, une priorité à la fois. */
export function NextFixMock() {
  const items: [string, boolean][] = [
    ["Titre : une promesse claire en 5 secondes", true],
    ["Bouton visible dès le premier écran mobile", true],
    ["Ajouter le prix sur l'accueil", false],
    ["Montrer qui est derrière le produit", false],
    ["Raccourcir le formulaire d'inscription", false],
  ];
  return (
    <div className="card w-full overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <span className="text-sm font-semibold text-ink">Corrections · monsaas.com</span>
        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent-ink">51 → 68</span>
      </div>
      <ul className="divide-y divide-line">
        {items.map(([t, done], i) => (
          <li key={t} className={`flex items-center gap-3 px-5 py-3 ${i === 2 ? "bg-accent-soft/60" : ""}`}>
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                done ? "border-accent-ink bg-accent-ink text-white" : "border-[#c9c9c6] bg-white"
              }`}
              aria-hidden="true"
            >
              {done && <IconCheck className="h-3.5 w-3.5" />}
            </span>
            <span className={`text-[13px] ${done ? "text-muted line-through" : "text-ink"}`}>{t}</span>
            {i === 2 && <span className="ml-auto shrink-0 text-[11px] font-medium text-accent-ink">Prochaine</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** L'entonnoir de la semaine, avec l'étape qui fuit. */
export function FunnelMock() {
  const steps = [
    ["Visites", 1240, 100],
    ["Inscriptions", 86, 42],
    ["Paiements commencés", 31, 26],
    ["Ventes", 4, 9],
  ] as const;
  return (
    <div className="card w-full p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-ink">Semaine du 5 janvier</span>
        <ToolCall name="voir_entonnoir" />
      </div>
      <div className="mt-5 space-y-3">
        {steps.map(([l, v, w], i) => (
          <div key={l}>
            <div className="flex justify-between text-[13px]">
              <span className="text-ink">{l}</span>
              <span className="font-medium text-ink">{v.toLocaleString("fr-FR")}</span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-line">
              <div className={`h-2.5 rounded-full ${i === 3 ? "bg-[#e5534b]" : "bg-accent"}`} style={{ width: `${w}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 rounded-xl bg-[#fdecec] px-3.5 py-2.5 text-[13px] text-[#8f2a24]">
        <strong>Ça fuit ici :</strong> seuls 13 % des paiements commencés vont au bout.
      </p>
    </div>
  );
}

/** Les outils compatibles. */
export function ToolsMock() {
  const tools = [
    ["Claude", "Web, ordinateur, mobile"],
    ["Claude Code", "Dans ton terminal"],
    ["Lovable", "Dans le chat du projet"],
    ["Cursor", "Dans l'éditeur"],
    ["Bolt, v0, Replit", "Via Claude"],
    ["Webflow, Wix, Shopify", "Via Claude, corrections à la main"],
  ];
  return (
    <div className="grid w-full grid-cols-2 gap-3">
      {tools.map(([t, d]) => (
        <div key={t} className="card p-4">
          <p className="text-[15px] font-semibold text-ink">{t}</p>
          <p className="mt-0.5 text-[12px] text-muted">{d}</p>
        </div>
      ))}
    </div>
  );
}
