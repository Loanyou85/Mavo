import type Stripe from "stripe";

export type PlanKey = "audit_express" | "diagnostic" | "suivi_mensuel" | "suivi_annuel";

export declare const LOOKUP_KEYS: Record<PlanKey, string>;
export declare const WEBHOOK_EVENTS: Stripe.WebhookEndpointCreateParams.EnabledEvent[];

export declare function ensureStripe(
  stripe: Stripe,
  opts: { siteUrl: string; hasSecret: boolean; recreateWebhook?: boolean },
): Promise<{ done: string[]; webhookSecret?: string; priceIds: Record<PlanKey, string> }>;
