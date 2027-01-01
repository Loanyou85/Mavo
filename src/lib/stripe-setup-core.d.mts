import type Stripe from "stripe";

export type PlanKey = "starter_mensuel" | "starter_annuel" | "pro_mensuel" | "pro_annuel" | "max_mensuel" | "max_annuel";
export type LegacyPlanKey = "suivi_mensuel" | "suivi_annuel";

export declare const LOOKUP_KEYS: Record<PlanKey, string>;
export declare const LEGACY_LOOKUP_KEYS: Record<LegacyPlanKey, string>;
export declare const WEBHOOK_EVENTS: Stripe.WebhookEndpointCreateParams.EnabledEvent[];

export declare function ensureStripe(
  stripe: Stripe,
  opts: { siteUrl: string; hasSecret: boolean; recreateWebhook?: boolean; pricesOnly?: boolean },
): Promise<{ done: string[]; webhookSecret?: string; priceIds: Record<PlanKey, string> }>;
