import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/supabase/admin";
import { getUser } from "@/lib/auth";
import { siteUrl } from "@/lib/env";
import { portalConfigurationId } from "@/lib/stripe-setup";

/** Ouvre le portail client Stripe (moyen de paiement, factures, résiliation). */
export async function POST() {
  const user = await getUser();
  if (!user) return NextResponse.redirect(`${siteUrl}/connexion?next=/app/abonnement`, 303);

  const { data: c } = await db().from("customers").select("stripe_customer_id").eq("email", user.email).maybeSingle();
  if (!c) return NextResponse.redirect(`${siteUrl}/app/abonnement?erreur=aucun-paiement`, 303);

  try {
    const session = await stripe().billingPortal.sessions.create({
      customer: c.stripe_customer_id,
      configuration: await portalConfigurationId(),
      return_url: `${siteUrl}/app/abonnement`,
      locale: "fr",
    });
    return NextResponse.redirect(session.url, 303);
  } catch (e) {
    console.error("Portail Stripe", (e as Error).message);
    return NextResponse.redirect(`${siteUrl}/app/abonnement?erreur=portail`, 303);
  }
}
