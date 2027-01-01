-- ============================================================================
-- Maavo — connecteur MCP (Claude, Lovable, Cursor, Claude Code)
-- Rejouable : peut être exécuté plusieurs fois sans erreur.
-- Tout est écrit par le serveur (clé service_role) : RLS activée, aucune politique.
-- ============================================================================

-- Offres Starter / Pro / Max (mensuel ou annuel) acceptées par les tables existantes.
alter table public.subscriptions drop constraint if exists subscriptions_plan_check;
alter table public.subscriptions add constraint subscriptions_plan_check
  check (plan in ('suivi_mensuel','suivi_annuel','starter_mensuel','starter_annuel','pro_mensuel','pro_annuel','max_mensuel','max_annuel'));
alter table public.payments drop constraint if exists payments_product_check;
alter table public.payments add constraint payments_product_check
  check (product in ('audit_express','diagnostic','suivi_mensuel','suivi_annuel','starter_mensuel','starter_annuel','pro_mensuel','pro_annuel','max_mensuel','max_annuel'));

-- ---------------------------------------------------------------------------
-- profiles : réponses de l'onboarding et état du connecteur
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  first_name    text,
  site_url      text,                    -- « Quel est ton site ? »
  target        text,                    -- « Qui est ta cible ? »
  tool          text,                    -- outil où il code son site
  onboarded_at  timestamptz,
  connected_at  timestamptz,             -- première connexion d'un outil au connecteur
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists profiles_email_idx on public.profiles (lower(email));

-- ---------------------------------------------------------------------------
-- site_audits : audits lancés depuis le connecteur (ou le tableau de bord)
-- ---------------------------------------------------------------------------
create table if not exists public.site_audits (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  url             text not null,
  host            text not null,
  tool            text,
  competitor      boolean not null default false,
  status          text not null default 'en_cours' check (status in ('en_cours','termine','erreur')),
  score           smallint check (score between 0 and 100),
  score_message   smallint check (score_message between 0 and 100),
  score_confiance smallint check (score_confiance between 0 and 100),
  score_action    smallint check (score_action between 0 and 100),
  score_mobile    smallint check (score_mobile between 0 and 100),
  verdict         text,
  strengths       jsonb not null default '[]'::jsonb,   -- ["...", "..."]
  problems        jsonb not null default '[]'::jsonb,   -- [{ titre, explication, prompt }]
  error           text,
  completed_at    timestamptz,
  ai_raw          jsonb
);
create index if not exists site_audits_user_idx on public.site_audits (user_id, created_at desc);
create index if not exists site_audits_host_idx on public.site_audits (user_id, host, created_at desc);

-- ---------------------------------------------------------------------------
-- site_fixes : corrections à faire, une par problème trouvé
-- ---------------------------------------------------------------------------
create table if not exists public.site_fixes (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  audit_id    uuid references public.site_audits(id) on delete cascade,
  host        text not null,
  position    smallint not null default 1,
  title       text not null,
  why         text,
  prompt      text not null,
  done        boolean not null default false,
  done_at     timestamptz
);
create index if not exists site_fixes_user_idx on public.site_fixes (user_id, host, done, created_at desc);

-- ---------------------------------------------------------------------------
-- site_funnel : chiffres de la semaine, par site
-- ---------------------------------------------------------------------------
create table if not exists public.site_funnel (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  host        text not null,
  week_start  date not null,                 -- lundi de la semaine
  visits      integer check (visits >= 0),
  signups     integer check (signups >= 0),
  checkouts   integer check (checkouts >= 0),
  sales       integer check (sales >= 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, host, week_start)
);

-- ---------------------------------------------------------------------------
-- OAuth 2.1 : clients (enregistrement dynamique), codes, jetons
-- Les codes et jetons ne sont jamais stockés en clair (empreinte SHA-256).
-- ---------------------------------------------------------------------------
create table if not exists public.oauth_clients (
  client_id     text primary key,
  client_name   text,
  redirect_uris text[] not null,
  created_at    timestamptz not null default now()
);

create table if not exists public.oauth_codes (
  code_hash      text primary key,
  client_id      text not null references public.oauth_clients(client_id) on delete cascade,
  user_id        uuid not null references auth.users(id) on delete cascade,
  redirect_uri   text not null,
  code_challenge text not null,
  scope          text,
  expires_at     timestamptz not null,
  used_at        timestamptz,
  created_at     timestamptz not null default now()
);

create table if not exists public.oauth_tokens (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  user_id            uuid not null references auth.users(id) on delete cascade,
  client_id          text references public.oauth_clients(client_id) on delete cascade,
  label              text not null,          -- « Claude », « Clé personnelle »…
  access_hash        text unique not null,
  access_prefix      text,                   -- début de la clé, pour la reconnaître
  access_expires_at  timestamptz,            -- null = clé personnelle sans expiration
  refresh_hash       text unique,
  refresh_expires_at timestamptz,
  last_used_at       timestamptz,
  revoked_at         timestamptz
);
create index if not exists oauth_tokens_user_idx on public.oauth_tokens (user_id, created_at desc);

-- updated_at automatique
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
drop trigger if exists site_funnel_touch on public.site_funnel;
create trigger site_funnel_touch before update on public.site_funnel
  for each row execute function public.touch_updated_at();

alter table public.profiles      enable row level security;
alter table public.site_audits   enable row level security;
alter table public.site_fixes    enable row level security;
alter table public.site_funnel   enable row level security;
alter table public.oauth_clients enable row level security;
alter table public.oauth_codes   enable row level security;
alter table public.oauth_tokens  enable row level security;
