import { useEffect, useState } from 'react';
import { INSTRUMENTS, type InstrumentId } from '../data/instruments';
import { useCloud } from '../lib/cloud';
import { supabase } from '../lib/supabase';
import { susScore } from '../lib/scoring';
import { Card } from '../ui';
import { download } from './Settings';

interface Eng { participant_code: string; started_at: string; tasks_done: number; diary_days: number; practice_sessions: number; risk_flags: number; last_active: string | null }
interface Ass { participant_code: string; instrument: InstrumentId; total: number; item_scores: number[]; taken_at: string }
interface Flag { id: string; participant_code: string; reasons: string[]; created_at: string; advisor_alert_consent: boolean }

const csv = (rows: Record<string, unknown>[]) => {
  if (!rows.length) return '';
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => { const x = Array.isArray(v) ? v.join('|') : String(v ?? ''); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
  return [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\n');
};
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

/** Researcher dashboard. Data comes only from the research_* functions, which check the role on the server. */
export default function Research() {
  const cloud = useCloud();
  const [eng, setEng] = useState<Eng[]>([]);
  const [ass, setAss] = useState<Ass[]>([]);
  const [flags, setFlags] = useState<Flag[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!supabase) return;
    setLoading(true);
    const [e, a, f] = await Promise.all([
      supabase.rpc('research_engagement'), supabase.rpc('research_assessments'), supabase.rpc('research_open_risk_flags'),
    ]);
    const firstErr = e.error ?? a.error ?? f.error;
    if (firstErr) setErr(firstErr.message);
    else { setEng(e.data as Eng[]); setAss(a.data as Ass[]); setFlags(f.data as Flag[]); setErr(''); }
    setLoading(false);
  };
  useEffect(() => { if (cloud.researcher) load(); }, [cloud.researcher]);

  if (!cloud.researcher) return <Card><h1>Researchers only</h1><p>This page is for the study team. Ask the project lead to add your account to the researchers list.</p></Card>;

  const week = Date.now() - 7 * 864e5;
  const active7 = eng.filter(e => e.last_active && new Date(e.last_active).getTime() > week).length;
  const pre = (id: InstrumentId) => {
    const by = new Map<string, Ass[]>();
    ass.filter(a => a.instrument === id).forEach(a => by.set(a.participant_code, [...(by.get(a.participant_code) ?? []), a]));
    const pairs = [...by.values()].filter(l => l.length >= 2).map(l => [l[0].total, l[l.length - 1].total]);
    return { n: pairs.length, before: mean(pairs.map(p => p[0])), after: mean(pairs.map(p => p[1])) };
  };
  const sus = ass.filter(a => a.instrument === 'sus').map(a => susScore(a.item_scores));

  return (
    <>
      <h1>Research dashboard</h1>
      <p className="muted">Participant codes only. No emails or free-text notes are available here.</p>
      {err && <p className="error">{err}</p>}
      {loading && <p className="muted">Loading…</p>}
      <div className="grid3">
        <Card><p className="kpi">{eng.length}</p><p className="muted">participants</p></Card>
        <Card><p className="kpi">{active7}</p><p className="muted">active in the last 7 days</p></Card>
        <Card><p className="kpi" style={{ color: flags.length ? 'var(--coral)' : undefined }}>{flags.length}</p><p className="muted">open risk flags</p></Card>
      </div>

      {flags.length > 0 && (
        <Card className="warn">
          <h2>Open risk flags</h2>
          <p className="small">Follow the safety protocol: contact within 24 hours where the participant consented to advisor alerts.</p>
          <table className="tbl"><thead><tr><th>Code</th><th>When</th><th>Reason</th><th>Alert consent</th><th></th></tr></thead>
            <tbody>{flags.map(f => (
              <tr key={f.id}><td>{f.participant_code}</td><td>{new Date(f.created_at).toLocaleString()}</td><td>{f.reasons.join('; ')}</td>
                <td>{f.advisor_alert_consent ? 'Yes' : 'No'}</td>
                <td><button onClick={async () => { await supabase!.rpc('research_mark_flag_handled', { flag: f.id }); load(); }}>Mark handled</button></td></tr>
            ))}</tbody></table>
        </Card>
      )}

      <Card>
        <h2>Change in scores (first vs. latest, participants with 2+ check-ins)</h2>
        <table className="tbl"><thead><tr><th>Measure</th><th>n</th><th>First</th><th>Latest</th><th>Change</th></tr></thead>
          <tbody>{(['social', 'comm', 'gad7', 'phq9'] as InstrumentId[]).map(id => { const p = pre(id); return (
            <tr key={id}><td>{INSTRUMENTS[id].short}</td><td>{p.n}</td><td>{p.n ? p.before.toFixed(1) : '–'}</td><td>{p.n ? p.after.toFixed(1) : '–'}</td>
              <td>{p.n ? (p.after - p.before).toFixed(1) : '–'}</td></tr>); })}
            <tr><td>SUS (usability)</td><td>{sus.length}</td><td colSpan={3}>{sus.length ? `mean ${mean(sus).toFixed(1)} (target 68+)` : '–'}</td></tr>
          </tbody></table>
        <p className="muted small">Descriptive only. Run the paired tests from the analysis plan on the exported data.</p>
      </Card>

      <Card>
        <h2>Engagement</h2>
        <div className="scroll">
          <table className="tbl"><thead><tr><th>Code</th><th>Started</th><th>Steps done</th><th>Diary days</th><th>Practice</th><th>Last active</th></tr></thead>
            <tbody>{eng.map(e => (
              <tr key={e.participant_code}><td>{e.participant_code}</td><td>{e.started_at.slice(0, 10)}</td><td>{e.tasks_done}/56</td>
                <td>{e.diary_days}</td><td>{e.practice_sessions}</td><td>{e.last_active ? e.last_active.slice(0, 10) : '–'}</td></tr>
            ))}</tbody></table>
        </div>
        <div className="row">
          <button onClick={() => download('saathi-engagement.csv', csv(eng as never), 'text/csv')}>Export engagement CSV</button>
          <button onClick={() => download('saathi-assessments.csv', csv(ass as never), 'text/csv')}>Export assessments CSV</button>
          <button className="ghost" onClick={load}>Refresh</button>
        </div>
      </Card>
    </>
  );
}
