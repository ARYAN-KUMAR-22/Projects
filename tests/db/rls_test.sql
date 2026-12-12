-- Security tests for the Saathi schema. Run after supabase_stub.sql and the migration:
--   psql -v ON_ERROR_STOP=1 -f tests/db/supabase_stub.sql -f supabase/migrations/*.sql -f tests/db/rls_test.sql
-- Each block raises an exception if a rule is broken.
\set ON_ERROR_STOP 1
insert into auth.users values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com'),
  ('33333333-3333-3333-3333-333333333333', 'researcher@example.com');
insert into public.researchers values ('33333333-3333-3333-3333-333333333333');

-- Participant A writes their data.
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
insert into participants (id, participant_code, consent_at) values (auth.uid(), 'P-AAAAA', now());
insert into assessments (id, instrument, item_scores, total) values (gen_random_uuid(), 'gad7', '{1,1,1,1,1,1,1}', 7);
insert into task_logs (user_id, task_id, anxiety_before, anxiety_after) values (auth.uid(), 'w1d1', 6, 3)
  on conflict (user_id, task_id) do update set anxiety_after = excluded.anxiety_after;
insert into fear_ladder (id, situation, fear) values ('aaaaaaaa-0000-0000-0000-000000000001', 'Ask in class', 50);
insert into ladder_tries (id, step_id, anxiety_before, anxiety_after) values (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-000000000001', 6, 4);
insert into daily_diary (user_id, date, mood, anxiety) values (auth.uid(), current_date, 6, 4);
insert into risk_flags (id, reasons) values (gen_random_uuid(), '{test}') on conflict (id) do nothing;

-- Participant B cannot see or change A's rows.
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
insert into participants (id, participant_code, consent_at) values (auth.uid(), 'P-BBBBB', now());
do $$ begin
  if (select count(*) from assessments) <> 0 then raise exception 'FAIL: B sees A''s assessments'; end if;
  if (select count(*) from participants) <> 1 then raise exception 'FAIL: B sees other participants'; end if;
  if (select count(*) from risk_flags) <> 0 then raise exception 'FAIL: B sees A''s risk flags'; end if;
  update task_logs set note = 'hacked';
  if found then raise exception 'FAIL: B updated A''s task log'; end if;
  raise notice 'PASS: participants are isolated';
end $$;
do $$ begin
  insert into assessments (id, user_id, instrument, item_scores, total)
    values (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'gad7', '{0}', 0);
  raise exception 'FAIL: B wrote a row as A';
exception when insufficient_privilege then raise notice 'PASS: cannot write as another user';
end $$;
do $$ begin
  insert into ladder_tries (id, step_id, anxiety_before, anxiety_after)
    values (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-000000000001', 1, 1);
  raise exception 'FAIL: B added a try to A''s ladder step';
exception when others then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'PASS: cannot attach to another user''s ladder step';
end $$;
do $$ begin
  perform * from research_assessments();
  raise exception 'FAIL: participant called research function';
exception when insufficient_privilege then raise notice 'PASS: research functions refuse participants';
end $$;
do $$ begin
  if is_researcher() then raise exception 'FAIL: B is researcher'; end if;
  if (select count(*) from researchers) <> 0 then raise exception 'FAIL: researchers table readable'; end if;
  raise notice 'PASS: researcher list hidden';
end $$;

-- A cannot delete or edit their risk flag.
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$ begin
  delete from risk_flags;
  if found then raise exception 'FAIL: participant deleted a risk flag'; end if;
  update risk_flags set reasons = '{}';
  if found then raise exception 'FAIL: participant edited a risk flag'; end if;
  raise notice 'PASS: risk flags are append-only for participants';
end $$;

-- Researcher sees codes only.
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
do $$ declare n int; begin
  select count(*) into n from research_assessments();
  if n <> 1 then raise exception 'FAIL: researcher sees % assessments, expected 1', n; end if;
  select count(*) into n from research_engagement();
  if n <> 2 then raise exception 'FAIL: engagement rows %, expected 2', n; end if;
  if (select tasks_done from research_engagement() where participant_code = 'P-AAAAA') <> 1 then raise exception 'FAIL: tasks_done'; end if;
  select count(*) into n from research_open_risk_flags();
  if n <> 1 then raise exception 'FAIL: open flags %', n; end if;
  perform research_mark_flag_handled((select id from research_open_risk_flags() limit 1));
  select count(*) into n from research_open_risk_flags();
  if n <> 0 then raise exception 'FAIL: flag not marked handled'; end if;
  if (select count(*) from assessments) <> 0 then raise exception 'FAIL: researcher reads raw table'; end if;
  raise notice 'PASS: researcher functions return coded data only';
end $$;

-- Withdrawal: deleting the participant row removes all their data.
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
delete from participants where id = auth.uid();
reset role;
do $$ begin
  if exists (select 1 from assessments where user_id = '11111111-1111-1111-1111-111111111111')
     or exists (select 1 from ladder_tries where user_id = '11111111-1111-1111-1111-111111111111')
     or exists (select 1 from risk_flags where user_id = '11111111-1111-1111-1111-111111111111') then
    raise exception 'FAIL: data left after withdrawal';
  end if;
  raise notice 'PASS: withdrawal deletes everything';
end $$;
-- Anonymous users get nothing.
set role anon;
do $$ begin
  perform 1 from assessments;
  raise exception 'FAIL: anon can read assessments';
exception when insufficient_privilege then raise notice 'PASS: anonymous access blocked';
end $$;
