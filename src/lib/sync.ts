// Offline-first sync between the local state and Supabase.
//
// The app always reads and writes the local state. After each change, push() compares
// every table's rows with a snapshot of what the server last confirmed, then upserts
// changed rows and deletes removed ones. pull() merges server rows into local state at
// sign-in (server wins for the same key; rows only on this device are uploaded).
// The DB interface keeps this file free of network code, so it is unit-tested with a fake.

import type { State } from './store';

export type Row = Record<string, unknown>;

export interface DB {
  /** insert-or-update on the given conflict columns; ignoreDuplicates = insert-only. */
  upsert(table: string, rows: Row[], onConflict: string, ignoreDuplicates: boolean): Promise<void>;
  remove(table: string, match: Row): Promise<void>;
  selectAll(table: string): Promise<Row[]>;
}

interface Collection {
  table: string;
  keyCols: string[];
  /** Rows may only be inserted, never changed or deleted by the client (risk flags). */
  appendOnly?: boolean;
  toRows(s: State, userId: string): Row[];
  apply(s: State, rows: Row[]): State;
}

const n = (v: unknown) => (v === null || v === undefined ? undefined : Number(v));
const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));

export const COLLECTIONS: Collection[] = [
  {
    table: 'participants', keyCols: ['id'],
    toRows: (s, u) => (s.consentAt && s.participantCode ? [{
      id: u, participant_code: s.participantCode, language: s.lang, consent_at: s.consentAt,
      advisor_alert_consent: !!s.advisorConsent, started_at: s.startedAt ?? s.consentAt,
    }] : []),
    apply: (s, rows) => {
      const p = rows[0];
      return p ? { ...s, participantCode: str(p.participant_code), lang: p.language === 'hi' ? 'hi' : 'en',
        consentAt: str(p.consent_at), advisorConsent: !!p.advisor_alert_consent, startedAt: str(p.started_at) } : s;
    },
  },
  {
    table: 'assessments', keyCols: ['id'],
    toRows: (s, u) => s.assessments.map(a => ({ id: a.id, user_id: u, instrument: a.instrument, item_scores: a.items, total: a.total, taken_at: a.takenAt })),
    apply: (s, rows) => ({ ...s, assessments: rows.map(r => ({
      id: str(r.id), instrument: r.instrument as State['assessments'][number]['instrument'],
      items: (r.item_scores as number[]).map(Number), total: Number(r.total), takenAt: str(r.taken_at),
    })).sort((a, b) => a.takenAt.localeCompare(b.takenAt)) }),
  },
  {
    table: 'task_logs', keyCols: ['user_id', 'task_id'],
    toRows: (s, u) => Object.entries(s.taskLogs).map(([k, l]) => ({
      user_id: u, task_id: k, done_at: l.doneAt, anxiety_before: l.before ?? null, anxiety_after: l.after ?? null, note: l.note ?? null,
    })),
    apply: (s, rows) => ({ ...s, taskLogs: Object.fromEntries(rows.map(r => [str(r.task_id), {
      doneAt: str(r.done_at), before: n(r.anxiety_before), after: n(r.anxiety_after), note: r.note == null ? undefined : str(r.note),
    }])) }),
  },
  {
    table: 'thought_records', keyCols: ['id'],
    toRows: (s, u) => s.thoughts.map(t => ({
      id: t.id, user_id: u, situation: t.situation, thought: t.thought, belief_pct: t.belief, evidence_for: t.evidenceFor,
      evidence_against: t.evidenceAgainst, balanced_thought: t.balanced, belief_after_pct: t.beliefAfter, created_at: t.createdAt,
    })),
    apply: (s, rows) => ({ ...s, thoughts: rows.map(r => ({
      id: str(r.id), createdAt: str(r.created_at), situation: str(r.situation), thought: str(r.thought), belief: Number(r.belief_pct ?? 0),
      evidenceFor: str(r.evidence_for), evidenceAgainst: str(r.evidence_against), balanced: str(r.balanced_thought), beliefAfter: Number(r.belief_after_pct ?? 0),
    })).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) }),
  },
  {
    table: 'predictions', keyCols: ['id'],
    toRows: (s, u) => s.predictions.map(p => ({
      id: p.id, user_id: u, plan: p.plan, prediction: p.prediction, likelihood_pct: p.likelihood, result: p.result, learned: p.learned, created_at: p.createdAt,
    })),
    apply: (s, rows) => ({ ...s, predictions: rows.map(r => ({
      id: str(r.id), createdAt: str(r.created_at), plan: str(r.plan), prediction: str(r.prediction),
      likelihood: Number(r.likelihood_pct ?? 0), result: str(r.result), learned: str(r.learned),
    })).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) }),
  },
  {
    table: 'fear_ladder', keyCols: ['id'],
    toRows: (s, u) => s.ladder.map(l => ({ id: l.id, user_id: u, situation: l.situation, fear: l.fear })),
    apply: (s, rows) => {
      const old = new Map(s.ladder.map(l => [l.id, l.tries]));
      return { ...s, ladder: rows.map(r => ({ id: str(r.id), situation: str(r.situation), fear: Number(r.fear), tries: old.get(str(r.id)) ?? [] })) };
    },
  },
  {
    table: 'ladder_tries', keyCols: ['id'],
    toRows: (s, u) => s.ladder.flatMap(l => l.tries.map(t => ({
      id: t.id, step_id: l.id, user_id: u, tried_at: t.at, anxiety_before: t.before, anxiety_after: t.after,
    }))),
    apply: (s, rows) => ({ ...s, ladder: s.ladder.map(l => ({ ...l, tries: rows.filter(r => r.step_id === l.id)
      .map(r => ({ id: str(r.id), at: str(r.tried_at), before: Number(r.anxiety_before), after: Number(r.anxiety_after) }))
      .sort((a, b) => a.at.localeCompare(b.at)) })) }),
  },
  {
    table: 'practice_sessions', keyCols: ['id'],
    toRows: (s, u) => s.practice.map(p => ({
      id: p.id, user_id: u, type: p.type, duration_s: p.durationS, wpm: p.wpm ?? null, filler_count: p.fillers ?? null,
      rounds: p.rounds ?? null, comfort: p.comfort ?? null, created_at: p.createdAt,
    })),
    apply: (s, rows) => ({ ...s, practice: rows.map(r => ({
      id: str(r.id), createdAt: str(r.created_at), type: r.type as 'speech' | 'eye' | 'breathing', durationS: Number(r.duration_s),
      wpm: n(r.wpm), fillers: n(r.filler_count), rounds: n(r.rounds), comfort: n(r.comfort),
    })).sort((a, b) => a.createdAt.localeCompare(b.createdAt)) }),
  },
  {
    table: 'daily_diary', keyCols: ['user_id', 'date'],
    toRows: (s, u) => Object.entries(s.diary).map(([d, e]) => ({
      user_id: u, date: d, mood: e.mood, anxiety: e.anxiety, sleep_hours: e.sleepHours, exercise_min: e.exerciseMin, note: e.note,
    })),
    apply: (s, rows) => ({ ...s, diary: Object.fromEntries(rows.map(r => [str(r.date).slice(0, 10), {
      mood: Number(r.mood), anxiety: Number(r.anxiety), sleepHours: Number(r.sleep_hours ?? 0), exerciseMin: Number(r.exercise_min ?? 0), note: str(r.note),
    }])) }),
  },
  {
    table: 'risk_flags', keyCols: ['id'], appendOnly: true,
    toRows: (s, u) => s.riskFlags.map(r => ({ id: r.id, user_id: u, reasons: r.reasons, created_at: r.createdAt })),
    apply: (s, rows) => ({ ...s, riskFlags: rows.map(r => ({ id: str(r.id), createdAt: str(r.created_at), reasons: (r.reasons as string[]) ?? [] })) }),
  },
];

