import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/supabase/admin";
import { monthStart } from "@/lib/account";
import { hasFreeAccess } from "@/lib/env";
import { tierOfPlan, euros } from "@/lib/plans";
import { toolLabel } from "@/lib/constants";
import { Logo } from "@/components/Logo";
import { ExcludeMe } from "@/components/Tracker";

export const metadata = { title: "Admin", robots: { index: false } };

type Periode = "1" | "7" | "30" | "90";
const PERIODES: [Periode, string][] = [
  ["1", "Aujourd'hui"],
  ["7", "7 jours"],
  ["30", "30 jours"],
  ["90", "90 jours"],
];

type ProfileRow = {
  user_id: string;
  email: string;
  first_name: string | null;
  site_url: string | null;
  tool: string | null;
  source: string | null;
  onboarded_at: string | null;
  connected_at: string | null;
  checkout_started_at: string | null;
  last_seen_at: string | null;
  created_at: string;
};

/** Les étapes du parcours d'un compte, dans l'ordre. */
const ETAPES = [
  { id: "inscrit", label: "Compte créé", bloque: "N'a pas répondu aux 3 questions" },
  { id: "onboarding", label: "Questions remplies", bloque: "N'a pas branché le connecteur" },
  { id: "connecteur", label: "Connecteur branché", bloque: "N'a lancé aucun audit" },
  { id: "audit", label: "1er audit lancé", bloque: "N'a pas ouvert le paiement" },
  { id: "paiement", label: "Paiement ouvert", bloque: "N'a pas payé" },
  { id: "abonne", label: "Abonné", bloque: "" },
] as const;
type EtapeId = (typeof ETAPES)[number]["id"];

function startOfDayParis(daysAgo: number): Date {
  const now = new Date();
  const paris = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const offset = now.getTime() - paris.getTime();
  paris.setHours(0, 0, 0, 0);
  paris.setDate(paris.getDate() - (daysAgo - 1));
  return new Date(paris.getTime() + offset);
}

const quand = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : "—";

