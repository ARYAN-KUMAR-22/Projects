import { useState } from 'react';
import { INSTRUMENTS, SCREENING_ORDER, type InstrumentId } from '../data/instruments';
import { risk, storedTotal } from '../lib/scoring';
import { uid, useStore } from '../lib/store';
import { useT } from '../lib/i18n';
import { Bar, Card } from '../ui';

export default function Screening() {
  const { set } = useStore();
  const t = useT();
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<Partial<Record<InstrumentId, number[]>>>({});
  const id = SCREENING_ORDER[step];
  const ins = INSTRUMENTS[id];
  const cur = ans[id] ?? [];
  const complete = ins.items.every((_, i) => cur[i] !== undefined);
  const answered = SCREENING_ORDER.reduce((n, k) => n + (ans[k]?.filter(v => v !== undefined).length ?? 0), 0);
  const all = SCREENING_ORDER.reduce((n, k) => n + INSTRUMENTS[k].items.length, 0);

  const pick = (i: number, v: number) => setAns(a => { const arr = [...(a[id] ?? [])]; arr[i] = v; return { ...a, [id]: arr }; });

  const finish = () => {
    const now = new Date().toISOString();
    const r = risk(ans);
    set(s => ({
      ...s,
      assessments: [...s.assessments, ...SCREENING_ORDER.map(k => ({ id: uid(), instrument: k, items: ans[k]!, total: storedTotal(k, ans[k]!), takenAt: now }))],
      riskFlags: r.flagged ? [...s.riskFlags, { id: uid(), createdAt: now, reasons: r.reasons }] : s.riskFlags,
    }));
    location.hash = r.flagged ? 'safety' : 'results';
  };

  return (
    <>
      <h1>Check-in</h1>
      <p className="muted">Part {step + 1} of {SCREENING_ORDER.length}. Answer honestly; there are no right answers.</p>
      <div className="stat"><Bar value={answered} max={all} /><span>{answered}/{all}</span></div>
      <Card>
        <h2>{ins.name}</h2>
        <p>{ins.prompt}</p>
        {!ins.validated && <p className="muted small">Written for Saathi to personalise your plan. Not a clinical test.</p>}
        {ins.items.map((q, i) => (
          <fieldset key={q} className="q">
            <legend>{i + 1}. {q}</legend>
            <div className="opts">
              {ins.options.map((o, v) => (
                <label key={o}>
                  <input type="radio" name={`${id}-${i}`} checked={cur[i] === v} onChange={() => pick(i, v)} />
                  <span>{o}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="row">
          {step > 0 && <button onClick={() => setStep(step - 1)}>{t('back')}</button>}
          {step < SCREENING_ORDER.length - 1
            ? <button className="primary" disabled={!complete} onClick={() => { setStep(step + 1); window.scrollTo(0, 0); }}>{t('next')}</button>
            : <button className="primary" disabled={!complete} onClick={finish}>See my results</button>}
          {!complete && <span className="muted small">Answer every question to continue.</span>}
        </div>
      </Card>
    </>
  );
}
