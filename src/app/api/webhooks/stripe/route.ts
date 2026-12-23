import { after, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/supabase/admin";
import type { Plan } from "@/lib/env";
import { planFromPrice, webhookSecrets } from "@/lib/stripe-setup";
import { autoAnalysisEnabled, runAutoDiagnostic } from "@/lib/analysis/run";

// Le diagnostic complet est généré juste après la réponse à Stripe (after) : il lui faut du temps.
export const maxDuration = 300;

/**
 * Webhook Stripe : la SEULE source de vérité pour les paiements et abonnements.
 * Événements à activer dans Stripe (Développeurs > Webhooks) :
 *   checkout.session.completed, invoice.paid, customer.subscription.created,
 *   customer.subscription.updated, customer.subscription.deleted, charge.refunded
 */
export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  const payload = await req.text();
  if (!signature) return new NextResponse("Signature manquante", { status: 400 });

  // Secret enregistré en base au déploiement (ou STRIPE_WEBHOOK_SECRET si défini à la main).
  const secrets = await webhookSecrets();
  if (!secrets.length) {
    console.error("Webhook Stripe : aucun secret configuré");
    return new NextResponse("Webhook non configuré", { status: 503 });
  }
  let event: Stripe.Event | null = null;
  for (const secret of secrets) {
    try {
      event = stripe().webhooks.constructEvent(payload, signature, secret);
      break;
    } catch {}
  }
  if (!event) {
    console.warn("Webhook Stripe : signature invalide");
    return new NextResponse("Signature invalide", { status: 400 });
  }

  // Idempotence : Stripe peut renvoyer le même événement plusieurs fois.
  const { error: dupError } = await db().from("stripe_events").insert({ id: event.id, type: event.type });
  if (dupError) {
    if (dupError.code === "23505") return NextResponse.json({ received: true, duplicate: true });
    console.error("stripe_events", dupError.message);
    return new NextResponse("Erreur base de données", { status: 500 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
        await onCheckoutCompleted(event.data.object);
        break;
      case "invoice.paid":
        await onInvoicePaid(event.data.object);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await upsertSubscription(event.data.object);
        break;
      case "charge.refunded":
        await onChargeRefunded(event.data.object);
        break;
    }
  } catch (e) {
    // On libère l'événement pour que Stripe le renvoie.
    await db().from("stripe_events").delete().eq("id", event.id);
    console.error(`Webhook ${event.type}`, (e as Error).message);
    return new NextResponse("Erreur de traitement", { status: 500 });
  }

  return NextResponse.json({ received: true });
}

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : (v?.id ?? null));

async function saveCustomer(email: string | null | undefined, customerId: string | null) {
  if (!email || !customerId) return;
  await db()
    .from("customers")
    .upsert({ email: email.toLowerCase(), stripe_customer_id: customerId }, { onConflict: "email" });
}

/** Compteur anonyme côté serveur (identifiant d'onglet transmis dans les métadonnées). */
async function logEvent(name: "paiement_reussi" | "passage_suivi", meta: Stripe.Metadata | null | undefined) {
  const sessionId = meta?.anon_session;
  if (!sessionId) return;
  await db()
    .from("events")
    .insert({ name, session_id: sessionId, source: meta?.source ?? "direct" });
}

async function onCheckoutCompleted(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") return;

  const email = (session.customer_details?.email ?? session.customer_email ?? null)?.toLowerCase() ?? null;
  const customerId = idOf(session.customer);
  await saveCustomer(email, customerId);

  const auditId = session.metadata?.audit_id ?? null;
  const isExpress = session.metadata?.plan === "audit_express";

  if (session.mode === "payment") {
    await db()
      .from("payments")
      .upsert(
        {
          email,
          stripe_customer_id: customerId,
          stripe_checkout_id: session.id,
          stripe_payment_intent: idOf(session.payment_intent),
          product: isExpress ? "audit_express" : "diagnostic",
          amount: session.amount_total ?? 0,
          currency: session.currency ?? "eur",
          status: "paye",
          audit_id: auditId,
        },
        { onConflict: "stripe_checkout_id" },
      );
  }

  if (session.mode === "subscription") {
    const subId = idOf(session.subscription);
    if (subId) await upsertSubscription(await stripe().subscriptions.retrieve(subId));
    await logEvent("passage_suivi", session.metadata);
  }

  // Audit express (2,99 €) : débloque le verdict et le mini-prompt, rien d'autre.
  if (isExpress) {
    if (auditId) await db().from("audits").update({ express_paid: true }).eq("id", auditId);
    await logEvent("paiement_reussi", session.metadata);
    return;
  }

  // Le diagnostic (payé seul ou inclus dans le suivi) passe en attente de livraison.
  if (auditId) {
    await db()
      .from("audits")
      .update({ paid: true, diagnostic_status: "en_attente" })
      .eq("id", auditId)
      .eq("diagnostic_status", "aucun");
    await db().from("audits").update({ paid: true, express_paid: true }).eq("id", auditId);
    // Livraison instantanée : le diagnostic est écrit par l'IA et s'affiche sur la page du client.
    if (autoAnalysisEnabled()) after(() => runAutoDiagnostic(auditId));
  }

  await logEvent("paiement_reussi", session.metadata);
}

