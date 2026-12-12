import { describe, expect, it } from 'vitest';
import { emptyState, migrate, type State } from './store';
import { pull, push, type DB, type Row, type Snapshot } from './sync';

const U = '11111111-1111-4111-8111-111111111111';

/** In-memory stand-in for Supabase that behaves like the real tables. */
function fakeDB(keys: Record<string, string[]> = {}): DB & { t: Record<string, Row[]>; calls: string[] } {
  const t: Record<string, Row[]> = {};
  const calls: string[] = [];
  const k = (table: string, r: Row) => (keys[table] ?? ['id']).map(c => String(r[c])).join('|');
  return {
    t, calls,
    async upsert(table, rows, onConflict, ignore) {
      calls.push(`upsert ${table} ${rows.length}`);
      keys[table] = onConflict.split(',');
      const list = (t[table] ??= []);
      for (const r of rows) {
        const i = list.findIndex(x => k(table, x) === k(table, r));
        if (i < 0) list.push({ ...r });
        else if (!ignore) list[i] = { ...r };
      }
    },
    async remove(table, match) {
      calls.push(`delete ${table}`);
      t[table] = (t[table] ?? []).filter(r => !Object.entries(match).every(([c, v]) => String(r[c]) === String(v)));
    },
    async selectAll(table) { return (t[table] ?? []).map(r => ({ ...r })); },
  };
}

const withData = (): State => ({
  ...emptyState(),
  consentAt: '2026-12-01T10:00:00.000Z', participantCode: 'P-ABCDEF', startedAt: '2026-12-01T10:00:00.000Z',
  assessments: [{ id: 'a1a1a1a1-0000-4000-8000-000000000001', instrument: 'gad7', items: [1, 1, 1, 1, 1, 1, 1], total: 7, takenAt: '2026-12-01T10:05:00.000Z' }],
  taskLogs: { w1d1: { doneAt: '2026-12-02T10:00:00.000Z', before: 6, after: 3 } },
  diary: { '2026-12-02': { mood: 6, anxiety: 4, sleepHours: 7.5, exerciseMin: 20, note: '' } },
  ladder: [{ id: 'b1b1b1b1-0000-4000-8000-000000000001', situation: 'Ask in class', fear: 50,
    tries: [{ id: 'c1c1c1c1-0000-4000-8000-000000000001', at: '2026-12-03T10:00:00.000Z', before: 6, after: 4 }] }],
  riskFlags: [{ id: 'd1d1d1d1-0000-4000-8000-000000000001', createdAt: '2026-12-01T10:05:00.000Z', reasons: ['x'] }],
});

describe('push', () => {
  it('uploads everything the first time, participant row first', async () => {
    const db = fakeDB();
    const r = await push(db, withData(), U, {});
    expect(db.calls[0]).toBe('upsert participants 1');
    expect(db.t.assessments).toHaveLength(1);
    expect(db.t.task_logs[0]).toMatchObject({ user_id: U, task_id: 'w1d1', anxiety_after: 3 });
    expect(db.t.ladder_tries[0]).toMatchObject({ step_id: 'b1b1b1b1-0000-4000-8000-000000000001' });
    expect(r.upserted).toBe(7);
  });

  it('sends nothing when nothing changed', async () => {
    const db = fakeDB();
    const s = withData();
    const first = await push(db, s, U, {});
    db.calls.length = 0;
    const second = await push(db, s, U, first.snapshot);
    expect(db.calls).toEqual([]);
    expect(second.upserted + second.deleted).toBe(0);
  });

  it('sends only changed rows and deletes removed ones', async () => {
    const db = fakeDB();
    const s = withData();
    const { snapshot } = await push(db, s, U, {});
    db.calls.length = 0;
    const s2: State = { ...s, taskLogs: { w1d1: { ...s.taskLogs.w1d1, note: 'went fine' } }, ladder: [] };
    const r = await push(db, s2, U, snapshot);
    expect(db.calls).toContain('upsert task_logs 1');
    expect(db.calls).toContain('delete fear_ladder');
    expect(db.calls).toContain('delete ladder_tries');
    expect(db.calls.some(c => c.startsWith('upsert assessments'))).toBe(false);
    expect(r.deleted).toBe(2);
  });

  it('never deletes or rewrites risk flags', async () => {
    const db = fakeDB();
    const s = withData();
    const { snapshot } = await push(db, s, U, {});
    db.calls.length = 0;
    await push(db, { ...s, riskFlags: [] }, U, snapshot);
    expect(db.calls.filter(c => c.includes('risk_flags'))).toEqual([]);
    expect(db.t.risk_flags).toHaveLength(1);
  });

  it('keeps the old snapshot when a table fails, so the change is retried', async () => {
    const db = fakeDB();
    db.upsert = async () => { throw new Error('offline'); };
    const snap: Snapshot = {};
    await expect(push(db, withData(), U, snap)).rejects.toThrow('offline');
    expect(snap).toEqual({});
  });
});

describe('pull', () => {
  it('restores a device from the server', async () => {
    const db = fakeDB();
    await push(db, withData(), U, {});
    const { state, snapshot } = await pull(db, emptyState(), U);
    expect(state.participantCode).toBe('P-ABCDEF');
    expect(state.assessments[0].total).toBe(7);
    expect(state.ladder[0].tries).toHaveLength(1);
    expect(state.diary['2026-12-02'].sleepHours).toBe(7.5);
    expect(state.ownerId).toBe(U);
    db.calls.length = 0;
    await push(db, state, U, snapshot);
    expect(db.calls).toEqual([]);
  });

  it('keeps rows made offline on this device and uploads them next', async () => {
    const db = fakeDB();
    await push(db, withData(), U, {});
    const local = { ...withData(), taskLogs: { ...withData().taskLogs, w1d2: { doneAt: '2026-12-04T10:00:00.000Z' } } };
    const { state, snapshot } = await pull(db, local, U);
    expect(Object.keys(state.taskLogs).sort()).toEqual(['w1d1', 'w1d2']);
    db.calls.length = 0;
    await push(db, state, U, snapshot);
    expect(db.calls).toEqual(['upsert task_logs 1']);
  });

  it('uploads the participant row when the server has none yet', async () => {
    const db = fakeDB();
    const { state, snapshot } = await pull(db, withData(), U);
    await push(db, state, U, snapshot);
    expect(db.t.participants).toHaveLength(1);
  });
});

describe('migrate', () => {
  it('gives old short ids and ladder tries proper UUIDs', () => {
    const s = migrate({ assessments: [{ id: 'abc', instrument: 'gad7', items: [], total: 0, takenAt: '' }],
      ladder: [{ id: 'x', situation: 's', fear: 10, tries: [{ at: 't', before: 1, after: 1 } as never] }] });
    expect(s.assessments[0].id).toMatch(/^[0-9a-f-]{36}$/);
    expect(s.ladder[0].id).toMatch(/^[0-9a-f-]{36}$/);
    expect(s.ladder[0].tries[0].id).toMatch(/^[0-9a-f-]{36}$/);
    expect(s.version).toBe(2);
  });
});
