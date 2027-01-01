import { NextResponse } from "next/server";
import { db } from "@/lib/supabase/admin";
import { getUser } from "@/lib/auth";
import { siteUrl } from "@/lib/env";
import { supabaseAuth } from "@/lib/supabase/server";

/**
 * Suppression du compte et des données.
 * Les paiements sont conservés (obligation comptable), sans lien avec les rapports.
 */
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${siteUrl}/connexion`, 303);

  const form = await req.formData();
  if (String(form.get("confirmation") ?? "").trim().toUpperCase() !== "SUPPRIMER") {
    return NextResponse.redirect(`${siteUrl}/app/parametres?erreur=confirmation`, 303);
  }

  const { data: subs } = await db()
    .from("subscriptions")
    .select("status, cancel_at_period_end")
    .eq("email", user.email)
    .in("status", ["active", "trialing", "past_due"]);
  if ((subs ?? []).some((s) => !s.cancel_at_period_end)) {
    return NextResponse.redirect(`${siteUrl}/app/parametres?erreur=abonnement-actif`, 303);
  }

  // Audits, corrections, entonnoir, profil et jetons partent avec le compte (on delete cascade).
  await db().from("fixes").delete().eq("email", user.email);
  await db().from("audits").delete().eq("email", user.email);
  await db().from("funnel_entries").delete().eq("user_id", user.id);
  await db().auth.admin.deleteUser(user.id);

  const supabase = await supabaseAuth();
  await supabase.auth.signOut().catch(() => {});
  return NextResponse.redirect(`${siteUrl}/?compte=supprime`, 303);
}
