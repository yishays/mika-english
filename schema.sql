-- =====================================================================
-- BriefPrep learning platform: database schema for Supabase
-- Roles: user (learner) · admin (parent / teacher / manager) · super (owner)
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run again: it drops and recreates functions and policies.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------
create table if not exists public.groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(trim(name)) between 1 and 80),
  admin_id    uuid not null references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      text not null unique,
  display_name  text,
  role          text not null default 'user' check (role in ('user', 'admin', 'super')),
  group_id      uuid references public.groups(id) on delete set null,
  locked        boolean not null default false,
  created_by    uuid references auth.users(id) on delete set null,
  created_at    timestamptz not null default now()
);

create table if not exists public.courses (
  id          text primary key,
  title       text not null,
  url         text,
  created_at  timestamptz not null default now()
);

create table if not exists public.progress (
  user_id     uuid not null references auth.users(id) on delete cascade,
  course_id   text not null references public.courses(id) on delete cascade,
  state       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users(id) on delete set null,
  primary key (user_id, course_id)
);

create table if not exists public.sessions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  course_id     text not null references public.courses(id) on delete cascade,
  started_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  user_agent    text
);

create table if not exists public.events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  course_id   text not null references public.courses(id) on delete cascade,
  session_id  uuid,
  type        text not null,
  section     text,
  item_id     text,
  correct     boolean,
  score       integer,
  detail      jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists events_user_course_idx on public.events (user_id, course_id, created_at desc);
create index if not exists events_course_item_idx on public.events (course_id, section, item_id);
create index if not exists sessions_user_course_idx on public.sessions (user_id, course_id, started_at desc);
create index if not exists profiles_group_idx on public.profiles (group_id);

insert into public.courses (id, title, url)
values ('mika-english-unit1', 'חזרה למבחן באנגלית · כיתה ו׳ · יחידה 1', 'https://yishays.github.io/mika-english/')
on conflict (id) do update set title = excluded.title, url = excluded.url;

-- ---------------------------------------------------------------------
-- Helper functions (security definer = can read profiles without RLS loops)
-- ---------------------------------------------------------------------
create or replace function public.my_role()
returns text language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_locked(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select locked from public.profiles where id = p_user), false);
$$;

-- true if the caller may see / manage this user
create or replace function public.can_manage(p_target uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select
    exists (select 1 from public.profiles me where me.id = auth.uid() and me.role = 'super')
    or exists (
      select 1 from public.profiles t
      join public.groups g on g.id = t.group_id
      where t.id = p_target and t.role = 'user' and g.admin_id = auth.uid()
    );
$$;

create or replace function public.username_to_email(p_username text)
returns text language sql immutable set search_path = '' as $$
  select lower(trim(p_username)) || '@users.briefprep.app';
$$;

-- Creates a login (auth.users + identity) and a profile. Internal: not callable from the browser.
create or replace function public._create_login(
  p_username text, p_password text, p_display_name text, p_role text, p_group uuid
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id    uuid := gen_random_uuid();
  v_user  text := lower(trim(p_username));
  v_email text := public.username_to_email(p_username);
begin
  if v_user !~ '^[a-z0-9._-]{3,30}$' then
    raise exception 'שם משתמש לא תקין: 3 עד 30 תווים באנגלית, ספרות, נקודה, מקף או קו תחתון';
  end if;
  if length(coalesce(p_password, '')) < 6 then
    raise exception 'הסיסמה חייבת להכיל לפחות 6 תווים';
  end if;
  if exists (select 1 from public.profiles where username = v_user) then
    raise exception 'שם המשתמש % כבר תפוס', v_user;
  end if;

  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('username', v_user, 'display_name', p_display_name),
    now(), now(), '', '', '', ''
  );

  insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id::text, v_id,
          jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
          'email', now(), now(), now());

  insert into public.profiles (id, username, display_name, role, group_id, created_by)
  values (v_id, v_user, nullif(trim(coalesce(p_display_name, '')), ''), p_role, p_group, auth.uid());

  return v_id;
end;
$$;

-- ---------------------------------------------------------------------
-- One-time setup: create the owner (super admin). Run ONLY from the SQL editor.
-- Works only while no super admin exists.
-- ---------------------------------------------------------------------
create or replace function public.bootstrap_super_admin(p_username text, p_password text, p_display_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.profiles where role = 'super') then
    raise exception 'כבר קיים מנהל-על. אי אפשר ליצור עוד אחד בדרך הזו.';
  end if;
  return public._create_login(p_username, p_password, p_display_name, 'super', null);
