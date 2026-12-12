-- Saathi database for Supabase (PostgreSQL 15+).
-- Apply with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
--
-- Security model
--   * Every table has row-level security: a participant reads and writes only rows
--     where user_id = auth.uid().
--   * Researchers are listed in public.researchers. They never read tables directly;
--     they call the research_* functions, which check membership and return only
--     participant codes, never emails or free-text notes.

-- ---------------------------------------------------------------- tables

create table public.participants (
  id uuid primary key references auth.users (id) on delete cascade,
  participant_code text unique not null check (participant_code ~ '^P-[A-Z0-9]{5,8}$'),
  language text not null default 'en' check (language in ('en', 'hi')),
  consent_at timestamptz not null,
  advisor_alert_consent boolean not null default false,
  started_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

create table public.assessments (
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.participants (id) on delete cascade,
  instrument text not null check (instrument in ('gad7', 'phq9', 'social', 'comm', 'minispin', 'sus')),
  item_scores smallint[] not null,
  total smallint not null,
  taken_at timestamptz not null default now()
);

create table public.task_logs (
  user_id uuid not null default auth.uid() references public.participants (id) on delete cascade,
  task_id text not null check (task_id ~ '^w[1-8]d[1-7]$'),
  done_at timestamptz not null default now(),
  anxiety_before smallint check (anxiety_before between 0 and 10),
  anxiety_after smallint check (anxiety_after between 0 and 10),
  note text,
  primary key (user_id, task_id)
);

create table public.thought_records (
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.participants (id) on delete cascade,
  situation text, thought text, belief_pct smallint check (belief_pct between 0 and 100),
  evidence_for text, evidence_against text, balanced_thought text,
  belief_after_pct smallint check (belief_after_pct between 0 and 100),
  created_at timestamptz not null default now()
);

create table public.predictions (
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.participants (id) on delete cascade,
  plan text, prediction text, likelihood_pct smallint check (likelihood_pct between 0 and 100),
  result text, learned text,
  created_at timestamptz not null default now()
);

create table public.fear_ladder (
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.participants (id) on delete cascade,
  situation text not null,
  fear smallint not null check (fear between 0 and 100)
);

create table public.ladder_tries (
  id uuid primary key,
  step_id uuid not null references public.fear_ladder (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.participants (id) on delete cascade,
  tried_at timestamptz not null default now(),
  anxiety_before smallint check (anxiety_before between 0 and 10),
  anxiety_after smallint check (anxiety_after between 0 and 10)
);

create table public.practice_sessions (
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.participants (id) on delete cascade,
  type text not null check (type in ('speech', 'eye', 'breathing')),
  duration_s integer not null check (duration_s >= 0),
  wpm smallint, filler_count smallint, rounds smallint, comfort smallint,
  created_at timestamptz not null default now()
);

create table public.daily_diary (
  user_id uuid not null default auth.uid() references public.participants (id) on delete cascade,
  date date not null,
  mood smallint check (mood between 0 and 10),
  anxiety smallint check (anxiety between 0 and 10),
  sleep_hours numeric(3, 1) check (sleep_hours between 0 and 24),
  exercise_min smallint check (exercise_min >= 0),
  note text,
  primary key (user_id, date)
);

create table public.risk_flags (
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.participants (id) on delete cascade,
  reasons text[] not null,
  created_at timestamptz not null default now(),
  handled_by text,
  handled_at timestamptz
);

create table public.researchers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

create index on public.assessments (user_id, instrument, taken_at);
create index on public.practice_sessions (user_id, created_at);
create index on public.ladder_tries (step_id);

-- ---------------------------------------------------------------- row-level security

alter table public.participants enable row level security;
create policy participant_own on public.participants
  for all to authenticated using (id = auth.uid()) with check (id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['assessments', 'task_logs', 'thought_records', 'predictions', 'fear_ladder',
                           'ladder_tries', 'practice_sessions', 'daily_diary'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy own_rows on public.%I for all to authenticated '
                   'using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

-- Risk flags: participants may create and read their own, but not edit or delete them,
-- so the safety record cannot be erased by mistake.
alter table public.risk_flags enable row level security;
create policy risk_insert on public.risk_flags for insert to authenticated with check (user_id = auth.uid());
create policy risk_select on public.risk_flags for select to authenticated using (user_id = auth.uid());

-- Nobody reads the researcher list directly.
alter table public.researchers enable row level security;

-- A ladder try must belong to the caller's own ladder step.
create or replace function public.check_try_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.fear_ladder where id = new.step_id and user_id = new.user_id) then
    raise exception 'ladder step does not belong to this participant';
  end if;
  return new;
end $$;
create trigger ladder_tries_owner before insert or update on public.ladder_tries
  for each row execute function public.check_try_owner();

revoke all on all tables in schema public from anon;

-- ---------------------------------------------------------------- research functions

create or replace function public.is_researcher() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.researchers where user_id = auth.uid());
$$;

create or replace function public.research_assessments()
returns table (participant_code text, instrument text, total smallint, item_scores smallint[], taken_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_researcher() then raise exception 'not a researcher' using errcode = '42501'; end if;
  return query
    select p.participant_code, a.instrument, a.total, a.item_scores, a.taken_at
    from public.assessments a join public.participants p on p.id = a.user_id
    where p.withdrawn_at is null
    order by p.participant_code, a.taken_at;
end $$;

create or replace function public.research_engagement()
returns table (participant_code text, started_at timestamptz, tasks_done bigint, diary_days bigint,
               practice_sessions bigint, risk_flags bigint, last_active timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_researcher() then raise exception 'not a researcher' using errcode = '42501'; end if;
  return query
    select p.participant_code, p.started_at,
      (select count(*) from public.task_logs t where t.user_id = p.id),
      (select count(*) from public.daily_diary d where d.user_id = p.id),
      (select count(*) from public.practice_sessions s where s.user_id = p.id),
      (select count(*) from public.risk_flags r where r.user_id = p.id),
      greatest(
        (select max(done_at) from public.task_logs t where t.user_id = p.id),
        (select max(d.date)::timestamptz from public.daily_diary d where d.user_id = p.id),
        (select max(created_at) from public.practice_sessions s where s.user_id = p.id),
        (select max(taken_at) from public.assessments a where a.user_id = p.id))
    from public.participants p
    where p.withdrawn_at is null
    order by p.participant_code;
end $$;

create or replace function public.research_open_risk_flags()
returns table (id uuid, participant_code text, reasons text[], created_at timestamptz, advisor_alert_consent boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_researcher() then raise exception 'not a researcher' using errcode = '42501'; end if;
  return query
    select r.id, p.participant_code, r.reasons, r.created_at, p.advisor_alert_consent
    from public.risk_flags r join public.participants p on p.id = r.user_id
    where r.handled_at is null
    order by r.created_at;
end $$;

create or replace function public.research_mark_flag_handled(flag uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_researcher() then raise exception 'not a researcher' using errcode = '42501'; end if;
  update public.risk_flags set handled_at = now(),
    handled_by = (select coalesce(email, id::text) from auth.users where id = auth.uid())
  where id = flag;
end $$;

revoke execute on function public.is_researcher, public.research_assessments, public.research_engagement,
  public.research_open_risk_flags, public.research_mark_flag_handled(uuid) from public, anon;
grant execute on function public.is_researcher, public.research_assessments, public.research_engagement,
  public.research_open_risk_flags, public.research_mark_flag_handled(uuid) to authenticated;
revoke execute on function public.check_try_owner from public, anon, authenticated;

-- To make someone a researcher, run in the SQL editor:
--   insert into public.researchers (user_id) select id from auth.users where email = '...';
