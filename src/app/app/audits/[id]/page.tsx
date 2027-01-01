import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getAudit } from "@/lib/connector";
import { getAccount } from "@/lib/account";
import { PromptBlock, ScorePill, dateFr } from "@/components/app/ui";
import { AuditWaiting } from "@/components/app/AuditWaiting";
import { IconCheck } from "@/components/icons";

export const metadata = { title: "Rapport d'audit" };

export default async function AuditPage(props: PageProps<"/app/audits/[id]">) {
  const user = await requireUser("/app/audits");
  const { id } = await props.params;
  const [a, account] = await Promise.all([getAudit(user.id, id), getAccount(user.id, user.email)]);
  if (!a) notFound();
  const locked = !account.info;
  const rest = Math.max(a.problems.length - 1, 0);

  if (a.status === "en_cours") return <AuditWaiting id={a.id} host={a.host} />;

  if (a.status === "erreur") {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <p className="text-lg font-semibold text-ink">L&apos;audit de {a.host} n&apos;a pas abouti</p>
        <p className="mt-2 text-muted">{a.error}</p>
        <p className="mt-2 text-sm text-muted">Cet essai n&apos;est pas décompté. Vérifie que l&apos;adresse s&apos;ouvre bien dans un navigateur.</p>
        <Link href="/app" className="btn-dark mt-6">
          Relancer un audit
        </Link>
      </div>
    );
  }

  const subs = [
    ["Message", a.score_message],
    ["Confiance", a.score_confiance],
    ["Action", a.score_action],
    ["Mobile", a.score_mobile],
  ] as const;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/app/audits" className="text-sm text-muted hover:text-ink">
        ← Tous les audits
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="title-md">{a.host}</h1>
        <ScorePill score={a.score} />
        {a.competitor && <span className="rounded-full bg-block px-2.5 py-0.5 text-sm text-muted">Concurrent</span>}
      </div>
      <p className="mt-1 text-sm text-muted">
        Audité le {dateFr(a.completed_at ?? a.created_at)} ·{" "}
        <a href={a.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {a.url}
        </a>
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {subs.map(([l, v]) => (
          <div key={l} className="rounded-xl border border-line p-4">
            <p className="text-sm text-muted">{l}</p>
            <p className="mt-1 text-2xl font-semibold text-ink">{v ?? "—"}</p>
            <div className="mt-2 h-1.5 rounded-full bg-line">
              <div className="h-1.5 rounded-full bg-accent" style={{ width: `${v ?? 0}%` }} />
            </div>
          </div>
        ))}
      </div>

      {a.verdict && (
        <div className="mt-6 rounded-2xl bg-block p-5">
          <p className="text-sm font-semibold text-ink">Verdict</p>
          <p className="mt-1 text-[17px] text-ink">{a.verdict}</p>
        </div>
      )}

      {a.strengths.length > 0 && (
        <div className="mt-6">
          <h2 className="font-semibold text-ink">Ce qui marche déjà</h2>
          <ul className="mt-2 space-y-1.5">
            {a.strengths.map((s) => (
              <li key={s} className="flex gap-2 text-[15px] text-ink-soft">
                <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      <h2 className="mt-10 font-semibold text-ink">{a.competitor ? "Ce que tu peux en tirer" : "Ce qui bloque tes ventes"}, du plus coûteux au moins coûteux</h2>
      {locked ? (
        <>
          {a.problems[0] && (
            <div className="card mt-4 p-5">
              <div className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-ink">1</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{a.problems[0].titre}</p>
                  <p className="mt-1 text-[15px] text-muted">{a.problems[0].explication}</p>
                </div>
              </div>
            </div>
          )}
          <div className="relative mt-5 overflow-hidden rounded-2xl border border-line">
            <div aria-hidden="true" className="space-y-3 p-5 blur-[6px] select-none">
              {[0, 1, 2].map((k) => (
                <div key={k} className="rounded-xl bg-block p-4">
                  <div className="h-3.5 w-2/3 rounded bg-line" />
                  <div className="mt-2.5 h-3 w-full rounded bg-line" />
                  <div className="mt-1.5 h-3 w-5/6 rounded bg-line" />
                </div>
              ))}
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 p-6 text-center">
              <p className="text-lg font-semibold text-ink">
                La correction prête à appliquer{rest > 0 ? ` et ${rest} autre${rest > 1 ? "s" : ""} problème${rest > 1 ? "s" : ""}` : ""}
              </p>
              <p className="mt-1 max-w-md text-[15px] text-muted">
                Débloque les consignes que ton IA applique directement dans ton code, problème par problème.
              </p>
              <Link href="?offres=1" scroll={false} className="btn-dark mt-5">
                Mettre mon forfait à niveau
              </Link>
            </div>
          </div>
        </>
      ) : (
      <ol className="mt-4 space-y-5">
        {a.problems.map((p, i) => (
          <li key={p.titre} className="card p-5">
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-ink">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{p.titre}</p>
                <p className="mt-1 text-[15px] text-muted">{p.explication}</p>
                <div className="mt-4">
                  <PromptBlock text={p.prompt} title={i === 0 ? "Correction n°1 — à faire maintenant" : `Correction n°${i + 1}`} />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
      )}
      <p className="mt-8 text-center text-sm text-muted">
        Astuce : dans ton IA, écris « Maavo, applique ma prochaine correction ». Elle reçoit la consigne et modifie ton site.
      </p>
    </div>
  );
}
