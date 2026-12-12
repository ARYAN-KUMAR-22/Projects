// Integration test: the sync engine against the real migration on PostgreSQL, running as
// a signed-in Supabase user so row-level security applies. Skipped unless PG_TEST_URL is set:
//   PG_TEST_URL=postgres://postgres@localhost:5499/saathi_it npm test
// The database must already contain tests/db/supabase_stub.sql and the migration.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { emptyState, type State } from './store';
import { pull, push, type DB, type Row } from './sync';

const url = process.env.PG_TEST_URL;
// Return dates as text, like the Supabase REST API does.
pg.types.setTypeParser(1184, v => v);
pg.types.setTypeParser(1082, v => v);
pg.types.setTypeParser(1700, v => parseFloat(v));

function pgDB(pool: pg.Pool, userId: string): DB {
  const asUser = async <T>(fn: (c: pg.PoolClient) => Promise<T>): Promise<T> => {
    const c = await pool.connect();
    try {
      await c.query('begin');
      await c.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId]);
      await c.query('set local role authenticated');
      const out = await fn(c);
      await c.query('commit');
      return out;
    } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
  };
  const id = (s: string) => `"${s.replace(/"/g, '')}"`;
  return {
    upsert: (table, rows, onConflict, ignore) => asUser(async c => {
      const cols = Object.keys(rows[0]);
      const keys = onConflict.split(',');
      const vals: unknown[] = [];
      const tuples = rows.map(r => `(${cols.map(k => { vals.push(r[k]); return `$${vals.length}`; }).join(',')})`);
      const upd = cols.filter(k => !keys.includes(k)).map(k => `${id(k)} = excluded.${id(k)}`).join(', ');
      await c.query(`insert into public.${id(table)} (${cols.map(id).join(',')}) values ${tuples.join(',')}
        on conflict (${keys.map(id).join(',')}) do ${ignore || !upd ? 'nothing' : 'update set ' + upd}`, vals);
    }),
    remove: (table, match) => asUser(async c => {
      const ks = Object.keys(match);
      await c.query(`delete from public.${id(table)} where ${ks.map((k, i) => `${id(k)} = $${i + 1}`).join(' and ')}`, ks.map(k => match[k]));
    }),
    selectAll: table => asUser(async c => (await c.query(`select * from public.${id(table)}`)).rows as Row[]),
  };
}

const U1 = '0f0f0f0f-1111-4111-8111-111111111111';
const U2 = '0f0f0f0f-2222-4222-8222-222222222222';

const sample = (): State => ({
  ...emptyState(),
  consentAt: '2026-12-01T10:00:00.000Z', participantCode: 'P-ITEST1', startedAt: '2026-12-01T10:00:00.000Z', advisorConsent: true,
  assessments: [{ id: '0a0a0a0a-0000-4000-8000-000000000001', instrument: 'gad7', items: [2, 2, 1, 1, 1, 0, 0], total: 7, takenAt: '2026-12-01T10:05:00.000Z' }],
  taskLogs: { w1d1: { doneAt: '2026-12-02T10:00:00.000Z', before: 6, after: 3, note: 'ok' } },
  thoughts: [{ id: '0b0b0b0b-0000-4000-8000-000000000001', createdAt: '2026-12-02T11:00:00.000Z', situation: 's', thought: 't', belief: 80, evidenceFor: '', evidenceAgainst: 'e', balanced: 'b', beliefAfter: 40 }],
  predictions: [{ id: '0c0c0c0c-0000-4000-8000-000000000001', createdAt: '2026-12-02T12:00:00.000Z', plan: 'p', prediction: 'q', likelihood: 70, result: '', learned: '' }],
  ladder: [{ id: '0d0d0d0d-0000-4000-8000-000000000001', situation: 'Ask in class', fear: 50,
    tries: [{ id: '0e0e0e0e-0000-4000-8000-000000000001', at: '2026-12-03T10:00:00.000Z', before: 6, after: 4 }] }],
  practice: [{ id: '0f0f0f0f-0000-4000-8000-000000000001', createdAt: '2026-12-03T12:00:00.000Z', type: 'speech', durationS: 62, wpm: 131, fillers: 2 }],
  diary: { '2026-12-02': { mood: 6, anxiety: 4, sleepHours: 7.5, exerciseMin: 20, note: '' } },
  riskFlags: [{ id: '0a1a1a1a-0000-4000-8000-000000000001', createdAt: '2026-12-01T10:05:00.000Z', reasons: ['test'] }],
});

describe.skipIf(!url)('sync against PostgreSQL with row-level security', () => {
  let pool: pg.Pool;
  beforeAll(async () => {
    pool = new pg.Pool({ connectionString: url });
    await pool.query(`delete from auth.users where id in ($1, $2)`, [U1, U2]);
    await pool.query(`insert into auth.users (id, email) values ($1, 'one@example.com'), ($2, 'two@example.com')`, [U1, U2]);
  });
  afterAll(async () => { await pool.query(`delete from auth.users where id in ($1, $2)`, [U1, U2]); await pool.end(); });

  it('uploads a full device state, restores it on a new device, and then has nothing to send', async () => {
    const db = pgDB(pool, U1);
    const first = await push(db, sample(), U1, {});
    expect(first.upserted).toBe(10); // one row in each of the 10 tables

    const { state, snapshot } = await pull(db, emptyState(), U1);
    expect(state.participantCode).toBe('P-ITEST1');
    expect(state.assessments[0].items).toEqual([2, 2, 1, 1, 1, 0, 0]);
    expect(state.ladder[0].tries[0].after).toBe(4);
    expect(state.diary['2026-12-02'].sleepHours).toBe(7.5);
    expect(state.practice[0].wpm).toBe(131);
    expect(state.riskFlags).toHaveLength(1);

    const again = await push(db, state, U1, snapshot);
    expect(again.upserted + again.deleted).toBe(0);
  });

  it('applies edits and deletions, keeps risk flags', async () => {
    const db = pgDB(pool, U1);
    const { state, snapshot } = await pull(db, emptyState(), U1);
    const edited: State = { ...state, taskLogs: { ...state.taskLogs, w1d2: { doneAt: '2026-12-04T10:00:00.000Z', before: 5, after: 2 } },
      ladder: [], riskFlags: [] };
    const r = await push(db, edited, U1, snapshot);
    expect(r.deleted).toBe(2); // ladder step + its try
    const back = await pull(db, emptyState(), U1);
    expect(Object.keys(back.state.taskLogs).sort()).toEqual(['w1d1', 'w1d2']);
    expect(back.state.ladder).toEqual([]);
    expect(back.state.riskFlags).toHaveLength(1);
  });

  it('keeps each participant\'s data separate', async () => {
    const db2 = pgDB(pool, U2);
    const { state } = await pull(db2, emptyState(), U2);
    expect(state.assessments).toEqual([]);
    expect(state.participantCode).toBeUndefined();
    // Writing rows that claim another user's id is refused by row-level security.
    await expect(push(db2, { ...sample(), participantCode: 'P-ITEST2' }, U1, {})).rejects.toThrow();
  });

  it('rejects out-of-range values with a clear error instead of storing them', async () => {
    const db = pgDB(pool, U1);
    const { state, snapshot } = await pull(db, emptyState(), U1);
    const bad = { ...state, diary: { '2026-12-05': { mood: 42, anxiety: 1, sleepHours: 7, exerciseMin: 0, note: '' } } };
    await expect(push(db, bad, U1, snapshot)).rejects.toThrow(/check constraint/);
  });
});
