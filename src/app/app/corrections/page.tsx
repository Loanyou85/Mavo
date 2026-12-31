import { requireUser } from "@/lib/auth";
import { getAccount } from "@/lib/account";
import { listFixes } from "@/lib/connector";
import { FixItem } from "@/components/app/FixItem";
import { NeedPlan, PageTitle } from "@/components/app/ui";

export const metadata = { title: "Corrections" };

export default async function CorrectionsPage() {
  const user = await requireUser("/app/corrections");
  const [account, fixes] = await Promise.all([getAccount(user.id, user.email), listFixes(user.id)]);
  const hosts = [...new Set(fixes.map((f) => f.host))];

  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Corrections" sub="Une priorité à la fois : la plus rentable d'abord. Coche quand c'est fait." />
      {!account.info && fixes.length === 0 ? (
        <NeedPlan />
      ) : fixes.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-semibold text-ink">Aucune correction pour l&apos;instant</p>
          <p className="mt-2 text-muted">Lance un audit : chaque problème trouvé arrive ici avec sa consigne prête à appliquer.</p>
        </div>
      ) : (
        hosts.map((h) => {
          const list = fixes.filter((f) => f.host === h);
          const todo = list.filter((f) => !f.done);
          const latestAudit = todo[0]?.audit_id;
          const nextId = todo.filter((f) => f.audit_id === latestAudit).sort((a, b) => a.position - b.position)[0]?.id;
          const ordered = [...todo.filter((f) => f.audit_id === latestAudit).sort((a, b) => a.position - b.position), ...todo.filter((f) => f.audit_id !== latestAudit), ...list.filter((f) => f.done)];
          return (
            <section key={h} className="mb-10">
              <h2 className="mb-3 flex items-baseline gap-2 font-semibold text-ink">
                {h} <span className="text-sm font-normal text-muted">· {todo.length} à faire</span>
              </h2>
              <ul className="space-y-3">
                {ordered.map((f) => (
                  <FixItem key={f.id} id={f.id} title={f.title} why={f.why} prompt={f.prompt} done={f.done} highlight={f.id === nextId} />
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
