import { useState } from 'react';
import { useCloud } from '../lib/cloud';
import { useStore, type Lang, type State } from '../lib/store';
import { useT } from '../lib/i18n';
import { Card } from '../ui';

/** One row per record, no names: the same shape as the research export. */
export function toCSV(s: State): string {
  const code = s.participantCode ?? '';
  const rows: (string | number)[][] = [['participant', 'kind', 'date', 'key', 'value1', 'value2', 'value3']];
  s.assessments.forEach(a => rows.push([code, 'assessment', a.takenAt, a.instrument, a.total, a.items.join('|'), '']));
  Object.entries(s.taskLogs).forEach(([k, l]) => rows.push([code, 'task', l.doneAt, k, l.before ?? '', l.after ?? '', '']));
  Object.entries(s.diary).forEach(([d, e]) => rows.push([code, 'diary', d, '', e.mood, e.anxiety, `${e.sleepHours}h/${e.exerciseMin}min`]));
  s.practice.forEach(p => rows.push([code, 'practice', p.createdAt, p.type, p.wpm ?? p.rounds ?? '', p.fillers ?? p.comfort ?? '', p.durationS]));
  s.ladder.forEach(l => l.tries.forEach(t => rows.push([code, 'ladder', t.at, String(l.fear), t.before, t.after, ''])));
  s.riskFlags.forEach(r => rows.push([code, 'risk', r.createdAt, r.reasons.join('; '), '', '', '']));
  const esc = (v: string | number) => { const x = String(v); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
  return rows.map(r => r.map(esc).join(',')).join('\n');
}

export function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Settings() {
  const { s, set, reset } = useStore();
  const cloud = useCloud();
  const t = useT();
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  return (
    <>
      <h1>{t('settings')}</h1>
      <Card>
        <h2>{t('language')}</h2>
        <div className="seg" role="group" aria-label={t('language')}>
          {(['en', 'hi'] as Lang[]).map(l => <button key={l} aria-pressed={s.lang === l} onClick={() => set(x => ({ ...x, lang: l }))}>{l === 'en' ? 'English' : 'हिन्दी'}</button>)}
        </div>
      </Card>

      {cloud.enabled && cloud.session && (
        <Card>
          <h2>Account</h2>
          <p>Signed in as <b>{cloud.session.user.email}</b>.</p>
          <p className="muted">{cloud.lastSynced ? `Last saved to your account at ${new Date(cloud.lastSynced).toLocaleTimeString()}.` : 'Not saved to your account yet.'}
            {cloud.error && <> <span className="error">{cloud.error}</span></>}</p>
          <label className="check">
            <input type="checkbox" checked={!!s.advisorConsent} onChange={e => set(x => ({ ...x, advisorConsent: e.target.checked }))} />
            <span>The study's clinical advisor may contact me if my answers suggest I need support</span>
          </label>
          <div className="row">
            <button onClick={cloud.syncNow}>Save now</button>
            <button className="ghost" onClick={cloud.signOut}>Sign out</button>
            {cloud.researcher && <a className="btn" href="#research">Research dashboard</a>}
          </div>
          <p className="muted small">Signing out removes your data from this device. It stays safe in your account.</p>
        </Card>
      )}

      <Card>
        <h2>Your data</h2>
        <p>Participant code: <b>{s.participantCode}</b>. Started {s.startedAt ? new Date(s.startedAt).toLocaleDateString() : '–'}.</p>
        <p className="muted">Exports contain your code, never your name or email.</p>
        <div className="row">
          <button onClick={() => download(`saathi-${s.participantCode}.csv`, toCSV(s), 'text/csv')}>Export CSV</button>
          <button onClick={() => download(`saathi-${s.participantCode}.json`, JSON.stringify(s, null, 2), 'application/json')}>Export JSON</button>
          <a className="btn" href="#feedback">Usability feedback</a>
        </div>
      </Card>

      <Card className="warn">
        <h2>{cloud.session ? 'Leave the study and delete everything' : 'Delete everything'}</h2>
        <p>{cloud.session
          ? 'Deletes all your answers, logs and diary entries from your account and this device, then signs you out. This cannot be undone. To also close the login itself, contact the study team.'
          : 'Removes all answers, logs and diary entries from this device. This cannot be undone.'}</p>
        {!confirm ? <button onClick={() => setConfirm(true)}>Delete my data</button>
          : <div className="row">
              <button className="danger" disabled={busy} onClick={async () => {
                setBusy(true); setErr('');
                try { if (cloud.session) await cloud.withdraw(); else reset(); location.hash = ''; }
                catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
                finally { setBusy(false); }
              }}>{busy ? 'Deleting…' : 'Yes, delete'}</button>
              <button className="ghost" onClick={() => setConfirm(false)}>Cancel</button>
            </div>}
        {err && <p className="error" role="alert">Could not delete: {err}. Check your connection and try again.</p>}
      </Card>
    </>
  );
}
