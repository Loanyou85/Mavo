import { NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { getUser } from "@/lib/auth";
import { getAccount } from "@/lib/account";

/** Export RGPD : toutes les données liées au compte, en JSON. */
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Non connecté." }, { status: 401 });

  const [profile, audits, funnel, fixes, connections, payments, subscriptions] = await Promise.all([
    db().from("profiles").select("email, first_name, site_url, target, tool, onboarded_at, connected_at, created_at").eq("user_id", user.id).maybeSingle(),
    db().from("site_audits").select("created_at, url, host, tool, competitor, status, score, score_message, score_confiance, score_action, score_mobile, verdict, strengths, problems").eq("user_id", user.id),
    db().from("site_funnel").select("host, week_start, visits, signups, checkouts, sales").eq("user_id", user.id),
    db().from("site_fixes").select("created_at, host, position, title, why, prompt, done, done_at").eq("user_id", user.id),
    db().from("oauth_tokens").select("label, created_at, last_used_at, revoked_at").eq("user_id", user.id),
    db().from("payments").select("created_at, product, amount, currency, status").eq("email", user.email),
    db().from("subscriptions").select("status, plan, amount, interval, current_period_end, cancel_at_period_end, created_at").eq("email", user.email),
  ]);

  // Sans forfait, les consignes de correction restent verrouillées (ce ne sont pas des données personnelles).
  const locked = !(await getAccount(user.id, user.email)).info;
  type Problem = { titre: string; explication: string; prompt?: string };
  const auditRows = (audits.data ?? []).map((a) =>
    locked ? { ...a, problems: ((a.problems ?? []) as Problem[]).slice(0, 1).map(({ titre, explication }) => ({ titre, explication })) } : a,
  );
  const fixRows = (fixes.data ?? []).map((f) => (locked ? { ...f, prompt: "(réservé au forfait Maavo)" } : f));

  const data = {
    exporte_le: new Date().toISOString(),
    compte: { email: user.email, profil: profile.data ?? null },
    audits: auditRows,
    entonnoir: funnel.data ?? [],
    corrections: fixRows,
    connexions: connections.data ?? [],
    paiements: payments.data ?? [],
    abonnements: subscriptions.data ?? [],
  };

  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="maavo-mes-donnees.json"`,
      "Cache-Control": "no-store",
    },
  });
}
