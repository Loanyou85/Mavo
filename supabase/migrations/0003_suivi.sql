-- ---------------------------------------------------------------------------
-- Suivi des visites et du parcours, pour la page admin.
--
-- page_views : 100 % anonyme. Pas d'e-mail, pas d'IP, pas d'identifiant de compte.
-- session_id = identifiant aléatoire de l'onglet (sessionStorage), sans cookie
-- et sans lien avec une personne.
-- ---------------------------------------------------------------------------
create table if not exists public.page_views (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  session_id    text not null check (char_length(session_id) between 8 and 64),
  path          text not null check (char_length(path) between 1 and 200),
  source        text not null default 'direct' check (char_length(source) between 1 and 60),
  referrer_host text check (char_length(referrer_host) <= 255),
  utm_campaign  text check (char_length(utm_campaign) <= 100),
  device        text not null default 'ordi' check (device in ('mobile', 'ordi'))
);
create index if not exists page_views_created_idx on public.page_views (created_at desc);
create index if not exists page_views_session_idx on public.page_views (session_id, created_at);
alter table public.page_views enable row level security;

-- Parcours de chaque compte : d'où il vient, et jusqu'où il est allé.
alter table public.profiles add column if not exists source text check (char_length(source) <= 60);
alter table public.profiles add column if not exists checkout_started_at timestamptz;
alter table public.profiles add column if not exists last_seen_at timestamptz;

-- Statistiques agrégées des visites (serveur uniquement).
create or replace function public.visit_stats(p_since timestamptz)
returns table (day date, sessions bigint, views bigint)
language sql stable security definer set search_path = public as $$
  select (created_at at time zone 'Europe/Paris')::date as day,
         count(distinct session_id) as sessions,
         count(*) as views
  from public.page_views
  where created_at >= p_since
  group by 1
  order by 1;
$$;

create or replace function public.visit_breakdown(p_since timestamptz)
returns table (kind text, label text, sessions bigint)
language sql stable security definer set search_path = public as $$
  select 'source', source, count(distinct session_id) from public.page_views where created_at >= p_since group by source
  union all
  select 'page', path, count(distinct session_id) from public.page_views where created_at >= p_since group by path
  union all
  select 'device', device, count(distinct session_id) from public.page_views where created_at >= p_since group by device;
$$;

revoke all on function public.visit_stats(timestamptz) from public, anon, authenticated;
revoke all on function public.visit_breakdown(timestamptz) from public, anon, authenticated;
grant execute on function public.visit_stats(timestamptz) to service_role;
grant execute on function public.visit_breakdown(timestamptz) to service_role;
