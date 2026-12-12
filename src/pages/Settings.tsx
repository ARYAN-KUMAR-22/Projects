import { useState } from 'react';
import { useStore, type Lang, type State } from '../lib/store';
import { useT } from '../lib/i18n';
import { Card } from '../ui';

/** One row per record, no names: the format the research dashboard exports. */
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

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Settings() {
  const { s, set, reset } = useStore();
  const t = useT();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <h1>{t('settings')}</h1>
      <Card>
        <h2>{t('language')}</h2>
        <div className="seg" role="group" aria-label={t('language')}>
          {(['en', 'hi'] as Lang[]).map(l => <button key={l} aria-pressed={s.lang === l} onClick={() => set(x => ({ ...x, lang: l }))}>{l === 'en' ? 'English' : 'हिन्दी'}</button>)}
        </div>
      </Card>
      <Card>
        <h2>Your data</h2>
        <p>Participant code: <b>{s.participantCode}</b>. Started {s.startedAt ? new Date(s.startedAt).toLocaleDateString() : '–'}.</p>
        <p className="muted">Exports contain your code, never your name.</p>
        <div className="row">
          <button onClick={() => download(`saathi-${s.participantCode}.csv`, toCSV(s), 'text/csv')}>Export CSV</button>
          <button onClick={() => download(`saathi-${s.participantCode}.json`, JSON.stringify(s, null, 2), 'application/json')}>Export JSON</button>
        </div>
      </Card>
      <Card className="warn">
        <h2>Delete everything</h2>
        <p>Removes all answers, logs and diary entries from this device. This cannot be undone.</p>
        {!confirm ? <button onClick={() => setConfirm(true)}>Delete my data</button>
          : <div className="row"><button className="danger" onClick={() => { reset(); location.hash = ''; }}>Yes, delete</button><button className="ghost" onClick={() => setConfirm(false)}>Cancel</button></div>}
      </Card>
    </>
  );
}