const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)} %` : "—");

function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="card p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums text-ink">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

function Repartition({ title, rows, total }: { title: string; rows: [string, number][]; total: number }) {
  return (
    <section className="card p-5">
      <h3 className="font-semibold">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Pas encore de visite.</p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {rows.slice(0, 8).map(([label, n]) => (
            <li key={label} className="text-sm">
              <div className="flex justify-between gap-3">
                <span className="truncate">{label}</span>
                <span className="shrink-0 tabular-nums text-muted">
                  {n} · {pct(n, total)}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-block">
                <div className="h-1.5 rounded-full bg-accent" style={{ width: `${total ? Math.max(2, (n / total) * 100) : 0}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  await requireAdmin();
  const { p } = await searchParams;
  const periode: Periode = PERIODES.some(([k]) => k === p) ? (p as Periode) : "30";
  const since = startOfDayParis(Number(periode));
  const sinceIso = since.toISOString();

  const [profiles, subs, audits, stats, breakdown, canceled, recentViews] = await Promise.all([
    db()
      .from("profiles")
      .select("user_id, email, first_name, site_url, tool, source, onboarded_at, connected_at, checkout_started_at, last_seen_at, created_at")
      .order("created_at", { ascending: false })
      .limit(1000),
    db().from("subscriptions").select("email, plan, amount, interval, status, created_at").in("status", ["active", "trialing", "past_due"]),
    db().from("site_audits").select("user_id, host, score, status, created_at, competitor").order("created_at", { ascending: false }).limit(2000),
    db().rpc("visit_stats", { p_since: sinceIso }),
    db().rpc("visit_breakdown", { p_since: sinceIso }),
    db().from("subscriptions").select("stripe_subscription_id", { count: "exact", head: true }).gte("canceled_at", monthStart().toISOString()),
    db().from("page_views").select("session_id, created_at, path, source, device, referrer_host").gte("created_at", sinceIso).order("created_at", { ascending: false }).limit(1500),
  ]);

  const users = (profiles.data ?? []) as ProfileRow[];
  const active = subs.data ?? [];
  const allAudits = audits.data ?? [];
  const days = (stats.data ?? []) as { day: string; sessions: number; views: number }[];
  const parts = (breakdown.data ?? []) as { kind: string; label: string; sessions: number }[];
  const trackingReady = !stats.error;

  // --- Argent
  const mrr = active.reduce((sum, s) => sum + (s.interval === "year" ? s.amount / 12 : s.amount), 0) / 100;
  const byTier = { starter: 0, pro: 0, max: 0 } as Record<string, number>;
  for (const s of active) {
    const t = tierOfPlan(s.plan);
    if (t) byTier[t] += 1;
  }

  // --- Parcours de chaque compte
  const auditsByUser = new Map<string, typeof allAudits>();
  for (const a of allAudits) {
    const list = auditsByUser.get(a.user_id) ?? [];
    list.push(a);
    auditsByUser.set(a.user_id, list);
  }
  const subByEmail = new Map(active.map((s) => [s.email?.toLowerCase(), s]));
  const comptes = users.map((u) => {
    const sub = subByEmail.get(u.email.toLowerCase());
    const offert = !sub && hasFreeAccess(u.email);
    const ua = auditsByUser.get(u.user_id) ?? [];
    const dernier = ua.find((a) => !a.competitor);
    let etape: EtapeId = "inscrit";
    if (u.onboarded_at) etape = "onboarding";
    if (u.connected_at) etape = "connecteur";
    if (ua.length) etape = "audit";
    if (u.checkout_started_at) etape = "paiement";
    if (sub || offert) etape = "abonne";
    return { ...u, sub, offert, nbAudits: ua.length, dernier, etape };
  });

  // --- Tunnel de la période : visiteurs uniques puis comptes créés dans la période
  const visiteurs = days.reduce((n, d) => n + Number(d.sessions), 0);
  const vues = days.reduce((n, d) => n + Number(d.views), 0);
  const pageSessions = (path: string) => Number(parts.find((x) => x.kind === "page" && x.label === path)?.sessions ?? 0);
  const nouveaux = comptes.filter((c) => c.created_at >= sinceIso);
  const atteint = (id: EtapeId) => {
    const i = ETAPES.findIndex((e) => e.id === id);
    return nouveaux.filter((c) => ETAPES.findIndex((e) => e.id === c.etape) >= i).length;
  };
  const tunnel: { label: string; n: number }[] = [
    { label: "Visiteurs uniques", n: visiteurs },
    { label: "Ont vu la page de connexion", n: pageSessions("/connexion") },
    ...ETAPES.map((e) => ({ label: e.label, n: atteint(e.id) })),
  ];
  let pire = -1;
  let pirePerte = -1;
  tunnel.forEach((t, i) => {
    if (i === 0) return;
    const prev = tunnel[i - 1].n;
    if (prev <= 0) return;
    const perte = (prev - t.n) / prev;
    if (perte > pirePerte) {
      pirePerte = perte;
      pire = i;
    }
  });

  const sources = parts.filter((x) => x.kind === "source").map((x) => [x.label, Number(x.sessions)] as [string, number]).sort((a, b) => b[1] - a[1]);
  const pages = parts.filter((x) => x.kind === "page").map((x) => [x.label, Number(x.sessions)] as [string, number]).sort((a, b) => b[1] - a[1]);
  const devices = parts.filter((x) => x.kind === "device").map((x) => [x.label, Number(x.sessions)] as [string, number]).sort((a, b) => b[1] - a[1]);
  const maxDay = Math.max(1, ...days.map((d) => Number(d.sessions)));
  const auditsPeriode = allAudits.filter((a) => a.created_at >= sinceIso).length;
  const etapeLabel = (id: EtapeId) => ETAPES.find((e) => e.id === id)!;

  // --- Dernières visites, une ligne par visite (onglet)
  type Vue = { session_id: string; created_at: string; path: string; source: string; device: string; referrer_host: string | null };
  const visites = new Map<string, { debut: string; fin: string; pages: string[]; source: string; device: string; ref: string | null }>();
  for (const v of ((recentViews.data ?? []) as Vue[]).slice().reverse()) {
    const cur = visites.get(v.session_id);
    if (!cur) visites.set(v.session_id, { debut: v.created_at, fin: v.created_at, pages: [v.path], source: v.source, device: v.device, ref: v.referrer_host });
    else {
      cur.fin = v.created_at;
      if (cur.pages[cur.pages.length - 1] !== v.path) cur.pages.push(v.path);
    }
  }
  const dernieres = [...visites.values()].sort((a, b) => (a.debut < b.debut ? 1 : -1)).slice(0, 60);
  const duree = (a: string, b: string) => {
    const s = Math.round((new Date(b).getTime() - new Date(a).getTime()) / 1000);
    return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")}`;
  };

  return (
    <div className="min-h-dvh bg-white">
      <ExcludeMe />
      <header className="border-b border-line">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/app" aria-label="Retour à mon espace">
            <Logo size={22} />
          </Link>
          <span className="text-sm font-medium text-muted">Admin</span>
        </div>
      </header>
      <main className="container-page py-10">
        <nav className="mb-6 flex flex-wrap gap-2" aria-label="Période">
          {PERIODES.map(([k, label]) => (
            <Link
              key={k}
              href={`/admin?p=${k}`}
              className={`rounded-full border px-3.5 py-1.5 text-sm ${k === periode ? "border-ink bg-ink text-white" : "border-line text-muted hover:text-ink"}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {!trackingReady && (
          <p className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
            Le compteur de visites n&apos;est pas encore actif dans la base.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Visiteurs uniques" value={visiteurs} sub={`${vues} pages vues`} />
          <Stat label="Comptes créés" value={nouveaux.length} sub={`${pct(nouveaux.length, visiteurs)} des visiteurs · ${users.length} au total`} />
          <Stat label="MRR" value={euros(Math.round(mrr * 100) / 100)} sub={`${active.length} abonné(s) · Starter ${byTier.starter} · Pro ${byTier.pro} · Max ${byTier.max}`} />
          <Stat label="Audits lancés" value={auditsPeriode} sub={`${canceled.count ?? 0} résiliation(s) ce mois-ci`} />
        </div>

        <section className="card mt-6 p-5">
          <h2 className="font-semibold">Visiteurs par jour</h2>
          {days.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Pas encore de visite sur la période.</p>
          ) : (
            <div className="mt-4 flex h-32 items-end gap-1">
              {days.map((d) => (
                <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end">
                  <div className="rounded-t bg-accent" style={{ height: `${Math.max(3, (Number(d.sessions) / maxDay) * 100)}%` }} />
                  <span className="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[11px] text-white group-hover:block">
                    {new Date(d.day).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })} : {d.sessions}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card mt-6 p-5">
          <h2 className="font-semibold">Où ça bloque</h2>
          <p className="mt-1 text-sm text-muted">Des visiteurs de la période jusqu&apos;à l&apos;abonnement. En rouge : l&apos;étape où tu perds le plus de monde.</p>
          <ol className="mt-4 space-y-2">
            {tunnel.map((t, i) => {
              const prev = i ? tunnel[i - 1].n : t.n;
              const lost = i ? prev - t.n : 0;
              return (
                <li key={t.label} className="text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className={i === pire ? "font-semibold text-red-600" : "text-ink"}>{t.label}</span>
                    <span className="shrink-0 tabular-nums text-muted">
                      <span className="font-medium text-ink">{t.n}</span>
                      {i > 0 && (
                        <>
                          {" "}· {pct(t.n, prev)} de l&apos;étape d&apos;avant
                          {lost > 0 && <span className={i === pire ? " text-red-600" : ""}> · −{lost}</span>}
                        </>
                      )}
                    </span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-block">
                    <div
                      className={`h-2 rounded-full ${i === pire ? "bg-red-500" : "bg-accent"}`}
                      style={{ width: `${tunnel[0].n ? Math.max(t.n ? 1.5 : 0, (t.n / tunnel[0].n) * 100) : 0}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <Repartition title="D'où viennent les visiteurs" rows={sources} total={visiteurs} />
          <Repartition title="Pages vues" rows={pages} total={visiteurs} />
          <Repartition title="Appareil" rows={devices} total={visiteurs} />
        </div>

        <section className="card mt-6 overflow-hidden">
          <div className="border-b border-line px-5 py-3">
            <h2 className="font-semibold">Dernières visites</h2>
            <p className="text-xs text-muted">
              Une ligne par visite, la plus récente en haut. Tes propres visites ne sont plus comptées depuis que tu as ouvert l&apos;admin
              sur cet appareil.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-block/60 text-xs text-muted">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Arrivée</th>
                  <th className="px-3 py-2.5 font-medium">Durée</th>
                  <th className="px-3 py-2.5 font-medium">Vient de</th>
                  <th className="px-3 py-2.5 font-medium">Appareil</th>
                  <th className="px-5 py-2.5 font-medium">Pages vues, dans l&apos;ordre</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {dernieres.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-6 text-center text-muted">
                      Pas encore de visite sur la période.
                    </td>
                  </tr>
                )}
                {dernieres.map((v) => (
                  <tr key={v.debut + v.pages.join()} className="align-top">
                    <td className="whitespace-nowrap px-5 py-2.5">{quand(v.debut)}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-muted">{duree(v.debut, v.fin)}</td>
                    <td className="px-3 py-2.5 text-muted">
                      {v.source}
                      {v.ref && v.ref !== v.source && <span className="block text-xs">{v.ref}</span>}
                    </td>
                    <td className="px-3 py-2.5 text-muted">{v.device}</td>
                    <td className="px-5 py-2.5">{v.pages.join(" → ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card mt-6 overflow-hidden">
          <div className="border-b border-line px-5 py-3">
            <h2 className="font-semibold">Inscrits</h2>
            <p className="text-xs text-muted">Tous les comptes, du plus récent au plus ancien, avec l&apos;étape où chacun s&apos;est arrêté.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-block/60 text-xs text-muted">
                <tr>
                  <th className="px-5 py-2.5 font-medium">E-mail</th>
                  <th className="px-3 py-2.5 font-medium">Inscrit le</th>
                  <th className="px-3 py-2.5 font-medium">Vient de</th>
                  <th className="px-3 py-2.5 font-medium">Site · outil</th>
                  <th className="px-3 py-2.5 font-medium">Audits</th>
                  <th className="px-3 py-2.5 font-medium">Offre</th>
                  <th className="px-5 py-2.5 font-medium">Où ça bloque</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {comptes.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-6 text-center text-muted">
                      Pas encore d&apos;inscrit.
                    </td>
                  </tr>
                )}
                {comptes.map((c) => {
                  const e = etapeLabel(c.etape);
                  return (
                    <tr key={c.user_id} className="align-top">
                      <td className="px-5 py-3">
                        <a href={`mailto:${c.email}`} className="font-medium text-ink hover:underline">
                          {c.email}
                        </a>
                        {c.first_name && <span className="block text-xs text-muted">{c.first_name}</span>}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-muted">
                        {quand(c.created_at)}
                        {c.last_seen_at && <span className="block text-xs">vu {quand(c.last_seen_at)}</span>}
                      </td>
                      <td className="px-3 py-3 text-muted">{c.source ?? "—"}</td>
                      <td className="max-w-[220px] px-3 py-3">
                        <span className="block truncate">{c.site_url?.replace(/^https?:\/\//, "") ?? "—"}</span>
                        <span className="block text-xs text-muted">{c.tool ? toolLabel(c.tool) : ""}</span>
                      </td>
                      <td className="px-3 py-3 tabular-nums">
                        {c.nbAudits}
                        {c.dernier?.status === "termine" && <span className="block text-xs text-muted">{c.dernier.score}/100</span>}
                      </td>
                      <td className="px-3 py-3">
                        {c.sub ? (
                          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">{tierOfPlan(c.sub.plan)}</span>
                        ) : c.offert ? (
                          <span className="rounded-full bg-block px-2.5 py-0.5 text-xs">max offert</span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        {c.etape === "abonne" ? (
                          <span className="text-green-700">Abonné ✓</span>
                        ) : (
                          <>
                            <span className="font-medium text-red-600">{e.bloque}</span>
                            <span className="block text-xs text-muted">Dernière étape : {e.label.toLowerCase()}</span>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
