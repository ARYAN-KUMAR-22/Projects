-- Saathi pilot database (Supabase / PostgreSQL).
-- Every table is protected by row-level security: a participant can read and write
-- only their own rows. Researchers read through the anonymised views at the end,
-- which never include email addresses.

create table participants (
  id uuid primary key references auth.users (id) on delete cascade,
  participant_code text unique not null,
  language text not null default 'en' check (language in ('en', 'hi')),
  consent_at timestamptz not null,
  advisor_alert_consent boolean not null default false,
  started_at timestamptz not null default now(),
  withdrawn_at timestamptz
);

create table assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references participants (id) on delete cascade,
  instrument text not null check (instrument in ('gad7', 'phq9', 'social', 'comm', 'minispin', 'sus')),
  item_scores smallint[] not null,
  total smallint not null,
  taken_at timestamptz not null default now()
);

create table task_logs (
  user_id uuid not null references participants (id) on delete cascade,
  task_id text not null,               -- e.g. 'w3d2', see src/data/programme.ts
  done_at timestamptz not null default now(),
  anxiety_before smallint check (anxiety_before between 0 and 10),
  anxiety_after smallint check (anxiety_after between 0 and 10),
  note text,
  primary key (user_id, task_id)
);

create table thought_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references participants (id) on delete cascade,
  situation text, thought text, belief_pct smallint,
  evidence_for text, evidence_against text, balanced_thought text, belief_after_pct smallint,
  created_at timestamptz not null default now()
);

create table predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references participants (id) on delete cascade,
  plan text, prediction text, likelihood_pct smallint, result text, learned text,
  created_at timestamptz not null default now()
);

create table fear_ladder (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references participants (id) on delete cascade,
  situation text not null,
  fear smallint not null check (fear between 0 and 100)
);

create table ladder_tries (
  id uuid primary key default gen_random_uuid(),
  step_id uuid not null references fear_ladder (id) on delete cascade,
  user_id uuid not null references participants (id) on delete cascade,
  tried_at timestamptz not null default now(),
  anxiety_before smallint, anxiety_after smallint
);

create table practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references participants (id) on delete cascade,
  type text not null check (type in ('speech', 'eye', 'breathing')),
  duration_s integer not null,
  wpm smallint, filler_count smallint, rounds smallint, comfort smallint,
  created_at timestamptz not null default now()
);

create table daily_diary (
  user_id uuid not null references participants (id) on delete cascade,
  date date not null,
  mood smallint check (mood between 0 and 10),
  anxiety smallint check (anxiety between 0 and 10),
  sleep_hours numeric(3, 1),
  exercise_min smallint,
  note text,
  primary key (user_id, date)
);

create table risk_flags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references participants (id) on delete cascade,
  reasons text[] not null,
  created_at timestamptz not null default now(),
  handled_by text,
  handled_at timestamptz
);

-- Row-level security: owners only.
do $$
declare t text;
begin
  foreach t in array array['assessments','task_logs','thought_records','predictions','fear_ladder',
                           'ladder_tries','practice_sessions','daily_diary','risk_flags'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy own_rows on %I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;
alter table participants enable row level security;
create policy own_row on participants for all using (id = auth.uid()) with check (id = auth.uid());

-- Anonymised views for the research team (grant select only to the 'researcher' role).
create view research_assessments as
  select p.participant_code, a.instrument, a.total, a.item_scores, a.taken_at
  from assessments a join participants p on p.id = a.user_id where p.withdrawn_at is null;
create view research_engagement as
  select p.participant_code,
         count(distinct t.task_id) as tasks_done,
         count(distinct d.date) as diary_days,
         max(greatest(t.done_at, d.date::timestamptz)) as last_active
  from participants p
  left join task_logs t on t.user_id = p.id
  left join daily_diary d on d.user_id = p.id
  where p.withdrawn_at is null
  group by p.participant_code;
-- Views run with their owner's rights and bypass row-level security, and Supabase grants
-- new objects in "public" to app users by default. Remove that so participants cannot read them.
revoke all on research_assessments, research_engagement from anon, authenticated;
-- create role researcher; grant select on research_assessments, research_engagement to researcher;

-- Safety: an Edge Function listens for inserts on risk_flags and emails the clinical
-- advisor (participant code only) when participants.advisor_alert_consent is true.
