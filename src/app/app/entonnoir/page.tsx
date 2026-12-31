import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getAccount, getProfile } from "@/lib/account";
import { db } from "@/lib/supabase/admin";
import { getFunnel, hostOf, leakOf, mondayOf } from "@/lib/connector";
import { FunnelForm } from "@/components/app/FunnelForm";
import { Locked, NeedPlan, PageTitle, dateFr } from "@/components/app/ui";

export const metadata = { title: "Entonnoir" };

const pct = (a: number | null, b: number | null) => (a != null && b != null && b > 0 ? `${((a / b) * 100).toFixed(1).replace(".", ",")} %` : "—");

export default async function EntonnoirPage(props: PageProps<"/app/entonnoir">) {
  const user = await requireUser("/app/entonnoir");
  const [account, profile] = await Promise.all([getAccount(user.id, user.email), getProfile(user.id)]);
  if (!account.info) return (<div className="mx-auto max-w-3xl"><PageTitle title="Entonnoir" /><NeedPlan /></div>);
  if (!account.info.funnel) return (<div className="mx-auto max-w-3xl"><PageTitle title="Entonnoir" /><Locked feature="Le suivi de l'entonnoir" /></div>);

  const { data: rows } = await db().from("site_funnel").select("host").eq("user_id", user.id);
  const hosts = [...new Set([...(profile?.site_url ? [hostOf(profile.site_url)] : []), ...(rows ?? []).map((r) => r.host as string)])];
  const sp = await props.searchParams;
  const host = typeof sp.site === "string" && hosts.includes(sp.site) ? sp.site : hosts[0];

  if (!host) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageTitle title="Entonnoir" />
        <div className="card p-8 text-center">
          <p className="text-muted">Indique d&apos;abord ton site dans Paramètres, ou lance un audit.</p>
          <Link href="/app/parametres" className="btn-dark mt-5">
            Paramètres
          </Link>
        </div>
      </div>
    );
  }

  const weeks = await getFunnel(user.id, host, 12);
  const last = weeks[weeks.length - 1];
  const leak = last ? leakOf(last) : null;
  const max = last ? Math.max(1, last.visits ?? 0, last.signups ?? 0, last.checkouts ?? 0, last.sales ?? 0) : 1;

  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle title="Entonnoir" sub="Tes chiffres semaine après semaine, et l'étape où tu perds le plus de monde." />
      {hosts.length > 1 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {hosts.map((h) => (
            <Link key={h} href={`?site=${h}`} className={`chip ${h === host ? "border-ink! bg-ink! text-white!" : ""}`}>
              {h}
            </Link>
          ))}
        </div>
      )}
      <FunnelForm site={host} week={mondayOf(new Date())} />

      {last && (
        <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <div className="card p-5 sm:p-6">
            <p className="font-semibold text-ink">Semaine du {dateFr(last.week_start)}</p>
            <div className="mt-4 space-y-3">
              {([
                ["Visites", last.visits],
                ["Inscriptions", last.signups],
                ["Paiements commencés", last.checkouts],
                ["Ventes", last.sales],
              ] as const).map(([l, v]) => (
                <div key={l}>
                  <div className="flex justify-between text-sm">
                    <span className="text-ink">{l}</span>
                    <span className="font-medium text-ink">{v ?? "—"}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 rounded-full bg-line">
                    <div className="h-2.5 rounded-full bg-accent" style={{ width: `${v != null ? Math.max(2, (v / max) * 100) : 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className={`mt-5 rounded-xl px-3.5 py-2.5 text-sm ${leak ? "bg-[#fdecec] text-[#8f2a24]" : "bg-block text-muted"}`}>
              {leak
                ? `Ça fuit entre les ${leak.from} et les ${leak.to} : ${(leak.rate * 100).toFixed(1).replace(".", ",")} % passent.`
                : "Pas encore assez de volume (au moins 10 personnes par étape) pour désigner l'étape qui fuit."}
            </p>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-muted">
                  <th className="px-4 py-3 font-medium">Semaine</th>
                  <th className="px-3 py-3 font-medium">Visites</th>
                  <th className="px-3 py-3 font-medium">Inscr.</th>
                  <th className="px-3 py-3 font-medium">Paiem.</th>
                  <th className="px-3 py-3 font-medium">Ventes</th>
                  <th className="px-4 py-3 font-medium">Conv.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[...weeks].reverse().map((w) => (
                  <tr key={w.week_start}>
                    <td className="px-4 py-2.5 text-ink">{dateFr(w.week_start)}</td>
                    <td className="px-3 py-2.5">{w.visits ?? "—"}</td>
                    <td className="px-3 py-2.5">{w.signups ?? "—"}</td>
                    <td className="px-3 py-2.5">{w.checkouts ?? "—"}</td>
                    <td className="px-3 py-2.5">{w.sales ?? "—"}</td>
                    <td className="px-4 py-2.5 font-medium">{pct(w.sales, w.visits)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
