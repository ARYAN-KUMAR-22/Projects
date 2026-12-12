import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { InstrumentId } from '../data/instruments';

export type Lang = 'en' | 'hi';

export interface Assessment {
  id: string;
  instrument: InstrumentId;
  items: number[];
  total: number;
  takenAt: string; // ISO timestamp
}
export interface TaskLog { doneAt: string; before?: number; after?: number; note?: string }
export interface Thought {
  id: string; createdAt: string; situation: string; thought: string; belief: number;
  evidenceFor: string; evidenceAgainst: string; balanced: string; beliefAfter: number;
}
export interface Prediction { id: string; createdAt: string; plan: string; prediction: string; likelihood: number; result: string; learned: string }
export interface LadderTry { id: string; at: string; before: number; after: number }
export interface LadderStep { id: string; situation: string; fear: number; tries: LadderTry[] }
export interface Practice { id: string; createdAt: string; type: 'speech' | 'eye' | 'breathing'; durationS: number; wpm?: number; fillers?: number; rounds?: number; comfort?: number }
export interface DiaryEntry { mood: number; anxiety: number; sleepHours: number; exerciseMin: number; note: string }
export interface RiskFlag { id: string; createdAt: string; reasons: string[] }

export interface State {
  version: 2;
  lang: Lang;
  consentAt?: string;
  advisorConsent?: boolean;
  participantCode?: string;
  startedAt?: string;
  /** Supabase user this device's data belongs to, once signed in. */
  ownerId?: string;
  assessments: Assessment[];
  taskLogs: Record<string, TaskLog>;
  thoughts: Thought[];
  predictions: Prediction[];
  ladder: LadderStep[];
  practice: Practice[];
  diary: Record<string, DiaryEntry>; // key: local YYYY-MM-DD
  riskFlags: RiskFlag[];
}

export const emptyState = (): State => ({
  version: 2, lang: 'en', assessments: [], taskLogs: {}, thoughts: [], predictions: [],
  ladder: [], practice: [], diary: {}, riskFlags: [],
});

const KEY = 'saathi.v1';

export const uid = (): string =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
      });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fixId = <T extends { id: string }>(x: T): T => (UUID.test(x.id) ? x : { ...x, id: uid() });

/** Upgrade data saved by earlier versions: database-ready ids, ids on ladder tries. */
export function migrate(raw: Partial<State> & Record<string, unknown>): State {
  const s = { ...emptyState(), ...raw } as State;
  return {
    ...s,
    version: 2,
    assessments: s.assessments.map(fixId),
    thoughts: s.thoughts.map(fixId),
    predictions: s.predictions.map(fixId),
    practice: s.practice.map(fixId),
    riskFlags: s.riskFlags.map(fixId),
    ladder: s.ladder.map(l => fixId({ ...l, tries: (l.tries ?? []).map(t => fixId({ ...t, id: (t as LadderTry).id ?? '' })) })),
  };
}

export function loadLocal(): State {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? migrate(JSON.parse(raw)) : emptyState();
  } catch { return emptyState(); }
}
function saveLocal(s: State) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ } }
function clearLocal() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const participantCode = () => {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return 'P-' + Array.from(bytes, b => A[b % A.length]).join('');
};

type Ctx = { s: State; set: (fn: (s: State) => State) => void; replace: (s: State) => void; reset: () => void };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(loadLocal);
  useEffect(() => { saveLocal(s); }, [s]);
  useEffect(() => { document.documentElement.lang = s.lang; }, [s.lang]);
  const set = useCallback((fn: (s: State) => State) => setS(prev => fn(prev)), []);
  const replace = useCallback((next: State) => setS(next), []);
  const reset = useCallback(() => { clearLocal(); setS(emptyState()); }, []);
  const value = useMemo(() => ({ s, set, replace, reset }), [s, set, replace, reset]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore(): Ctx {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside StoreProvider');
  return c;
}

/** Latest assessment of each instrument. */
export function latest(s: State, id: InstrumentId): Assessment | undefined {
  return [...s.assessments].reverse().find(a => a.instrument === id);
}

/** Current programme week (1–8) counted from the start date. */
export function currentWeek(s: State, now = new Date()): number {
  if (!s.startedAt) return 1;
  const days = Math.floor((now.getTime() - new Date(s.startedAt).getTime()) / 864e5);
  return Math.min(8, Math.max(1, Math.floor(days / 7) + 1));
}
