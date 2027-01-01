import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { displayName, getAccount, getProfile } from "@/lib/account";
import { freeAuditAvailable, listAudits, listFixes } from "@/lib/connector";
import { AuditBox } from "@/components/app/AuditBox";
import { ScorePill, dateFr } from "@/components/app/ui";
import { CopyButton } from "@/components/CopyButton";
import { MaavoMark } from "@/components/icons";

function greeting(name: string) {
  const h = Number(new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hour12: false, timeZone: "Europe/Paris" }).format(new Date()));
  if (h >= 5 && h < 12) return `Bonjour, ${name}`;
  if (h >= 12 && h < 18) return `Bon après-midi, ${name}`;
  if (h >= 18 && h < 23) return `Bonsoir, ${name}`;
  return `Encore debout, ${name}\u00a0?`;
}

export default async function AppHome() {
  const user = await requireUser("/app");
  const [profile, account, audits] = await Promise.all([getProfile(user.id), getAccount(user.id, user.email), listAudits(user.id, null, 4)]);
  const site = profile?.site_url ?? "";
  const nextFix = (await listFixes(user.id)).find((f) => !f.done);
  const freeAudit = !account.info && (await freeAuditAvailable(user.id));
  const host = site.replace(/^https?:\/\//, "") || "monsaas.com";
  const prompts = [
    `Maavo, pourquoi ${host} ne vend pas ?`,
    "Maavo, applique ma prochaine correction",
    "Maavo, cette semaine : 900 visites, 40 inscriptions, 3 ventes",
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="title-lg pt-4 text-center sm:pt-10">{greeting(displayName(profile, user.email))}</h1>
      <div className="mt-8">
        <AuditBox defaultSite={site} active={Boolean(account.info) || freeAudit} competitors={Boolean(account.info?.competitors)} />
        {freeAudit && <p className="mt-3 text-center text-sm font-medium text-accent-ink">Ton premier audit est offert</p>}
      </div>

      {!profile?.connected_at ? (
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-accent/25 bg-gradient-to-r from-accent-soft to-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-3">
            <MaavoMark className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold text-ink">Connecte Maavo à ton IA</p>
              <p className="text-[15px] text-muted">Audite et corrige ton site en 1 prompt, dans Claude, Lovable ou Cursor.</p>
            </div>
          </div>
          <Link href="/bienvenue?etape=connecter" className="btn-secondary shrink-0">
            Connecter
          </Link>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-line p-5">
          <p className="font-semibold text-ink">À demander à ton IA</p>
          <ul className="mt-3 space-y-2">
            {prompts.map((p) => (
              <li key={p} className="flex items-center justify-between gap-3 rounded-xl bg-block py-1.5 pr-1.5 pl-4">
                <span className="text-[15px] text-ink">{p}</span>
                <CopyButton text={p} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {(audits.length > 0 || nextFix) && (
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {audits.length > 0 && (
            <section className="rounded-2xl border border-line p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-ink">Derniers audits</h2>
                <Link href="/app/audits" className="text-sm text-accent-ink hover:underline">
                  Tout voir
                </Link>
              </div>
              <ul className="mt-3 divide-y divide-line">
                {audits.map((a) => (
                  <li key={a.id}>
                    <Link href={`/app/audits/${a.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:opacity-80">
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] text-ink">{a.host}</span>
                        <span className="text-xs text-muted">{dateFr(a.created_at)}</span>
                      </span>
                      {a.status === "termine" ? (
                        <ScorePill score={a.score} />
                      ) : (
                        <span className="text-xs text-muted">{a.status === "en_cours" ? "En cours…" : "Échec"}</span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {nextFix && (
            <section className="rounded-2xl border border-line p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-ink">Prochaine correction</h2>
                <Link href="/app/corrections" className="text-sm text-accent-ink hover:underline">
                  Toutes
                </Link>
              </div>
              <p className="mt-3 text-[15px] font-medium text-ink">{nextFix.title}</p>
              {nextFix.why && <p className="mt-1 text-sm text-muted">{nextFix.why}</p>}
              {account.info ? (
                <Link href="/app/corrections" className="btn-secondary mt-4 min-h-9 text-sm">
                  Voir la consigne
                </Link>
              ) : (
                <Link href="?offres=1" scroll={false} className="btn-dark mt-4 min-h-9 text-sm">
                  Débloquer la correction
                </Link>
              )}
            </section>
          )}
        </div>
      )}

      {account.info && (
        <p className="mt-10 text-center text-sm text-muted">
          Forfait {account.info.name}
          {account.offered ? " (accès offert)" : ""} · {account.auditsThisMonth} audit{account.auditsThisMonth > 1 ? "s" : ""} sur{" "}
          {account.info.auditsPerMonth} ce mois-ci
        </p>
      )}
    </div>
  );
}