async function onInvoicePaid(invoice: Stripe.Invoice) {
  const subDetails = invoice.parent?.subscription_details;
  if (!subDetails) return; // Les factures du paiement unique sont déjà couvertes par checkout.session.completed.

  let plan = (subDetails.metadata?.plan as Plan | undefined) ?? null;
  if (!plan || plan === "diagnostic") {
    const line = invoice.lines?.data?.[0];
    plan = (await planFromPrice(line?.pricing?.price_details?.price as string | undefined)) ?? "suivi_mensuel";
  }

  let paymentIntent: string | null = null;
  try {
    const full = await stripe().invoices.retrieve(invoice.id!, { expand: ["payments"] });
    const p = full.payments?.data?.find((x) => x.status === "paid") ?? full.payments?.data?.[0];
    paymentIntent = idOf(p?.payment?.payment_intent as string | Stripe.PaymentIntent | undefined);
  } catch {}

  await saveCustomer(invoice.customer_email, idOf(invoice.customer as string | Stripe.Customer));
  await db()
    .from("payments")
    .upsert(
      {
        email: invoice.customer_email?.toLowerCase() ?? null,
        stripe_customer_id: idOf(invoice.customer as string | Stripe.Customer),
        stripe_invoice_id: invoice.id,
        stripe_payment_intent: paymentIntent,
        product: plan,
        amount: invoice.amount_paid,
        currency: invoice.currency,
        status: "paye",
      },
      { onConflict: "stripe_invoice_id" },
    );
}

async function upsertSubscription(sub: Stripe.Subscription) {
  const item = sub.items.data[0];
  const price = item?.price;
  const plan = (sub.metadata?.plan as Plan | undefined) ?? (await planFromPrice(price)) ?? "suivi_mensuel";
  const interval = price?.recurring?.interval === "year" ? "year" : "month";
  const customerId = idOf(sub.customer as string | Stripe.Customer)!;

  const { data: existing } = await db().from("customers").select("email").eq("stripe_customer_id", customerId).maybeSingle();
  let email = existing?.email ?? null;
  if (!email) {
    const customer = await stripe().customers.retrieve(customerId);
    if (!customer.deleted) email = customer.email?.toLowerCase() ?? null;
    await saveCustomer(email, customerId);
  }

  await db()
    .from("subscriptions")
    .upsert(
      {
        stripe_subscription_id: sub.id,
        stripe_customer_id: customerId,
        email,
        status: sub.status,
        plan: plan === "diagnostic" ? "suivi_mensuel" : plan,
        amount: price?.unit_amount ?? 0,
        interval,
        current_period_end: item?.current_period_end ? new Date(item.current_period_end * 1000).toISOString() : null,
        cancel_at_period_end: sub.cancel_at_period_end || Boolean(sub.cancel_at),
        canceled_at: sub.canceled_at ? new Date(sub.canceled_at * 1000).toISOString() : null,
        created_at: new Date(sub.created * 1000).toISOString(),
      },
      { onConflict: "stripe_subscription_id" },
    );
}

async function onChargeRefunded(charge: Stripe.Charge) {
  if (!charge.refunded) return; // remboursement partiel : on ne change rien
  const pi = idOf(charge.payment_intent);
  if (!pi) return;
  await db().from("payments").update({ status: "rembourse" }).eq("stripe_payment_intent", pi);
}
