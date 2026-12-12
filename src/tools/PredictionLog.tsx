import { useState } from 'react';
import { uid, useStore, type Prediction } from '../lib/store';
import { Card, Field, Rating } from '../ui';

export default function PredictionLog() {
  const { s, set } = useStore();
  const [f, setF] = useState({ plan: '', prediction: '', likelihood: 70 });
  const open = s.predictions.filter(p => !p.result);
  const closed = s.predictions.filter(p => p.result);
  const patch = (id: string, k: keyof Prediction, v: string) =>
    set(x => ({ ...x, predictions: x.predictions.map(p => p.id === id ? { ...p, [k]: v } : p) }));
  return (
    <>
      <h1>Prediction vs. result</h1>
      <p>A behavioural experiment: write what you fear will happen, do it anyway, then write what actually happened. Over time you collect evidence that the feared outcome is rare.</p>
      <Card>
        <h2>New experiment</h2>
        <Field id="plan" label="What will you do?" value={f.plan} onChange={v => setF({ ...f, plan: v })} />
        <Field id="pred" label="What do you fear will happen?" value={f.prediction} onChange={v => setF({ ...f, prediction: v })} />
        <Rating id="lik" label="How likely does it feel? (%)" value={f.likelihood} max={100} onChange={v => setF({ ...f, likelihood: v })} />
        <button className="primary" disabled={!f.plan.trim() || !f.prediction.trim()} onClick={() => {
          set(x => ({ ...x, predictions: [{ id: uid(), createdAt: new Date().toISOString(), ...f, result: '', learned: '' }, ...x.predictions] }));
          setF({ plan: '', prediction: '', likelihood: 70 });
        }}>Save prediction</button>
      </Card>
      {open.map(p => <OpenOne key={p.id} p={p} onDone={(r, l) => { patch(p.id, 'learned', l); patch(p.id, 'result', r); }} />)}
      {closed.length > 0 && <h2 className="sec">Finished experiments</h2>}
      {closed.map(p => (
        <Card key={p.id}>
          <p className="muted small">{new Date(p.createdAt).toLocaleDateString()} · felt {p.likelihood}% likely</p>
          <p><b>Feared:</b> {p.prediction}</p>
          <p><b>Happened:</b> {p.result}</p>
          {p.learned && <p><b>Learned:</b> {p.learned}</p>}
        </Card>
      ))}
    </>
  );
}

function OpenOne({ p, onDone }: { p: Prediction; onDone: (result: string, learned: string) => void }) {
  const [r, setR] = useState('');
  const [l, setL] = useState('');
  return (
    <Card className="accent">
      <p><b>{p.plan}</b></p>
      <p className="muted">Feared: {p.prediction} ({p.likelihood}% likely)</p>
      <Field id={`r-${p.id}`} label="What actually happened?" value={r} onChange={setR} />
      <Field id={`l-${p.id}`} label="What did you learn?" value={l} onChange={setL} />
      <button className="primary" disabled={!r.trim()} onClick={() => onDone(r, l)}>Save result</button>
    </Card>
  );
}
