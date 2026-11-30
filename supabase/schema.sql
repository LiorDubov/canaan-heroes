-- גיבורי כנען. The anon key cannot read or write these tables.
-- Game changes go through the functions below, which check a login session.
-- Run this whole file in the Supabase SQL editor after pulling the new client.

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
alter table public.canaan_games add column if not exists s2 text not null default '' check (length(s2) <= 64);
alter table public.canaan_games add column if not exists s3 text not null default '' check (length(s3) <= 64);
drop policy if exists "canaan read" on public.canaan_games;
drop policy if exists "canaan create" on public.canaan_games;
drop policy if exists "canaan update" on public.canaan_games;
revoke all on table public.canaan_games from public, anon, authenticated;
create index if not exists canaan_games_status_idx on public.canaan_games (status, updated_at desc);

create extension if not exists pgcrypto with schema extensions;
create table if not exists public.canaan_players (
  name text primary key check (char_length(name) between 2 and 20),
  pin_hash text not null,
  session_hash text,
  created_at timestamptz not null default now()
);
alter table public.canaan_players enable row level security;
alter table public.canaan_players add column if not exists session_hash text;
revoke all on table public.canaan_players from public, anon, authenticated;

-- Session lookup. Not granted to browser roles.
create or replace function public.canaan_uid(p_token text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n text;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{48}$' then return null; end if;
  select name into n from canaan_players
   where session_hash is not null and session_hash = crypt(p_token, session_hash);
  if n is null then return null; end if;
  return 'n:' || n;
end $$;
revoke all on function public.canaan_uid(text) from public, anon, authenticated;

create or replace function public.canaan_login(p_name text, p_pin text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n text := lower(btrim(p_name)); h text; tok text; fresh boolean := false;
begin
  if char_length(n) < 2 or char_length(n) > 20 then return 'bad_name'; end if;
  if p_pin !~ '^[0-9]{4,8}$' then return 'bad_pin'; end if;
  select pin_hash into h from canaan_players where name = n;
  if h is null then
    insert into canaan_players(name, pin_hash) values (n, crypt(p_pin, gen_salt('bf')));
    fresh := true;
  elsif h <> crypt(p_pin, h) then
    perform pg_sleep(0.5);
    return 'wrong';
  end if;
  tok := encode(gen_random_bytes(24), 'hex');
  update canaan_players set session_hash = crypt(tok, gen_salt('bf')) where name = n;
  return (case when fresh then 'created:' else 'ok:' end) || tok;
end $$;
revoke all on function public.canaan_login(text, text) from public;
grant execute on function public.canaan_login(text, text) to anon, authenticated;

create or replace function public.canaan_list_games(p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare uid text := public.canaan_uid(p_token); rows jsonb;
begin
  if uid is null then return jsonb_build_object('err','auth'); end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', code, 'status', status, 's0', s0, 's1', s1, 's2', s2, 's3', s3,
    'n', case when coalesce((state->>'n')::int, 2) = 4 then 4 else 2 end
  ) order by updated_at desc), '[]'::jsonb) into rows
  from (
    select * from canaan_games
    where status in ('waiting','playing') and updated_at > now() - interval '30 days'
    order by updated_at desc
    limit 40
  ) q;
  return rows;
end $$;
revoke all on function public.canaan_list_games(text) from public;
grant execute on function public.canaan_list_games(text) to anon, authenticated;

