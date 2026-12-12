import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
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
export interface LadderStep { id: string; situation: string; fear: number; tries: { at: string; before: number; after: number }[] }
export interface Practice { id: string; createdAt: string; type: 'speech' | 'eye' | 'breathing'; durationS: number; wpm?: number; fillers?: number; rounds?: number; comfort?: number }
export interface DiaryEntry { mood: number; anxiety: number; sleepHours: number; exerciseMin: number; note: string }
export interface RiskFlag { id: string; createdAt: string; reasons: string[] }

export interface State {
  version: 1;
  lang: Lang;
  consentAt?: string;
  participantCode?: string;
  startedAt?: string;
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
  version: 1, lang: 'en', assessments: [], taskLogs: {}, thoughts: [], predictions: [],
  ladder: [], practice: [], diary: {}, riskFlags: [],
});

const KEY = 'saathi.v1';

/**
 * Storage backend. The pilot build swaps LocalBackend for a Supabase backend
 * (see supabase/schema.sql) that writes the same records under the participant code.
 */
export interface Backend { load(): State; save(s: State): void; clear(): void }

export const LocalBackend: Backend = {
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...emptyState(), ...JSON.parse(raw) } : emptyState();
    } catch { return emptyState(); }
  },
  save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable */ } },
  clear() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } },
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const participantCode = () => 'P-' + Math.random().toString(36).slice(2, 7).toUpperCase();

type Ctx = { s: State; set: (fn: (s: State) => State) => void; reset: () => void };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children, backend = LocalBackend }: { children: ReactNode; backend?: Backend }) {
  const [s, setS] = useState<State>(() => backend.load());
  useEffect(() => { backend.save(s); }, [s, backend]);
  useEffect(() => { document.documentElement.lang = s.lang; }, [s.lang]);
  const set = (fn: (s: State) => State) => setS(prev => fn(prev));
  const reset = () => { backend.clear(); setS(emptyState()); };
  return <StoreCtx.Provider value={{ s, set, reset }}>{children}</StoreCtx.Provider>;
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
