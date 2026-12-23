import type { ToolId } from "@/lib/constants";

export type Problem = { titre: string; explication: string };
export type ActionItem = { titre: string; pourquoi: string; prompt: string };

export type Audit = {
  id: string;
  created_at: string;
  url: string;
  /** Outil choisi au moment du prompt ; vide tant que le client ne l'a pas choisi. */
  tool: ToolId | null;
  target: string;
  offer_price: string;
  visits: number | null;
  signups: number | null;
  checkouts: number | null;
  sales: number | null;
  ad_budget: number | null;
  email: string;
  marketing_opt_in: boolean;
  access_token: string;
  is_public: boolean;
  status: "en_attente" | "termine";
  score: number | null;
  score_message: number | null;
  score_confiance: number | null;
  score_action: number | null;
  score_mobile: number | null;
  problems: Problem[];
  mini_prompt: string | null;
  completed_at: string | null;
  result_emailed_at: string | null;
  /** Audit express payé (2,99 €) : verdict et mini-prompt visibles. */
  express_paid: boolean;
  /** Début de la dernière analyse automatique (création ou relance). */
  analysis_started_at?: string | null;
  paid: boolean;
  diagnostic_status: "aucun" | "en_attente" | "livre";
  leakiest_step: string | null;
  funnel_analysis: string | null;
  action_plan: ActionItem[];
  full_prompt: string | null;
  diagnostic_delivered_at: string | null;
  /** Dernière erreur de l'analyse automatique (null si elle a réussi ou n'a pas tourné). */
  analysis_error: string | null;
};

export type Fix = {
  id: string;
  created_at: string;
  email: string;
  audit_id: string | null;
  week_of: string;
  title: string;
  why: string | null;
  prompt: string;
  done: boolean;
  done_at: string | null;
};

export type FunnelEntry = {
  id: string;
  user_id: string;
  week_start: string;
  visits: number | null;
  signups: number | null;
  checkouts: number | null;
  sales: number | null;
  ad_budget: number | null;
};

export type Subscription = {
  stripe_subscription_id: string;
  stripe_customer_id: string;
  email: string | null;
  status: string;
  plan: "suivi_mensuel" | "suivi_annuel";
  amount: number;
  interval: "month" | "year";
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  created_at: string;
  /** Accès offert (pas d'abonnement Stripe derrière). */
  offert?: boolean;
};

export type Payment = {
  id: string;
  created_at: string;
  email: string | null;
  product: "audit_express" | "diagnostic" | "suivi_mensuel" | "suivi_annuel";
  amount: number;
  currency: string;
  status: "paye" | "rembourse";
  audit_id: string | null;
};
