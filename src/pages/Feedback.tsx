import { useState } from 'react';
import { INSTRUMENTS } from '../data/instruments';
import { latest, uid, useStore } from '../lib/store';
import { score, storedTotal } from '../lib/scoring';
import { Card } from '../ui';

/** Week-6 usability survey (System Usability Scale). */
export default function Feedback() {
  const { s, set } = useStore();
  const ins = INSTRUMENTS.sus;
  const prev = latest(s, 'sus');
  const [ans, setAns] = useState<number[]>([]);
  const complete = ins.items.every((_, i) => ans[i] !== undefined);

  if (prev) {
    const sc = score('sus', prev.items);
    return (
      <Card>
        <h1>Thank you for your feedback</h1>
        <p>Your usability score for Saathi: <b>{sc.total}</b> out of 100 ({sc.label.toLowerCase()}).</p>
        <p className="muted">Submitted {new Date(prev.takenAt).toLocaleDateString()}. It helps the team improve the app.</p>
        <a className="btn" href="#today">Back to today</a>
      </Card>
    );
  }
  return (
    <>
      <h1>How was Saathi to use?</h1>
      <p className="muted">10 quick statements, about 2 minutes. This is about the app, not about you.</p>
      <Card>
        {ins.items.map((q, i) => (
          <fieldset key={q} className="q">
            <legend>{i + 1}. {q}</legend>
            <div className="opts">
              {ins.options.map((o, v) => (
                <label key={o}>
                  <input type="radio" name={`sus-${i}`} checked={ans[i] === v}
                    onChange={() => setAns(a => { const x = [...a]; x[i] = v; return x; })} />
                  <span>{o}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="row">
          <button className="primary" disabled={!complete} onClick={() => set(x => ({
            ...x, assessments: [...x.assessments, { id: uid(), instrument: 'sus', items: ans, total: storedTotal('sus', ans), takenAt: new Date().toISOString() }],
          }))}>Send feedback</button>
          {!complete && <span className="muted small">Answer every statement to send.</span>}
        </div>
      </Card>
      <p className="muted small">System Usability Scale, Brooke (1996).</p>
    </>
  );
}