create or replace function public.canaan_open_game(p_token text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare uid text := public.canaan_uid(p_token); g public.canaan_games%rowtype;
begin
  if uid is null then return jsonb_build_object('err','auth'); end if;
  if p_code !~ '^[A-Z0-9]{5}$' then return jsonb_build_object('err','bad_code'); end if;
  select * into g from canaan_games where code = p_code;
  if not found then return jsonb_build_object('err','missing'); end if;
  if uid not in (g.s0, g.s1, g.s2, g.s3) then return jsonb_build_object('err','forbidden'); end if;
  return jsonb_build_object('state', g.state, 'seat', case uid when g.s0 then 0 when g.s1 then 1 when g.s2 then 2 else 3 end);
end $$;
revoke all on function public.canaan_open_game(text, text) from public;
grant execute on function public.canaan_open_game(text, text) to anon, authenticated;

-- Computer seats in online games. A seat holding 'ai' is played by the client of the first human seat.
-- The host (state.host, or seat 0 for old games) opens the lobby and decides which empty seats are computer.
create or replace function public.canaan_host(g public.canaan_games)
returns text language sql stable as $$
  select coalesce(nullif(g.state->>'host',''), nullif(g.s0,''), nullif(g.s1,''), nullif(g.s2,''), nullif(g.s3,''))
$$;
revoke all on function public.canaan_host(public.canaan_games) from public, anon, authenticated;

drop function if exists public.canaan_create_game(text, text, jsonb, integer);
create or replace function public.canaan_create_game(p_token text, p_code text, p_state jsonb, p_seat integer, p_ai integer[] default '{}')
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  uid text := public.canaan_uid(p_token);
  n int; i int; seat_uid text; filled boolean := true;
  s0 text := ''; s1 text := ''; s2 text := ''; s3 text := '';
begin
  if uid is null then return jsonb_build_object('err','auth'); end if;
  if p_code !~ '^[A-Z0-9]{5}$' then return jsonb_build_object('err','bad_code'); end if;
  if p_state is null or jsonb_typeof(p_state) <> 'object' then return jsonb_build_object('err','bad_state'); end if;
  if coalesce((p_state->>'v')::int, 0) <> 2 then return jsonb_build_object('err','bad_state'); end if;
  n := coalesce((p_state->>'n')::int, 0);
  if n not in (2, 4) or p_seat is null or p_seat < 0 or p_seat >= n then return jsonb_build_object('err','bad_state'); end if;
  if pg_column_size(p_state) >= 200000 then return jsonb_build_object('err','big'); end if;
  for i in 0..n-1 loop
    seat_uid := case when i = p_seat then uid when i = any(coalesce(p_ai,'{}')) then 'ai' else '' end;
    p_state := jsonb_set(p_state, array['pl', i::text, 'uid'], to_jsonb(seat_uid), true);
    if seat_uid = 'ai' then p_state := jsonb_set(p_state, array['pl', i::text, 'ai'], '1'::jsonb, true);
    else p_state := p_state #- array['pl', i::text, 'ai']; end if;
    if seat_uid = '' then filled := false; end if;
    if i = 0 then s0 := seat_uid; elsif i = 1 then s1 := seat_uid; elsif i = 2 then s2 := seat_uid; else s3 := seat_uid; end if;
  end loop;
  p_state := jsonb_set(p_state, '{host}', to_jsonb(uid), true);
  p_state := jsonb_set(p_state, '{status}', to_jsonb(case when filled then 'playing' else 'waiting' end), true);
  p_state := jsonb_set(p_state, '{rev}', '0'::jsonb, true);
  insert into canaan_games(code, state, status, s0, s1, s2, s3, rev)
  values (p_code, p_state, p_state->>'status', s0, s1, s2, s3, 0);
  return jsonb_build_object('state', p_state, 'seat', p_seat);
exception when unique_violation then
  return jsonb_build_object('err','code');
end $$;
revoke all on function public.canaan_create_game(text, text, jsonb, integer, integer[]) from public;
grant execute on function public.canaan_create_game(text, text, jsonb, integer, integer[]) to anon, authenticated;

-- Host only, while waiting: an empty seat becomes computer (p_ai) or a computer seat opens for a friend.
create or replace function public.canaan_set_seat(p_token text, p_code text, p_seat integer, p_ai boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  uid text := public.canaan_uid(p_token);
  g public.canaan_games%rowtype; n int; cur text; nv text;
begin
  if uid is null then return jsonb_build_object('err','auth'); end if;
  if p_code !~ '^[A-Z0-9]{5}$' then return jsonb_build_object('err','bad_code'); end if;
  select * into g from canaan_games where code = p_code for update;
  if not found then return jsonb_build_object('err','missing'); end if;
  if g.status <> 'waiting' then return jsonb_build_object('err','started'); end if;
  if public.canaan_host(g) is distinct from uid then return jsonb_build_object('err','host'); end if;
  n := case when coalesce((g.state->>'n')::int, 2) = 4 then 4 else 2 end;
  if p_seat is null or p_seat < 0 or p_seat >= n then return jsonb_build_object('err','bad_state'); end if;
  cur := case p_seat when 0 then g.s0 when 1 then g.s1 when 2 then g.s2 else g.s3 end;
  if p_ai and cur = '' then nv := 'ai';
  elsif not p_ai and cur = 'ai' then nv := '';
  else return jsonb_build_object('err','taken'); end if;
  if p_seat = 0 then g.s0 := nv; elsif p_seat = 1 then g.s1 := nv; elsif p_seat = 2 then g.s2 := nv; else g.s3 := nv; end if;
  g.state := jsonb_set(g.state, array['pl', p_seat::text, 'uid'], to_jsonb(nv), true);
  if nv = 'ai' then g.state := jsonb_set(g.state, array['pl', p_seat::text, 'ai'], '1'::jsonb, true);
  else g.state := g.state #- array['pl', p_seat::text, 'ai']; end if;
  g.rev := g.rev + 1;
  g.state := jsonb_set(g.state, '{rev}', to_jsonb(g.rev), true);
  update canaan_games set state = g.state, s0 = g.s0, s1 = g.s1, s2 = g.s2, s3 = g.s3, rev = g.rev, updated_at = now() where code = p_code;
  return jsonb_build_object('state', g.state);
end $$;
revoke all on function public.canaan_set_seat(text, text, integer, boolean) from public;
grant execute on function public.canaan_set_seat(text, text, integer, boolean) to anon, authenticated;

-- Host only: start now. Seats nobody took are played by the computer.
create or replace function public.canaan_start_game(p_token text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  uid text := public.canaan_uid(p_token);
  g public.canaan_games%rowtype; n int; i int; cur text;
begin
  if uid is null then return jsonb_build_object('err','auth'); end if;
  if p_code !~ '^[A-Z0-9]{5}$' then return jsonb_build_object('err','bad_code'); end if;
  select * into g from canaan_games where code = p_code for update;
  if not found then return jsonb_build_object('err','missing'); end if;
  if g.status <> 'waiting' then return jsonb_build_object('state', g.state); end if;
  if public.canaan_host(g) is distinct from uid then return jsonb_build_object('err','host'); end if;
  n := case when coalesce((g.state->>'n')::int, 2) = 4 then 4 else 2 end;
  for i in 0..n-1 loop
    cur := case i when 0 then g.s0 when 1 then g.s1 when 2 then g.s2 else g.s3 end;
    if cur = '' then
      if i = 0 then g.s0 := 'ai'; elsif i = 1 then g.s1 := 'ai'; elsif i = 2 then g.s2 := 'ai'; else g.s3 := 'ai'; end if;
      g.state := jsonb_set(g.state, array['pl', i::text, 'uid'], '"ai"'::jsonb, true);
      g.state := jsonb_set(g.state, array['pl', i::text, 'ai'], '1'::jsonb, true);
    end if;
  end loop;
  g.state := jsonb_set(g.state, '{status}', '"playing"'::jsonb, true);
  g.rev := g.rev + 1;
  g.state := jsonb_set(g.state, '{rev}', to_jsonb(g.rev), true);
  update canaan_games set state = g.state, status = 'playing', s0 = g.s0, s1 = g.s1, s2 = g.s2, s3 = g.s3, rev = g.rev, updated_at = now() where code = p_code;
  return jsonb_build_object('state', g.state);
end $$;
revoke all on function public.canaan_start_game(text, text) from public;
grant execute on function public.canaan_start_game(text, text) to anon, authenticated;

create or replace function public.canaan_join_game(p_token text, p_code text, p_seat integer)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  uid text := public.canaan_uid(p_token);
  g public.canaan_games%rowtype;
  n int; i int; cur text; free int[] := '{}'; filled boolean := true; su text;
begin
  if uid is null then return jsonb_build_object('err','auth'); end if;
  if p_code !~ '^[A-Z0-9]{5}$' then return jsonb_build_object('err','bad_code'); end if;
  select * into g from canaan_games where code = p_code for update;
  if not found then return jsonb_build_object('err','missing'); end if;
  if coalesce((g.state->>'v')::int, 0) <> 2 then return jsonb_build_object('err','old'); end if;
  n := case when coalesce((g.state->>'n')::int, 2) = 4 then 4 else 2 end;
  if uid in (g.s0, g.s1, g.s2, g.s3) then
    return jsonb_build_object('state', g.state, 'seat', case uid when g.s0 then 0 when g.s1 then 1 when g.s2 then 2 else 3 end);
  end if;
  for i in 0..n-1 loop
    cur := case i when 0 then g.s0 when 1 then g.s1 when 2 then g.s2 else g.s3 end;
    if cur is null or cur = '' then free := free || i; end if;
  end loop;
  if coalesce(array_length(free, 1), 0) = 0 then return jsonb_build_object('err','full'); end if;
  if p_seat is null then
    if array_length(free, 1) = 1 then p_seat := free[1];
    else return jsonb_build_object('err','pick', 'free', to_jsonb(free));
    end if;
  end if;
  if not (p_seat = any(free)) then return jsonb_build_object('err','taken'); end if;
  if p_seat = 0 then g.s0 := uid; elsif p_seat = 1 then g.s1 := uid; elsif p_seat = 2 then g.s2 := uid; else g.s3 := uid; end if;
  g.state := jsonb_set(g.state, array['pl', p_seat::text, 'uid'], to_jsonb(uid), true);
  for i in 0..n-1 loop
    su := case i when 0 then g.s0 when 1 then g.s1 when 2 then g.s2 else g.s3 end;
    if su is null or su = '' then filled := false; end if;
  end loop;
  if filled then g.state := jsonb_set(g.state, '{status}', '"playing"'::jsonb, true); end if;
  g.rev := g.rev + 1;
  g.state := jsonb_set(g.state, '{rev}', to_jsonb(g.rev), true);
  update canaan_games set
    state = g.state,
    status = g.state->>'status',
    s0 = g.s0, s1 = g.s1, s2 = g.s2, s3 = g.s3,
    rev = g.rev, updated_at = now()
  where code = p_code;
  return jsonb_build_object('state', g.state, 'seat', p_seat);
end $$;
revoke all on function public.canaan_join_game(text, text, integer) from public;
grant execute on function public.canaan_join_game(text, text, integer) to anon, authenticated;

create or replace function public.canaan_save_game(p_token text, p_code text, p_state jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  uid text := public.canaan_uid(p_token);
  g public.canaan_games%rowtype;
  n int; i int; old_uid text; new_uid text;
begin
  if uid is null then return jsonb_build_object('err','auth'); end if;
  if p_code !~ '^[A-Z0-9]{5}$' then return jsonb_build_object('err','bad_code'); end if;
  if p_state is null or jsonb_typeof(p_state) <> 'object' then return jsonb_build_object('err','bad_state'); end if;
  if coalesce((p_state->>'v')::int, 0) <> 2 then return jsonb_build_object('err','bad_state'); end if;
  n := coalesce((p_state->>'n')::int, 0);
  if n not in (2, 4) then return jsonb_build_object('err','bad_state'); end if;
  if pg_column_size(p_state) >= 200000 then return jsonb_build_object('err','big'); end if;
  if coalesce(p_state->>'status','') not in ('waiting','playing','over') then return jsonb_build_object('err','bad_state'); end if;
  select * into g from canaan_games where code = p_code for update;
  if not found then return jsonb_build_object('err','missing'); end if;
  if uid not in (g.s0, g.s1, g.s2, g.s3) then return jsonb_build_object('err','forbidden'); end if;
  if coalesce((p_state->>'rev')::int, -1) <> g.rev + 1 then
    return jsonb_build_object('err','rev', 'state', g.state);
  end if;
  if coalesce((p_state->>'n')::int, 0) <> coalesce((g.state->>'n')::int, 0) then
    return jsonb_build_object('err','seats');
  end if;
  for i in 0..3 loop
    old_uid := case i when 0 then g.s0 when 1 then g.s1 when 2 then g.s2 else g.s3 end;
    if i >= n then new_uid := '';
    else new_uid := coalesce(p_state #>> array['pl', i::text, 'uid'], '');
    end if;
    if new_uid is distinct from old_uid then return jsonb_build_object('err','seats'); end if;
  end loop;
  -- chat is owned by the server (canaan_chat), so a move never overwrites a new message
  p_state := jsonb_set(p_state, '{chat}', coalesce(g.state->'chat', '[]'::jsonb), true);
  update canaan_games set
    state = p_state,
    status = p_state->>'status',
    rev = g.rev + 1,
    updated_at = now()
  where code = p_code and rev = g.rev;
  if not found then return jsonb_build_object('err','rev', 'state', g.state); end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.canaan_save_game(text, text, jsonb) from public;
grant execute on function public.canaan_save_game(text, text, jsonb) to anon, authenticated;

-- In-game chat. Appends to state.chat (last 50) without bumping rev, so it never conflicts with moves.
create or replace function public.canaan_chat(p_token text, p_code text, p_msg text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  uid text := public.canaan_uid(p_token);
  g public.canaan_games%rowtype;
  msg text := btrim(regexp_replace(coalesce(p_msg, ''), '[[:cntrl:]]', ' ', 'g'));
  seat int; chat jsonb;
begin
  if uid is null then return jsonb_build_object('err','auth'); end if;
  if p_code !~ '^[A-Z0-9]{5}$' then return jsonb_build_object('err','bad_code'); end if;
  if char_length(msg) < 1 then return jsonb_build_object('err','empty'); end if;
  msg := left(msg, 200);
  select * into g from canaan_games where code = p_code for update;
  if not found then return jsonb_build_object('err','missing'); end if;
  if uid not in (g.s0, g.s1, g.s2, g.s3) then return jsonb_build_object('err','forbidden'); end if;
  seat := case uid when g.s0 then 0 when g.s1 then 1 when g.s2 then 2 else 3 end;
  chat := coalesce(g.state->'chat', '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
    'u', uid, 'p', seat, 'm', msg, 't', (extract(epoch from now()) * 1000)::bigint));
  if jsonb_array_length(chat) > 50 then
    select coalesce(jsonb_agg(e order by i), '[]'::jsonb) into chat
    from jsonb_array_elements(chat) with ordinality as x(e, i)
    where i > jsonb_array_length(chat) - 50;
  end if;
  update canaan_games set state = jsonb_set(state, '{chat}', chat, true), updated_at = now() where code = p_code;
  return jsonb_build_object('chat', chat);
end $$;
revoke all on function public.canaan_chat(text, text, text) from public;
grant execute on function public.canaan_chat(text, text, text) to anon, authenticated;
