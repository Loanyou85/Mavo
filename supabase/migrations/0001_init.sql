-- ============================================================================
-- MAAVO — schéma initial
-- À exécuter dans Supabase : SQL Editor > New query > coller > Run.
--
-- Principe de sécurité : RLS activée sur TOUTES les tables, sans aucune
-- politique pour les rôles anon / authenticated. Seul le serveur (clé
-- service_role, jamais exposée au navigateur) lit et écrit. Les pages
-- vérifient elles-mêmes qui a le droit de voir quoi.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- audits : audit gratuit + diagnostic complet (rempli à la main en phase 1)
-- ---------------------------------------------------------------------------
create table if not exists public.audits (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  -- Réponses du formulaire
  url               text not null,
  -- Outil choisi au moment du prompt (plus demandé dans l'audit) : peut rester vide.
  tool              text check (tool in ('lovable','claude_code','cursor','replit','codex','bolt','v0','webflow','shopify','wix','autre')),
  target            text not null,           -- cible en une phrase
  offer_price       text not null,           -- prix de l'offre, tel que saisi
  visits            integer check (visits >= 0),
  signups           integer check (signups >= 0),
  checkouts         integer check (checkouts >= 0),
  sales             integer check (sales >= 0),
  ad_budget         numeric(12,2) check (ad_budget >= 0),
  email             text not null,
  marketing_opt_in  boolean not null default false,

  -- Accès au rapport (privé par défaut)
  access_token      text not null default encode(gen_random_bytes(24), 'hex'),
  is_public         boolean not null default false,

  -- Résultat de l'audit express
  status            text not null default 'en_attente' check (status in ('en_attente','termine')),
  score             smallint check (score between 0 and 100),
  score_message     smallint check (score_message between 0 and 100),
  score_confiance   smallint check (score_confiance between 0 and 100),
  score_action      smallint check (score_action between 0 and 100),
  score_mobile      smallint check (score_mobile between 0 and 100),
  problems          jsonb not null default '[]'::jsonb,  -- [{ "titre": "...", "explication": "..." }] x3
  mini_prompt       text,
  completed_at      timestamptz,
  result_emailed_at timestamptz,

  -- Diagnostic complet (79 €)
  paid              boolean not null default false,
  diagnostic_status text not null default 'aucun' check (diagnostic_status in ('aucun','en_attente','livre')),
  leakiest_step     text,                     -- étape qui fuit le plus
  funnel_analysis   text,                     -- analyse de l'entonnoir
  action_plan       jsonb not null default '[]'::jsonb,  -- [{ "titre": "...", "pourquoi": "...", "prompt": "..." }] x3
  full_prompt       text,                     -- prompt complet ou liste de modifs à la main
  diagnostic_delivered_at timestamptz,

  -- Analyse automatique : données brutes de l'IA (contrôle) et dernière erreur éventuelle
  ai_raw            jsonb,
  analysis_error    text
);

-- Outil facultatif et liste des outils : remise à jour si la table existait déjà (script rejouable).
alter table public.audits alter column tool drop not null;
alter table public.audits add column if not exists analysis_error text;
-- Début de la dernière analyse (création ou relance) : sert à afficher la progression.
alter table public.audits add column if not exists analysis_started_at timestamptz;

-- Audit express payant (2,99 €) : verdict et mini-prompt débloqués après paiement.
-- À l'ajout de la colonne, les audits déjà faits (gratuits à l'époque) restent visibles.
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'audits' and column_name = 'express_paid'
  ) then
    alter table public.audits add column express_paid boolean not null default false;
    update public.audits set express_paid = true;
  end if;
end $$;
alter table public.audits drop constraint if exists audits_tool_check;
alter table public.audits add constraint audits_tool_check
  check (tool in ('lovable','claude_code','cursor','replit','codex','bolt','v0','webflow','shopify','wix','autre'));

create index if not exists audits_email_idx on public.audits (lower(email));
create index if not exists audits_created_idx on public.audits (created_at desc);

