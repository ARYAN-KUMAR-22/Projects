import { useState } from 'react';
import { today, useStore, type DiaryEntry } from '../lib/store';
import { Card, Field, Rating } from '../ui';

export default function Diary() {
  const { s, set } = useStore();
  const d = today();
  const [e, setE] = useState<DiaryEntry>(s.diary[d] ?? { mood: 5, anxiety: 5, sleepHours: 7, exerciseMin: 0, note: '' });
  const [saved, setSaved] = useState(false);
  const recent = Object.keys(s.diary).sort().reverse().slice(0, 7);
  return (
    <>
      <h1>Daily diary</h1>
      <p>One minute each evening. Rating feelings in the moment is more accurate than remembering them later.</p>
      <Card>
        <h2>{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        <Rating id="mood" label="Mood today (0 very low, 10 great)" value={e.mood} onChange={v => setE({ ...e, mood: v })} />
        <Rating id="anx" label="Social nervousness today (0 none, 10 extreme)" value={e.anxiety} onChange={v => setE({ ...e, anxiety: v })} />
        <div className="grid2 tightgrid">
          <div className="field"><label htmlFor="sleep">Sleep last night (hours)</label>
            <input id="sleep" type="number" min={0} max={16} step={0.5} value={e.sleepHours} onChange={x => setE({ ...e, sleepHours: Number(x.target.value) })} /></div>
          <div className="field"><label htmlFor="ex">Exercise or walking (minutes)</label>
            <input id="ex" type="number" min={0} max={600} step={5} value={e.exerciseMin} onChange={x => setE({ ...e, exerciseMin: Number(x.target.value) })} /></div>
        </div>
        <Field id="dnote" label="One line: what happened, and one thing that went well" value={e.note} onChange={v => setE({ ...e, note: v })} />
        <div className="row">
          <button className="primary" onClick={() => { set(x => ({ ...x, diary: { ...x.diary, [d]: e } })); setSaved(true); }}>Save</button>
          {saved && <span className="okmsg" role="status">Saved</span>}
        </div>
      </Card>
      {recent.length > 0 && (
        <Card>
          <h2>Last 7 entries</h2>
          <table className="tbl"><thead><tr><th>Date</th><th>Mood</th><th>Nervous</th><th>Sleep</th><th>Exercise</th></tr></thead>
            <tbody>{recent.map(k => { const r = s.diary[k]; return <tr key={k}><td>{k}</td><td>{r.mood}</td><td>{r.anxiety}</td><td>{r.sleepHours}h</td><td>{r.exerciseMin}m</td></tr>; })}</tbody></table>
        </Card>
      )}
    </>
  );
}
