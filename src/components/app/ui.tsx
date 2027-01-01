import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";

export function PageTitle({ title, sub, action }: { title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="title-md">{title}</h1>
        {sub && <p className="mt-2 text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function scoreColor(score: number | null) {
  if (score == null) return "text-muted bg-block";
  if (score >= 75) return "text-[#1e6b3e] bg-[#e7f5ec]";
  if (score >= 50) return "text-[#8a5a00] bg-[#fdf3dc]";
  return "text-[#8f2a24] bg-[#fdecec]";
}

export function ScorePill({ score }: { score: number | null }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${scoreColor(score)}`}>{score == null ? "—" : `${score}/100`}</span>;
}

export const dateFr = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" });

/** Bloc de consigne avec bouton Copier. */
export function PromptBlock({ text, title = "Correction à appliquer" }: { text: string; title?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-block">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
        <span className="text-sm font-semibold">{title}</span>
        <CopyButton text={text} />
      </div>
      <pre className="max-h-96 overflow-auto px-4 py-3 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap text-ink">{text}</pre>
    </div>
  );
}

export function Locked({ feature }: { feature: string }) {
  return (
    <div className="card mx-auto max-w-lg p-8 text-center">
      <p className="text-lg font-semibold text-ink">{feature} n&apos;est pas inclus dans ton forfait</p>
      <p className="mt-2 text-muted">3 sites, 100 audits par mois, suivi de l&apos;entonnoir, avant / après et audit des concurrents.</p>
      <Link href="?offres=1&plan=pro_mensuel" scroll={false} className="btn-dark mt-6">
        Mettre mon forfait à niveau
      </Link>
    </div>
  );
}

export function NeedPlan() {
  return (
    <div className="card mx-auto max-w-lg p-8 text-center">
      <p className="text-lg font-semibold text-ink">Mets ton forfait à niveau pour lancer tes audits</p>
      <p className="mt-2 text-muted">Sans engagement, résiliable en 1 clic.</p>
      <Link href="?offres=1" scroll={false} className="btn-dark mt-6">
        Mettre mon forfait à niveau
      </Link>
    </div>
  );
}
