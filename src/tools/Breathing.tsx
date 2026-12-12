import { useEffect, useRef, useState } from 'react';
import { uid, useStore } from '../lib/store';
import { Card } from '../ui';

const PHASES = [['Breathe in', 4], ['Breathe out slowly', 7]] as const;

export default function Breathing() {
  const { set } = useStore();
  const [rounds, setRounds] = useState(6);
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0); // seconds since start
  const started = useRef(0);
  const cycle = PHASES[0][1] + PHASES[1][1];
  const total = rounds * cycle;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = Math.floor((Date.now() - started.current) / 1000);
      setTick(t);
      if (t >= total) {
        setRunning(false);
        set(x => ({ ...x, practice: [...x.practice, { id: uid(), createdAt: new Date().toISOString(), type: 'breathing', durationS: total, rounds }] }));
      }
    }, 200);
    return () => clearInterval(id);
  }, [running, total, rounds, set]);

  const inCycle = tick % cycle;
  const inhale = inCycle < PHASES[0][1];
  const left = inhale ? PHASES[0][1] - inCycle : cycle - inCycle;
  const round = Math.min(rounds, Math.floor(tick / cycle) + 1);
  const finished = !running && tick >= total && tick > 0;

  return (
    <>
      <h1>Breathing timer</h1>
      <p>Breathing out for longer than you breathe in slows your heart and relaxes tense muscles. Use it before any social situation.</p>
      <Card className="center">
        <div className={`orb ${running ? (inhale ? 'grow' : 'shrink') : ''}`} aria-hidden="true" />
        <p className="big" aria-live="polite">
          {running ? `${inhale ? PHASES[0][0] : PHASES[1][0]} · ${left}` : finished ? 'Well done. Notice how your body feels now.' : 'Ready when you are'}
        </p>
        {running && <p className="muted">Round {round} of {rounds}</p>}
        <div className="row centered">
          {!running ? <>
            <label htmlFor="rounds">Rounds</label>
            <select id="rounds" value={rounds} onChange={e => setRounds(Number(e.target.value))}>
              {[3, 6, 9, 12].map(n => <option key={n} value={n}>{n} (~{Math.round(n * cycle / 60 * 10) / 10} min)</option>)}
            </select>
            <button className="primary" onClick={() => { started.current = Date.now(); setTick(0); setRunning(true); }}>Start</button>
          </> : <button onClick={() => setRunning(false)}>Stop</button>}
        </div>
        <p className="muted small">Tip: relax your jaw and let your shoulders drop on each out-breath.</p>
      </Card>
    </>
  );
}