-- ---------------------------------------------------------------------------
-- customers : lien e-mail <-> client Stripe
-- ---------------------------------------------------------------------------
create table if not exists public.customers (
  email              text primary key,       -- toujours en minuscules
  stripe_customer_id text unique not null,
  created_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- payments : écrits UNIQUEMENT par le webhook Stripe
-- ---------------------------------------------------------------------------
create table if not exists public.payments (
  id                    uuid primary key default gen_random_uuid(),
  created_at            timestamptz not null default now(),
  email                 text,
  stripe_customer_id    text,
  stripe_checkout_id    text unique,
  stripe_invoice_id     text unique,
  stripe_payment_intent text,
  product               text not null check (product in ('audit_express','diagnostic','suivi_mensuel','suivi_annuel','starter_mensuel','starter_annuel','pro_mensuel','pro_annuel','max_mensuel','max_annuel')),
  amount                integer not null,          -- en centimes
  currency              text not null default 'eur',
  status                text not null default 'paye' check (status in ('paye','rembourse')),
  audit_id              uuid references public.audits(id) on delete set null
);
alter table public.payments drop constraint if exists payments_product_check;
alter table public.payments add constraint payments_product_check
  check (product in ('audit_express','diagnostic','suivi_mensuel','suivi_annuel','starter_mensuel','starter_annuel','pro_mensuel','pro_annuel','max_mensuel','max_annuel'));
create index if not exists payments_created_idx on public.payments (created_at desc);
create index if not exists payments_email_idx on public.payments (lower(email));

-- ---------------------------------------------------------------------------
-- subscriptions : écrites UNIQUEMENT par le webhook Stripe
-- ---------------------------------------------------------------------------
create table if not exists public.subscriptions (
  stripe_subscription_id text primary key,
  stripe_customer_id     text not null,
  email                  text,
  status                 text not null,          -- statut Stripe : active, trialing, past_due, canceled...
  plan                   text not null check (plan in ('suivi_mensuel','suivi_annuel','starter_mensuel','starter_annuel','pro_mensuel','pro_annuel','max_mensuel','max_annuel')),
  amount                 integer not null,       -- en centimes, par période
  interval               text not null check (interval in ('month','year')),
  current_period_end     timestamptz,
  cancel_at_period_end   boolean not null default false,
  canceled_at            timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index if not exists subscriptions_email_idx on public.subscriptions (lower(email));

-- ---------------------------------------------------------------------------
-- stripe_events : idempotence du webhook (un événement n'est traité qu'une fois)
-- ---------------------------------------------------------------------------
create table if not exists public.stripe_events (
  id          text primary key,
  type        text not null,
  received_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- funnel_entries : saisie hebdomadaire de l'entonnoir par le client
-- ---------------------------------------------------------------------------
create table if not exists public.funnel_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  week_start  date not null,                 -- lundi de la semaine
  visits      integer check (visits >= 0),
  signups     integer check (signups >= 0),
  checkouts   integer check (checkouts >= 0),
  sales       integer check (sales >= 0),
  ad_budget   numeric(12,2) check (ad_budget >= 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, week_start)
);

-- ---------------------------------------------------------------------------
-- fixes : corrections envoyées au client (plan d'action, correction de la semaine)
-- ---------------------------------------------------------------------------
create table if not exists public.fixes (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  email       text not null,                 -- client destinataire (minuscules)
  audit_id    uuid references public.audits(id) on delete set null,
  week_of     date not null default current_date,
  title       text not null,
  why         text,
  prompt      text not null,
  done        boolean not null default false,
  done_at     timestamptz
);
create index if not exists fixes_email_idx on public.fixes (lower(email));

-- ---------------------------------------------------------------------------
-- events : tunnel de Maavo, 100 % anonyme.
-- JAMAIS d'e-mail, de nom, d'IP ou d'identifiant de compte ici.
-- session_id = identifiant aléatoire de l'onglet (sessionStorage), sans lien
-- avec une personne.
-- ---------------------------------------------------------------------------
create table if not exists public.events (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  name         text not null check (name in (
                 'visite_accueil','audit_commence','audit_etape_validee','resultat_affiche',
                 'clic_offre_79','paiement_lance','paiement_reussi','passage_suivi')),
  step         smallint check (step between 1 and 5),
  session_id   text not null check (char_length(session_id) between 8 and 64),
  source       text not null default 'direct' check (source in ('tiktok','instagram','linkedin','direct','autre')),
  utm_source   text check (char_length(utm_source) <= 100),
  utm_medium   text check (char_length(utm_medium) <= 100),
  utm_campaign text check (char_length(utm_campaign) <= 100),
  referrer_host text check (char_length(referrer_host) <= 255)
);
create index if not exists events_created_idx on public.events (created_at desc);
create index if not exists events_name_idx on public.events (name, created_at desc);

-- ---------------------------------------------------------------------------
-- Statistiques du tunnel : sessions uniques par étape et par source
-- ---------------------------------------------------------------------------
create or replace function public.funnel_stats(p_since timestamptz)
returns table (name text, step smallint, source text, sessions bigint)
language sql
stable
security definer
set search_path = public
as $$
  select e.name, e.step, e.source, count(distinct e.session_id) as sessions
  from public.events e
  where e.created_at >= p_since
  group by e.name, e.step, e.source;
$$;
revoke all on function public.funnel_stats(timestamptz) from public, anon, authenticated;
grant execute on function public.funnel_stats(timestamptz) to service_role;

-- ---------------------------------------------------------------------------
-- updated_at automatique
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists audits_touch on public.audits;
create trigger audits_touch before update on public.audits
  for each row execute function public.touch_updated_at();
drop trigger if exists subscriptions_touch on public.subscriptions;
create trigger subscriptions_touch before update on public.subscriptions
  for each row execute function public.touch_updated_at();
drop trigger if exists funnel_entries_touch on public.funnel_entries;
create trigger funnel_entries_touch before update on public.funnel_entries
  for each row execute function public.touch_updated_at();

-- Réglages internes (ex. secret du webhook Stripe créé au déploiement). Serveur uniquement.
create table if not exists public.app_settings (
  key        text primary key,
  value      text not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- RLS : activée partout, aucune politique => anon/authenticated n'ont aucun accès.
-- ---------------------------------------------------------------------------
alter table public.audits         enable row level security;
alter table public.customers      enable row level security;
alter table public.payments       enable row level security;
alter table public.subscriptions  enable row level security;
alter table public.stripe_events  enable row level security;
alter table public.funnel_entries enable row level security;
alter table public.fixes          enable row level security;
alter table public.events         enable row level security;
alter table public.app_settings   enable row level security;

-- Purge des événements anonymes de plus de 13 mois (à planifier si pg_cron est activé) :
-- select cron.schedule('purge-events', '0 3 * * *', $$delete from public.events where created_at < now() - interval '13 months'$$);

-- ---------------------------------------------------------------------------
-- auth_requests : demandes de code de connexion (limite anti-abus), écrites par le serveur
-- ---------------------------------------------------------------------------
create table if not exists public.auth_requests (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email      text not null,
  ip         text
);
create index if not exists auth_requests_email_idx on public.auth_requests (email, created_at desc);
create index if not exists auth_requests_ip_idx on public.auth_requests (ip, created_at desc);
alter table public.auth_requests enable row level security;
