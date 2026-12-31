import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";
import { monthStart } from "@/lib/account";
import { tierOfPlan, euros } from "@/lib/plans";
import { Logo } from "@/components/Logo";
import { dateFr } from "@/components/app/ui";

export const metadata = { title: "Admin", robots: { index: false } };

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-semibold text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export default async function AdminPage() {
  await requireAdmin();
  const since = monthStart().toISOString();
  const [profiles, subs, auditsMonth, recentAudits, canceled] = await Promise.all([
    db().from("profiles").select("email, first_name, site_url, connected_at, created_at").order("created_at", { ascending: false }).limit(200),
    db().from("subscriptions").select("email, plan, amount, interval, status, created_at").in("status", ["active", "trialing", "past_due"]),
    db().from("site_audits").select("id", { count: "exact", head: true }).gte("created_at", since),
    db().from("site_audits").select("id, host, score, status, created_at, competitor").order("created_at", { ascending: false }).limit(15),
    db().from("subscriptions").select("stripe_subscription_id", { count: "exact", head: true }).gte("canceled_at", since),
  ]);
  const users = profiles.data ?? [];
  const active = subs.data ?? [];
  const mrr = active.reduce((sum, s) => sum + (s.interval === "year" ? s.amount / 12 : s.amount), 0) / 100;
  const byTier = { starter: 0, pro: 0, max: 0 } as Record<string, number>;
  for (const s of active) {
    const t = tierOfPlan(s.plan);
    if (t) byTier[t] += 1;
  }
  const connected = users.filter((u) => u.connected_at).length;

  return (
    <div className="min-h-dvh bg-white">
      <header className="border-b border-line">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/app" aria-label="Retour à mon espace">
            <Logo size={22} />
          </Link>
          <span className="text-sm font-medium text-muted">Admin</span>
        </div>
      </header>
      <main className="container-page py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="MRR" value={euros(Math.round(mrr * 100) / 100)} sub="annuels ramenés au mois" />
          <Stat label="Abonnés actifs" value={active.length} sub={`Starter ${byTier.starter} · Pro ${byTier.pro} · Max ${byTier.max}`} />
          <Stat label="Comptes" value={users.length} sub={`${connected} ont branché le connecteur`} />
          <Stat label="Audits ce mois-ci" value={auditsMonth.count ?? 0} sub={`${canceled.count ?? 0} résiliation(s) ce mois-ci`} />
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <section className="card overflow-hidden">
            <h2 className="border-b border-line px-5 py-3 font-semibold">Derniers comptes</h2>
            <ul className="divide-y divide-line">
              {users.slice(0, 20).map((u) => {
                const sub = active.find((s) => s.email === u.email);
                return (
                  <li key={u.email} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-ink">{u.email}</span>
                      <span className="block truncate text-xs text-muted">
                        {dateFr(u.created_at)} · {u.site_url ?? "pas de site"} · {u.connected_at ? "connecteur branché" : "pas branché"}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-block px-2.5 py-0.5 text-xs">{sub ? tierOfPlan(sub.plan) : "—"}</span>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="card overflow-hidden">
            <h2 className="border-b border-line px-5 py-3 font-semibold">Derniers audits</h2>
            <ul className="divide-y divide-line">
              {(recentAudits.data ?? []).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span>
                    {a.host}
                    {a.competitor ? " (concurrent)" : ""} <span className="text-xs text-muted">· {dateFr(a.created_at)}</span>
                  </span>
                  <span className="text-muted">{a.status === "termine" ? `${a.score}/100` : a.status}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
