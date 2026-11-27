-- גיבורי כנען - Supabase schema (already applied to project ccnyldvhnfmeopydhikq)
-- Games: one row per game, full game state in `state` (jsonb). Anyone with the anon/publishable key can read/write (casual game).
create table if not exists public.canaan_games (
  code text primary key check (code ~ '^[A-Z0-9]{5}$'),
  state jsonb not null check (pg_column_size(state) < 200000),
  status text not null default 'waiting' check (status in ('waiting','playing','over')),
  s0 text not null default '' check (length(s0) <= 64),
  s1 text not null default '' check (length(s1) <= 64),
  s2 text not null default '' check (length(s2) <= 64),
  s3 text not null default '' check (length(s3) <= 64),
  rev integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.canaan_games enable row level security;
create policy "canaan read"   on public.canaan_games for select to anon, authenticated using (true);
create policy "canaan create" on public.canaan_games for insert to anon, authenticated with check (true);
create policy "canaan update" on public.canaan_games for update to anon, authenticated using (true) with check (true);
grant select, insert, update on public.canaan_games to anon, authenticated;
create index if not exists canaan_games_status_idx on public.canaan_games (status, updated_at desc);
alter publication supabase_realtime add table public.canaan_games;

-- Players: nickname + PIN (bcrypt). Not readable directly; only through canaan_login().
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.canaan_players (
  name text primary key check (char_length(name) between 2 and 20),
  pin_hash text not null,
  created_at timestamptz not null default now()
);
alter table public.canaan_players enable row level security;

create or replace function public.canaan_login(p_name text, p_pin text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n text := lower(btrim(p_name)); h text;
begin
  if char_length(n) < 2 or char_length(n) > 20 then return 'bad_name'; end if;
  if p_pin !~ '^[0-9]{4,8}$' then return 'bad_pin'; end if;
  select pin_hash into h from canaan_players where name = n;
  if h is null then insert into canaan_players(name, pin_hash) values (n, crypt(p_pin, gen_salt('bf'))); return 'created'; end if;
  if h = crypt(p_pin, h) then return 'ok'; end if;
  perform pg_sleep(0.5); return 'wrong';
end $$;
revoke all on function public.canaan_login(text, text) from public;
grant execute on function public.canaan_login(text, text) to anon, authenticated;

-- Existing databases (the CREATE above does not alter a table that already exists):
alter table public.canaan_games add column if not exists s2 text not null default '' check (length(s2) <= 64);
alter table public.canaan_games add column if not exists s3 text not null default '' check (length(s3) <= 64);
