import { useState } from 'react';
import { uid, useStore, type Thought } from '../lib/store';
import { Card, Field, Rating } from '../ui';

const blank = (): Omit<Thought, 'id' | 'createdAt'> => ({ situation: '', thought: '', belief: 70, evidenceFor: '', evidenceAgainst: '', balanced: '', beliefAfter: 40 });

const TRAPS = [
  ['Mind reading', 'Assuming you know what others think: "They think I am boring."'],
  ['Fortune telling', 'Predicting disaster: "I will freeze and everyone will laugh."'],
  ['Spotlight effect', 'Believing everyone notices your nervousness. Most people are busy thinking about themselves.'],
  ['All-or-nothing', '"If I stumble on one word, the whole talk is ruined."'],
];

export default function ThoughtRecord() {
  const { s, set } = useStore();
  const [f, setF] = useState(blank());
  const [saved, setSaved] = useState(false);
  const up = (k: keyof typeof f) => (v: string | number) => { setSaved(false); setF({ ...f, [k]: v }); };
  const ok = f.situation.trim() && f.thought.trim();
  return (
    <>
      <h1>Thought record</h1>
      <p>Anxious thoughts feel like facts, but they are guesses. Write one down and check it like a detective.</p>
      <Card>
        <Field id="sit" label="1. Situation: where, when, who?" value={f.situation} onChange={up('situation')} />
        <Field id="th" label="2. Anxious thought: what went through your mind?" value={f.thought} onChange={up('thought')} />
        <Rating id="bel" label="How much do you believe it? (%)" value={f.belief} max={100} onChange={up('belief')} />
        <Field id="for" label="3. Evidence that supports the thought" value={f.evidenceFor} onChange={up('evidenceFor')} />
        <Field id="ag" label="4. Evidence against it (what would a friend say?)" value={f.evidenceAgainst} onChange={up('evidenceAgainst')} />
        <Field id="bal" label="5. A more balanced thought" value={f.balanced} onChange={up('balanced')} />
        <Rating id="bel2" label="Belief in the original thought now (%)" value={f.beliefAfter} max={100} onChange={up('beliefAfter')} />
        <div className="row">
          <button className="primary" disabled={!ok} onClick={() => {
            set(x => ({ ...x, thoughts: [{ ...f, id: uid(), createdAt: new Date().toISOString() }, ...x.thoughts] }));
            setF(blank()); setSaved(true);
          }}>Save record</button>
          {saved && <span className="okmsg" role="status">Saved</span>}
        </div>
      </Card>
      <h2 className="sec">Common thinking traps</h2>
      <div className="grid2">{TRAPS.map(([h, p]) => <Card key={h}><h3>{h}</h3><p>{p}</p></Card>)}</div>
      {s.thoughts.length > 0 && <>
        <h2 className="sec">Your records</h2>
        {s.thoughts.slice(0, 10).map(r => (
          <Card key={r.id}>
            <p className="muted small">{new Date(r.createdAt).toLocaleDateString()} · belief {r.belief}% → {r.beliefAfter}%</p>
            <p><b>{r.thought}</b></p>
            {r.balanced && <p>Balanced: {r.balanced}</p>}
          </Card>
        ))}
      </>}
    </>
  );
}