/** What the server last confirmed: table -> key -> row JSON. */
export type Snapshot = Record<string, Record<string, string>>;

const keyOf = (c: Collection, r: Row) => c.keyCols.map(k => String(r[k])).join('|');
const comparable = (r: Row) => JSON.stringify(Object.keys(r).sort().map(k => [k, r[k]]));

export interface PushResult { upserted: number; deleted: number; snapshot: Snapshot }

/** Send local changes since the snapshot. Tables go in dependency order; a failure stops the push. */
export async function push(db: DB, s: State, userId: string, snap: Snapshot): Promise<PushResult> {
  const next: Snapshot = { ...snap };
  let upserted = 0, deleted = 0;
  for (const c of COLLECTIONS) {
    const prev = snap[c.table] ?? {};
    const rows = c.toRows(s, userId);
    const now: Record<string, string> = {};
    const changed: Row[] = [];
    for (const r of rows) {
      const k = keyOf(c, r), j = comparable(r);
      now[k] = j;
      if (prev[k] !== j && !(c.appendOnly && k in prev)) changed.push(r);
    }
    if (changed.length) {
      await db.upsert(c.table, changed, c.keyCols.join(','), !!c.appendOnly);
      upserted += changed.length;
    }
    if (!c.appendOnly) {
      for (const k of Object.keys(prev)) {
        if (k in now) continue;
        const vals = k.split('|');
        await db.remove(c.table, Object.fromEntries(c.keyCols.map((col, i) => [col, vals[i]])));
        deleted++;
      }
    }
    next[c.table] = c.appendOnly ? { ...prev, ...now } : now;
  }
  return { upserted, deleted, snapshot: next };
}

/**
 * Merge server data into local state. Server rows win; rows that exist only on this
 * device are kept (and uploaded by the next push). Returns the merged state and the
 * snapshot of what the server holds.
 */
export async function pull(db: DB, s: State, userId: string): Promise<{ state: State; snapshot: Snapshot }> {
  let state = s;
  const snapshot: Snapshot = {};
  for (const c of COLLECTIONS) {
    const server = await db.selectAll(c.table);
    const local = c.toRows(s, userId);
    const merged = new Map<string, Row>();
    for (const r of local) merged.set(keyOf(c, r), r);
    snapshot[c.table] = {};
    for (const r of server) {
      const norm = Object.fromEntries(Object.keys(r).map(k => [k, r[k]]));
      merged.set(keyOf(c, norm), norm);
    }
    // Snapshot holds the server version converted back through the app model, so an
    // unchanged row compares equal on the next push even if the server adds columns.
    if (server.length) {
      const serverState = c.apply(state, server);
      for (const r of c.toRows(serverState, userId)) snapshot[c.table][keyOf(c, r)] = comparable(r);
    }
    if (server.length || local.length) state = c.apply(state, [...merged.values()]);
  }
  return { state: { ...state, ownerId: userId }, snapshot };
}
