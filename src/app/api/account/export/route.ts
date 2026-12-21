import { NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { getUser } from "@/lib/auth";

/** Export RGPD : toutes les données liées au compte, en JSON. */
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Non connecté." }, { status: 401 });

  const [audits, funnel, fixes, payments, subscriptions] = await Promise.all([
    db().from("audits").select("*").eq("email", user.email),
    db().from("funnel_entries").select("*").eq("user_id", user.id),
    db().from("fixes").select("*").eq("email", user.email),
    db().from("payments").select("created_at, product, amount, currency, status").eq("email", user.email),
    db().from("subscriptions").select("status, plan, amount, interval, current_period_end, cancel_at_period_end, created_at").eq("email", user.email),
  ]);

  const data = {
    exporte_le: new Date().toISOString(),
    compte: { email: user.email },
    audits: (audits.data ?? []).map(({ access_token: _t, ai_raw: _r, ...rest }) => rest),
    entonnoir: funnel.data ?? [],
    corrections: fixes.data ?? [],
    paiements: payments.data ?? [],
    abonnements: subscriptions.data ?? [],
  };

  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="mavo-mes-donnees.json"`,
      "Cache-Control": "no-store",
    },
  });
}