end;
$$;

-- ---------------------------------------------------------------------
-- Admin actions (called from the dashboard)
-- ---------------------------------------------------------------------
create or replace function public.admin_create_admin(p_username text, p_password text, p_display_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(public.my_role(), '') <> 'super' then raise exception 'רק מנהל-על יכול ליצור מנהלים'; end if;
  return public._create_login(p_username, p_password, p_display_name, 'admin', null);
end;
$$;

create or replace function public.admin_create_group(p_name text, p_admin uuid default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_admin uuid := coalesce(p_admin, auth.uid()); v_id uuid;
begin
  if coalesce(public.my_role(), '') not in ('admin', 'super') then raise exception 'אין הרשאה'; end if;
  if public.my_role() = 'admin' and v_admin <> auth.uid() then raise exception 'אפשר ליצור קבוצה רק לעצמך'; end if;
  if not exists (select 1 from public.profiles where id = v_admin and role in ('admin', 'super')) then
    raise exception 'המנהל שנבחר לא קיים';
  end if;
  insert into public.groups (name, admin_id) values (trim(p_name), v_admin) returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.admin_create_user(p_username text, p_password text, p_display_name text, p_group uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.groups g where g.id = p_group
      and (g.admin_id = auth.uid() or public.my_role() = 'super')
  ) then
    raise exception 'אין הרשאה להוסיף משתמשים לקבוצה הזו';
  end if;
  return public._create_login(p_username, p_password, p_display_name, 'user', p_group);
end;
$$;

create or replace function public.admin_update_user(p_user uuid, p_display_name text, p_group uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_manage(p_user) then raise exception 'אין הרשאה'; end if;
  if p_group is not null and not exists (
    select 1 from public.groups g where g.id = p_group and (g.admin_id = auth.uid() or public.my_role() = 'super')
  ) then raise exception 'אין הרשאה לקבוצה הזו'; end if;
  update public.profiles
     set display_name = nullif(trim(coalesce(p_display_name, '')), ''),
         group_id = coalesce(p_group, group_id)
   where id = p_user;
end;
$$;

create or replace function public.admin_set_password(p_user uuid, p_password text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (public.can_manage(p_user) or p_user = auth.uid()) then raise exception 'אין הרשאה'; end if;
  if length(coalesce(p_password, '')) < 6 then raise exception 'הסיסמה חייבת להכיל לפחות 6 תווים'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now()
   where id = p_user;
end;
$$;

create or replace function public.admin_set_locked(p_user uuid, p_locked boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_manage(p_user) then raise exception 'אין הרשאה'; end if;
  update public.profiles set locked = p_locked where id = p_user;
  -- banned_until blocks new logins and token refresh
  update auth.users set banned_until = case when p_locked then 'infinity'::timestamptz else null end, updated_at = now()
   where id = p_user;
end;
$$;

create or replace function public.admin_reset_progress(p_user uuid, p_course text, p_clear_history boolean default false)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_manage(p_user) then raise exception 'אין הרשאה'; end if;
  delete from public.progress where user_id = p_user and course_id = p_course;
  if p_clear_history then
    delete from public.events where user_id = p_user and course_id = p_course;
    delete from public.sessions where user_id = p_user and course_id = p_course;
  else
    insert into public.events (user_id, course_id, type, detail)
    values (p_user, p_course, 'admin_reset', jsonb_build_object('by', auth.uid()));
  end if;
end;
$$;

create or replace function public.admin_set_progress(p_user uuid, p_course text, p_state jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_manage(p_user) then raise exception 'אין הרשאה'; end if;
  insert into public.progress (user_id, course_id, state, updated_at, updated_by)
  values (p_user, p_course, coalesce(p_state, '{}'::jsonb), now(), auth.uid())
  on conflict (user_id, course_id) do update
    set state = excluded.state, updated_at = now(), updated_by = auth.uid();
  insert into public.events (user_id, course_id, type, detail)
  values (p_user, p_course, 'admin_edit', jsonb_build_object('by', auth.uid()));
end;
$$;

create or replace function public.admin_delete_user(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_manage(p_user) then raise exception 'אין הרשאה'; end if;
  delete from auth.users where id = p_user;  -- cascades to profile, progress, events, sessions
end;
$$;

-- ---------------------------------------------------------------------
-- Dashboard queries
-- ---------------------------------------------------------------------
create or replace function public.admin_overview(p_course text, p_group uuid default null)
returns table (
  user_id uuid, username text, display_name text, group_id uuid, group_name text, locked boolean,
  sessions_count bigint, minutes_total numeric, first_seen timestamptz, last_seen timestamptz,
  answers bigint, correct_answers bigint, success_pct numeric, game_score bigint, progress_updated timestamptz
) language sql stable security definer set search_path = '' as $$
  select
    p.id, p.username, p.display_name, p.group_id, g.name, p.locked,
    coalesce(s.cnt, 0), coalesce(s.minutes, 0), s.first_seen, s.last_seen,
    coalesce(e.answers, 0), coalesce(e.correct, 0),
    case when coalesce(e.answers, 0) = 0 then null else round(100.0 * e.correct / e.answers, 0) end,
    coalesce(e.game_score, 0), pr.updated_at
  from public.profiles p
  left join public.groups g on g.id = p.group_id
  left join lateral (
    select count(*) cnt,
           round(sum(extract(epoch from (ss.last_seen_at - ss.started_at))) / 60.0, 1) minutes,
           min(ss.started_at) first_seen, max(ss.last_seen_at) last_seen
    from public.sessions ss where ss.user_id = p.id and ss.course_id = p_course
  ) s on true
  left join lateral (
    select count(*) filter (where ev.correct is not null) answers,
           count(*) filter (where ev.correct) correct,
           coalesce(sum(ev.score) filter (where ev.type = 'game_finish'), 0) game_score
    from public.events ev where ev.user_id = p.id and ev.course_id = p_course
  ) e on true
  left join public.progress pr on pr.user_id = p.id and pr.course_id = p_course
  where p.role = 'user'
    and public.can_manage(p.id)
    and (p_group is null or p.group_id = p_group)
  order by s.last_seen desc nulls last, p.username;
$$;

-- Which questions are hardest (lowest success) across the group
create or replace function public.admin_item_stats(p_course text, p_group uuid default null)
returns table (section text, item_id text, attempts bigint, correct bigint, success_pct numeric, learners bigint, sample jsonb)
language sql stable security definer set search_path = '' as $$
  select ev.section, ev.item_id, count(*), count(*) filter (where ev.correct),
         round(100.0 * count(*) filter (where ev.correct) / count(*), 0),
         count(distinct ev.user_id),
         (array_agg(ev.detail order by ev.created_at desc))[1]
  from public.events ev
  join public.profiles p on p.id = ev.user_id
  where ev.course_id = p_course and ev.correct is not null and ev.item_id is not null
    and p.role = 'user' and public.can_manage(p.id)
    and (p_group is null or p.group_id = p_group)
  group by ev.section, ev.item_id
  order by 5 asc, 3 desc;
$$;

-- Per-section summary for one learner or for the whole group
create or replace function public.admin_section_stats(p_course text, p_group uuid default null, p_user uuid default null)
returns table (section text, attempts bigint, correct bigint, success_pct numeric, learners bigint)
language sql stable security definer set search_path = '' as $$
  select ev.section, count(*), count(*) filter (where ev.correct),
         round(100.0 * count(*) filter (where ev.correct) / count(*), 0), count(distinct ev.user_id)
  from public.events ev
  join public.profiles p on p.id = ev.user_id
  where ev.course_id = p_course and ev.correct is not null
    and p.role = 'user' and public.can_manage(p.id)
    and (p_group is null or p.group_id = p_group)
    and (p_user is null or ev.user_id = p_user)
  group by ev.section
  order by ev.section;
$$;

-- Activity per day (last N days)
create or replace function public.admin_daily_activity(p_course text, p_group uuid default null, p_days int default 14)
returns table (day date, active_learners bigint, answers bigint, correct bigint)
language sql stable security definer set search_path = '' as $$
  select d::date,
         count(distinct ev.user_id),
         count(ev.id) filter (where ev.correct is not null),
         count(ev.id) filter (where ev.correct)
  from generate_series((now() at time zone 'Asia/Jerusalem')::date - (p_days - 1), (now() at time zone 'Asia/Jerusalem')::date, interval '1 day') d
  left join public.events ev
    on (ev.created_at at time zone 'Asia/Jerusalem')::date = d::date
   and ev.course_id = p_course
   and exists (select 1 from public.profiles p where p.id = ev.user_id and p.role = 'user'
               and public.can_manage(p.id) and (p_group is null or p.group_id = p_group))
  group by d
  order by d;
$$;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.groups   enable row level security;
alter table public.profiles enable row level security;
alter table public.courses  enable row level security;
alter table public.progress enable row level security;
alter table public.sessions enable row level security;
alter table public.events   enable row level security;

drop policy if exists groups_select on public.groups;
create policy groups_select on public.groups for select to authenticated
  using (admin_id = auth.uid() or public.my_role() = 'super'
         or id = (select group_id from public.profiles where id = auth.uid()));

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.can_manage(id)
         or (public.my_role() = 'super'));

drop policy if exists courses_select on public.courses;
create policy courses_select on public.courses for select to anon, authenticated using (true);

drop policy if exists progress_select on public.progress;
create policy progress_select on public.progress for select to authenticated
  using (user_id = auth.uid() or public.can_manage(user_id));
drop policy if exists progress_insert on public.progress;
create policy progress_insert on public.progress for insert to authenticated
  with check (user_id = auth.uid() and not public.is_locked(auth.uid()));
drop policy if exists progress_update on public.progress;
create policy progress_update on public.progress for update to authenticated
  using (user_id = auth.uid() and not public.is_locked(auth.uid()))
  with check (user_id = auth.uid());

drop policy if exists sessions_select on public.sessions;
create policy sessions_select on public.sessions for select to authenticated
  using (user_id = auth.uid() or public.can_manage(user_id));
drop policy if exists sessions_insert on public.sessions;
create policy sessions_insert on public.sessions for insert to authenticated
  with check (user_id = auth.uid() and not public.is_locked(auth.uid()));
drop policy if exists sessions_update on public.sessions;
create policy sessions_update on public.sessions for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists events_select on public.events;
create policy events_select on public.events for select to authenticated
  using (user_id = auth.uid() or public.can_manage(user_id));
drop policy if exists events_insert on public.events;
create policy events_insert on public.events for insert to authenticated
  with check (user_id = auth.uid() and not public.is_locked(auth.uid()));

-- ---------------------------------------------------------------------
-- Permissions on functions
-- ---------------------------------------------------------------------
revoke all on function public._create_login(text, text, text, text, uuid) from public, anon, authenticated;
revoke all on function public.bootstrap_super_admin(text, text, text) from public, anon, authenticated;
revoke all on function public.admin_create_admin(text, text, text) from public, anon;
revoke all on function public.admin_create_group(text, uuid) from public, anon;
revoke all on function public.admin_create_user(text, text, text, uuid) from public, anon;
revoke all on function public.admin_update_user(uuid, text, uuid) from public, anon;
revoke all on function public.admin_set_password(uuid, text) from public, anon;
revoke all on function public.admin_set_locked(uuid, boolean) from public, anon;
revoke all on function public.admin_reset_progress(uuid, text, boolean) from public, anon;
revoke all on function public.admin_set_progress(uuid, text, jsonb) from public, anon;
revoke all on function public.admin_delete_user(uuid) from public, anon;
revoke all on function public.admin_overview(text, uuid) from public, anon;
revoke all on function public.admin_item_stats(text, uuid) from public, anon;
revoke all on function public.admin_section_stats(text, uuid, uuid) from public, anon;
revoke all on function public.admin_daily_activity(text, uuid, int) from public, anon;

grant execute on function public.admin_create_admin(text, text, text) to authenticated;
grant execute on function public.admin_create_group(text, uuid) to authenticated;
grant execute on function public.admin_create_user(text, text, text, uuid) to authenticated;
grant execute on function public.admin_update_user(uuid, text, uuid) to authenticated;
grant execute on function public.admin_set_password(uuid, text) to authenticated;
grant execute on function public.admin_set_locked(uuid, boolean) to authenticated;
grant execute on function public.admin_reset_progress(uuid, text, boolean) to authenticated;
grant execute on function public.admin_set_progress(uuid, text, jsonb) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;
grant execute on function public.admin_overview(text, uuid) to authenticated;
grant execute on function public.admin_item_stats(text, uuid) to authenticated;
grant execute on function public.admin_section_stats(text, uuid, uuid) to authenticated;
grant execute on function public.admin_daily_activity(text, uuid, int) to authenticated;
grant execute on function public.my_role() to authenticated;

grant select on public.groups, public.profiles, public.courses to authenticated;
grant select on public.courses to anon;
grant select, insert, update on public.progress, public.sessions to authenticated;
grant select, insert on public.events to authenticated;
