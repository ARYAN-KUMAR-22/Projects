import { useState } from 'react';
import { uid, useStore, type LadderStep } from '../lib/store';
import { Bar, Card, Rating } from '../ui';

const IDEAS = [
  ['Say hi to a classmate', 20], ['Ask a shopkeeper a question', 25], ['Make eye contact while paying', 30],
  ['Ask a question in class', 55], ['Join a group conversation', 60], ['Make a phone call', 45],
  ['Share an opinion in a group', 65], ['Give a 2-minute talk to friends', 80], ['Present in class', 90],
] as const;

export default function FearLadder() {
  const { s, set } = useStore();
  const [sit, setSit] = useState('');
  const [fear, setFear] = useState(40);
  const steps = [...s.ladder].sort((a, b) => a.fear - b.fear);
  const add = (situation: string, f: number) =>
    set(x => ({ ...x, ladder: [...x.ladder, { id: uid(), situation, fear: f, tries: [] }] }));
  return (
    <>
      <h1>Fear ladder</h1>
      <p>List 8–12 social situations and rate how scary each feels (0–100). Start with a step around 30–40 and repeat it until it feels about half as scary, then climb higher. Drop your safety behaviours while you are there.</p>
      <Card>
        <h2>Add a step</h2>
        <div className="field"><label htmlFor="sit">Situation</label>
          <input id="sit" type="text" value={sit} onChange={e => setSit(e.target.value)} placeholder="e.g. Ask a question in class" /></div>
        <Rating id="fear" label="Fear (0–100)" value={fear} max={100} onChange={setFear} />
        <button className="primary" disabled={!sit.trim()} onClick={() => { add(sit.trim(), fear); setSit(''); }}>Add to ladder</button>
        {s.ladder.length === 0 && <>
          <p className="muted small">Or start from examples (you can edit the ratings later):</p>
          <div className="chips">{IDEAS.map(([t, f]) => <button key={t} onClick={() => add(t, f)}>{t} · {f}</button>)}</div>
        </>}
      </Card>
      {steps.length > 0 && <h2 className="sec">Your ladder (easiest first)</h2>}
      {steps.map(st => <Step key={st.id} st={st} />)}
    </>
  );
}

function Step({ st }: { st: LadderStep }) {
  const { set } = useStore();
  const [open, setOpen] = useState(false);
  const [b, setB] = useState(st.fear / 10);
  const [a, setA] = useState(Math.max(0, st.fear / 10 - 2));
  const last = st.tries[st.tries.length - 1];
  const upd = (fn: (l: LadderStep) => LadderStep | null) =>
    set(x => ({ ...x, ladder: x.ladder.map(l => l.id === st.id ? fn(l) : l).filter(Boolean) as LadderStep[] }));
  return (
    <Card>
      <div className="rhead"><b>{st.situation}</b><span className="pill">{st.fear}/100</span></div>
      <Bar value={st.fear} max={100} tone={st.fear >= 60 ? 'coral' : 'ind'} />
      <p className="muted small">{st.tries.length ? `Tried ${st.tries.length}× · last time ${last.before} → ${last.after}` : 'Not tried yet'}</p>
      {!open ? (
        <div className="row">
          <button className="primary" onClick={() => setOpen(true)}>Log a try</button>
          <button className="ghost" onClick={() => upd(l => ({ ...l, fear: Math.max(0, l.fear - 10) }))}>Feels easier (−10)</button>
          <button className="ghost" onClick={() => upd(() => null)}>Remove</button>
        </div>
      ) : (
        <div className="logform">
          <Rating id={`${st.id}-b`} label="Nervousness before (0–10)" value={b} onChange={setB} />
          <Rating id={`${st.id}-a`} label="Nervousness after (0–10)" value={a} onChange={setA} />
          <div className="row">
            <button className="primary" onClick={() => { upd(l => ({ ...l, tries: [...l.tries, { id: uid(), at: new Date().toISOString(), before: b, after: a }] })); setOpen(false); }}>Save</button>
            <button className="ghost" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </div>
      )}
    </Card>
  );
}
