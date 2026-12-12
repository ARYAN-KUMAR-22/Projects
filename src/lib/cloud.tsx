import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { emptyState, useStore } from './store';
import { supabase, supabaseDB } from './supabase';
import { pull, push, type Snapshot } from './sync';

export type SyncStatus = 'local' | 'signed-out' | 'loading' | 'syncing' | 'synced' | 'offline' | 'error';

interface Cloud {
  enabled: boolean;
  session: Session | null;
  ready: boolean; // auth state known
  status: SyncStatus;
  error: string;
  lastSynced: string | null;
  researcher: boolean;
  syncNow: () => void;
  signOut: () => Promise<void>;
  withdraw: () => Promise<void>;
}

const CloudCtx = createContext<Cloud | null>(null);
const snapKey = (u: string) => `saathi.snapshot.${u}`;
const loadSnap = (u: string): Snapshot => { try { return JSON.parse(localStorage.getItem(snapKey(u)) ?? '{}'); } catch { return {}; } };
const saveSnap = (u: string, s: Snapshot) => { try { localStorage.setItem(snapKey(u), JSON.stringify(s)); } catch { /* ignore */ } };
const dropSnap = (u: string) => { try { localStorage.removeItem(snapKey(u)); } catch { /* ignore */ } };

export function CloudProvider({ children }: { children: ReactNode }) {
  const { s, replace, reset } = useStore();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!supabase);
  const [status, setStatus] = useState<SyncStatus>(supabase ? 'signed-out' : 'local');
  const [error, setError] = useState('');
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [researcher, setResearcher] = useState(false);
  const [pulledFor, setPulledFor] = useState<string | null>(null);
  const [retryPull, setRetryPull] = useState(0);
  const stateRef = useRef(s);
  stateRef.current = s;
  const busy = useRef(false);
  const again = useRef(false);

  // Auth state.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, sess) => { setSession(sess); setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  // First load for a signed-in user: merge server data into this device.
  const pulling = useRef<string | null>(null);
  useEffect(() => {
    if (!supabase || !userId || pulledFor === userId || !s.consentAt || pulling.current === userId) return;
    pulling.current = userId;
    (async () => {
      setStatus('loading');
      try {
        let local = stateRef.current;
        // Data on this device belongs to a different account: start clean for this one.
        if (local.ownerId && local.ownerId !== userId) local = { ...emptyState(), lang: local.lang, consentAt: local.consentAt, advisorConsent: local.advisorConsent, participantCode: local.participantCode, startedAt: local.startedAt };
        const db = supabaseDB(supabase!);
        const { state, snapshot } = await pull(db, local, userId);
        saveSnap(userId, snapshot);
        replace(state);
        stateRef.current = state;
        const res = await push(db, state, userId, snapshot);
        saveSnap(userId, res.snapshot);
        const { data } = await supabase!.rpc('is_researcher');
        setResearcher(data === true);
        setPulledFor(userId);
        setStatus('synced'); setError(''); setLastSynced(new Date().toISOString());
      } catch (e) {
        setStatus(navigator.onLine ? 'error' : 'offline');
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        pulling.current = null;
      }
    })();
  }, [userId, pulledFor, replace, s.consentAt, retryPull]);

  const runPush = useCallback(async () => {
    if (!supabase || !userId || pulledFor !== userId) return;
    if (busy.current) { again.current = true; return; }
    busy.current = true;
    setStatus('syncing');
    try {
      do {
        again.current = false;
        const res = await push(supabaseDB(supabase), stateRef.current, userId, loadSnap(userId));
        saveSnap(userId, res.snapshot);
      } while (again.current);
      setStatus('synced'); setError(''); setLastSynced(new Date().toISOString());
    } catch (e) {
      setStatus(navigator.onLine ? 'error' : 'offline');
      setError(e instanceof Error ? e.message : String(e));
    } finally { busy.current = false; }
  }, [userId, pulledFor]);

  // Push shortly after every change.
  useEffect(() => {
    if (!userId || pulledFor !== userId) return;
    const t = setTimeout(runPush, 1200);
    return () => clearTimeout(t);
  }, [s, userId, pulledFor, runPush]);

  // Before the first successful load, "sync" means retry the load; afterwards it pushes.
  const syncNow = useCallback(() => {
    if (userId && pulledFor !== userId) setRetryPull(n => n + 1); else runPush();
  }, [userId, pulledFor, runPush]);

  // Retry when the connection comes back, and every minute after an error.
  useEffect(() => {
    const on = () => syncNow();
    addEventListener('online', on);
    const t = status === 'error' || status === 'offline' ? setInterval(syncNow, 60_000) : undefined;
    return () => { removeEventListener('online', on); if (t) clearInterval(t); };
  }, [syncNow, status]);

  const signOut = async () => {
    if (!supabase) return;
    if (userId) dropSnap(userId);
    await supabase.auth.signOut();
    setPulledFor(null); setResearcher(false);
    reset(); // a shared phone must not keep the previous person's answers
    setStatus('signed-out');
  };

  const withdraw = async () => {
    if (!supabase || !userId) { reset(); return; }
    const { error: err } = await supabase.from('participants').delete().eq('id', userId);
    if (err) throw new Error(err.message);
    await signOut();
  };

  const value: Cloud = {
    enabled: !!supabase, session, ready, status: supabase && !userId ? 'signed-out' : status,
    error, lastSynced, researcher, syncNow, signOut, withdraw,
  };
  return <CloudCtx.Provider value={value}>{children}</CloudCtx.Provider>;
}

export function useCloud(): Cloud {
  const c = useContext(CloudCtx);
  if (!c) throw new Error('useCloud outside CloudProvider');
  return c;
}
