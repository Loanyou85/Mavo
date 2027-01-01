import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/env";
import { priceIdFor } from "@/lib/stripe-setup";
import { getUser } from "@/lib/auth";
import { isPlanKey } from "@/lib/plans";

/**
 * Crée une session Stripe Checkout (abonnement Starter, Pro ou Max, mensuel ou annuel) et renvoie son URL.
 * Il faut être connecté : l'abonnement est rattaché à l'e-mail du compte Maavo.
 * Rien n'est enregistré comme « payé » ici : seul le webhook Stripe le fait.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { plan?: string };
  const plan = body.plan;
  if (!isPlanKey(plan)) return NextResponse.json({ error: "Offre inconnue." }, { status: 400 });

  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Connecte-toi d'abord.", login: `/connexion?next=/app?offre=${plan}` }, { status: 401 });

  let priceId: string | null = null;
  try {
    priceId = await priceIdFor(plan);
  } catch (e) {
    console.error("Prix Stripe", (e as Error).message);
  }
  if (!priceId) return NextResponse.json({ error: "Le paiement n'est pas encore configuré." }, { status: 503 });

  // Réutilise le client Stripe existant pour cet e-mail (factures et portail regroupés).
  const { data: c } = await db().from("customers").select("stripe_customer_id").eq("email", user.email).maybeSingle();
  const customerId = c?.stripe_customer_id ?? null;

  const metadata: Record<string, string> = { plan, account_email: user.email, user_id: user.id };

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    locale: "fr",
    success_url: `${siteUrl}/merci?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/app?offres=1`,
    metadata,
    client_reference_id: user.id,
    allow_promotion_codes: true,
    branding_settings: {
      display_name: "Maavo",
      button_color: "#1F75CB",
      border_style: "rounded",
      font_family: "inter",
    },
    billing_address_collection: "auto",
    tax_id_collection: { enabled: true },
    subscription_data: { metadata },
    custom_text: {
      submit: {
        message: `En payant, tu acceptes les CGV (${siteUrl}/legal/cgv) et tu demandes l'accès immédiat au connecteur. Sans engagement : résiliable à tout moment depuis ton compte. TVA non applicable, art. 293 B du CGI.`,
      },
    },
  };

  if (customerId) {
    params.customer = customerId;
    params.customer_update = { name: "auto", address: "auto" };
  } else {
    params.customer_email = user.email;
  }

  try {
    const session = await stripe().checkout.sessions.create(params);
    await db().from("profiles").update({ checkout_started_at: new Date().toISOString() }).eq("user_id", user.id);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("Stripe Checkout", (e as Error).message);
    return NextResponse.json({ error: "Le paiement est momentanément indisponible." }, { status: 502 });
  }
}
