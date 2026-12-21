import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/supabase/admin";
import { siteUrl, type Plan } from "@/lib/env";
import { priceIdFor } from "@/lib/stripe-setup";
import { getUser } from "@/lib/auth";
import { auditAccess } from "@/lib/audit-access";

const PLANS: Plan[] = ["audit_express", "diagnostic", "suivi_mensuel", "suivi_annuel"];
const SOURCES = new Set(["tiktok", "instagram", "linkedin", "direct", "autre"]);

/**
 * Crée une session Stripe Checkout et renvoie son URL.
 * Rien n'est enregistré comme « payé » ici : seul le webhook Stripe le fait.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    plan?: string;
    audit_id?: string;
    k?: string;
    session_id?: string;
    source?: string;
    from?: string;
  };

  const plan = body.plan as Plan;
  if (!PLANS.includes(plan)) return NextResponse.json({ error: "Offre inconnue." }, { status: 400 });

  let priceId: string | null = null;
  try {
    priceId = await priceIdFor(plan);
  } catch (e) {
    console.error("Prix Stripe", (e as Error).message);
  }
  if (!priceId) return NextResponse.json({ error: "Le paiement n'est pas encore configuré." }, { status: 503 });

  const user = await getUser();
  let email = user?.email ?? null;
  let auditId: string | null = null;
  let auditToken: string | null = null;

  if (body.audit_id && /^[0-9a-f-]{36}$/i.test(body.audit_id)) {
    const { data: audit } = await db()
      .from("audits")
      .select("id, access_token, email, is_public")
      .eq("id", body.audit_id)
      .maybeSingle();
    if (audit && (await auditAccess(audit, body.k ?? null)) === "proprietaire") {
      auditId = audit.id;
      auditToken = audit.access_token;
      email = email ?? audit.email.toLowerCase();
    }
  }

  // Réutilise le client Stripe existant pour cet e-mail (factures et portail regroupés).
  let customerId: string | null = null;
  if (email) {
    const { data: c } = await db().from("customers").select("stripe_customer_id").eq("email", email).maybeSingle();
    customerId = c?.stripe_customer_id ?? null;
  }

  // Métadonnées anonymes uniquement (identifiant d'onglet aléatoire + source de trafic).
  const metadata: Record<string, string> = { plan };
  if (auditId) metadata.audit_id = auditId;
  if (body.session_id && /^[a-z0-9]{8,64}$/i.test(body.session_id)) metadata.anon_session = body.session_id;
  if (body.source && SOURCES.has(body.source)) metadata.source = body.source;

  const isSub = plan === "suivi_mensuel" || plan === "suivi_annuel";
  const isExpress = plan === "audit_express";
  // L'audit express se paie toujours depuis la page de son résultat.
  if (isExpress && (!auditId || !auditToken)) {
    return NextResponse.json({ error: "Audit introuvable : relance l'audit depuis la page d'accueil." }, { status: 400 });
  }
  const backPath =
    body.from && body.from.startsWith("/") && !body.from.startsWith("//") ? body.from : auditId ? `/audit/resultat/${auditId}` : "/tarifs";

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: isSub ? "subscription" : "payment",
    line_items: [{ price: priceId, quantity: 1 }],
    locale: "fr",
    // Moyens de paiement gérés depuis le tableau de bord Stripe (carte, Apple Pay, Google Pay).
    // Audit express : retour direct sur le résultat, débloqué (vérifié auprès de Stripe sur la page).
    success_url: isExpress
      ? `${siteUrl}/audit/resultat/${auditId}?k=${auditToken}&paiement={CHECKOUT_SESSION_ID}`
      : `${siteUrl}/merci?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}${backPath}`,
    metadata,
    client_reference_id: auditId ?? undefined,
    allow_promotion_codes: true,
    // Le compte Stripe peut porter un autre nom : la page de paiement affiche « Maavo ».
    branding_settings: {
      display_name: "Maavo",
      button_color: "#1F75CB",
      border_style: "rounded",
      font_family: "inter",
    },
    billing_address_collection: "auto",
    tax_id_collection: { enabled: true },
    custom_text: {
      submit: {
        message: isExpress
          ? `En payant, tu acceptes les CGV (${siteUrl}/legal/cgv) et tu demandes l'accès immédiat à ton audit : une fois affiché, tu renonces à ton droit de rétractation (art. L221-28 du Code de la consommation). TVA non applicable, art. 293 B du CGI.`
          : isSub
          ? `En payant, tu acceptes les CGV (${siteUrl}/legal/cgv) et tu demandes que le suivi commence tout de suite. TVA non applicable, art. 293 B du CGI.`
          : `En payant, tu acceptes les CGV (${siteUrl}/legal/cgv) et tu demandes la livraison immédiate du diagnostic : une fois livré, tu renonces à ton droit de rétractation (art. L221-28 du Code de la consommation). TVA non applicable, art. 293 B du CGI.`,
      },
    },
  };

  if (customerId) {
    params.customer = customerId;
    params.customer_update = { name: "auto", address: "auto" };
  } else if (email) {
    params.customer_email = email;
  }

  if (isSub) {
    params.subscription_data = { metadata };
  } else {
    if (!customerId) params.customer_creation = "always";
    params.invoice_creation = {
      enabled: true,
      invoice_data: { metadata, footer: "Loan You EI · SIRET 134 151 075 00014 · TVA non applicable, art. 293 B du CGI" },
    };
    // Libellé sur le relevé bancaire : « <préfixe du compte>* MAAVO »
    params.payment_intent_data = { metadata, statement_descriptor_suffix: "MAAVO" };
  }

  try {
    const session = await stripe().checkout.sessions.create(params);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("Stripe Checkout", (e as Error).message);
    return NextResponse.json({ error: "Le paiement est momentanément indisponible." }, { status: 502 });
  }
}
