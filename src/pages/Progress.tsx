import { INSTRUMENTS, SCREENING_ORDER } from '../data/instruments';
import { maxScore } from '../lib/scoring';
import { useStore } from '../lib/store';
import { Card, LineChart } from '../ui';

const day = (iso: string) => iso.slice(0, 10);

export default function Progress() {
  const { s } = useStore();
  const checkSeries = SCREENING_ORDER.map(id => ({
    name: INSTRUMENTS[id].short,
    max: maxScore(id),
    points: s.assessments.filter(a => a.instrument === id).map(a => ({ x: day(a.takenAt), y: a.total })),
  }));
  const dates = Object.keys(s.diary).sort().slice(-30);
  const diarySeries = [
    { name: 'Anxiety', max: 10, points: dates.map(d => ({ x: d, y: s.diary[d].anxiety })) },
    { name: 'Mood', max: 10, points: dates.map(d => ({ x: d, y: s.diary[d].mood })) },
  ];
  const speech = s.practice.filter(p => p.type === 'speech' && p.wpm);
  const logs = Object.values(s.taskLogs).filter(l => l.before !== undefined && l.after !== undefined);
  const avgDrop = logs.length ? logs.reduce((n, l) => n + (l.before! - l.after!), 0) / logs.length : null;
  const first = (id: string) => s.assessments.find(a => a.instrument === id);
  const last = (id: string) => [...s.assessments].reverse().find(a => a.instrument === id);

  return (
    <>
      <h1>Progress</h1>
      <div className="grid3">
        <Card><p className="kpi">{Object.keys(s.taskLogs).length}<small>/56</small></p><p className="muted">programme steps done</p></Card>
        <Card><p className="kpi">{avgDrop === null ? '–' : avgDrop.toFixed(1)}</p><p className="muted">average drop in nervousness during a step (0–10)</p></Card>
        <Card><p className="kpi">{speech.length ? speech[speech.length - 1].wpm : '–'}<small>{speech.length ? ' wpm' : ''}</small></p><p className="muted">latest speaking speed (aim 120–150)</p></Card>
      </div>
      <Card>
        <h2>Check-in scores (lower is better)</h2>
        <LineChart series={checkSeries} />
        <ul className="points tight">
          {SCREENING_ORDER.map(id => { const a = first(id), b = last(id); return a && b && a !== b
            ? <li key={id}>{INSTRUMENTS[id].name}: {a.total} → {b.total}</li> : null; })}
        </ul>
      </Card>
      <Card>
        <h2>Diary, last 30 entries</h2>
        <LineChart series={diarySeries} />
      </Card>
      <Card>
        <h2>Speaking practice</h2>
        {speech.length ? (
          <table className="tbl"><thead><tr><th>Date</th><th>Words per minute</th><th>Fillers</th><th>Seconds</th></tr></thead>
            <tbody>{[...speech].reverse().slice(0, 10).map(p => <tr key={p.id}><td>{day(p.createdAt)}</td><td>{p.wpm}</td><td>{p.fillers ?? '–'}</td><td>{p.durationS}</td></tr>)}</tbody></table>
        ) : <p className="muted">No speaking sessions yet. <a href="#tool-speech">Try the speaking coach</a>.</p>}
      </Card>
    </>
  );
}
