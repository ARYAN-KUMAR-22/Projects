import { useEffect, useRef, useState } from 'react';
import { uid, useStore } from '../lib/store';
import { Card, Rating } from '../ui';

// Rhythm trainer: hold gaze at the camera, then glance away, for N rounds.
// The camera preview is optional and never recorded. Automatic gaze detection
// (MediaPipe Face Landmarker) is planned for a later version.
const LOOK = 3, AWAY = 2;

export default function EyeContact() {
  const { set } = useStore();
  const [rounds, setRounds] = useState(5);
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0);
  const [cam, setCam] = useState(false);
  const [camErr, setCamErr] = useState('');
  const [comfort, setComfort] = useState<number | undefined>();
  const [finished, setFinished] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const start = useRef(0);
  const total = rounds * (LOOK + AWAY);

  useEffect(() => () => stream.current?.getTracks().forEach(tr => tr.stop()), []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const s = (Date.now() - start.current) / 1000;
      setT(s);
      if (s >= total) { setRunning(false); setFinished(true); }
    }, 100);
    return () => clearInterval(id);
  }, [running, total]);

  const toggleCam = async () => {
    if (cam) { stream.current?.getTracks().forEach(tr => tr.stop()); stream.current = null; setCam(false); return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      stream.current = st; setCam(true); setCamErr('');
      requestAnimationFrame(() => { if (video.current) { video.current.srcObject = st; video.current.play().catch(() => {}); } });
    } catch { setCamErr('Camera not available or permission denied. You can practise with the dot instead.'); }
  };

  const inCycle = t % (LOOK + AWAY);
  const look = inCycle < LOOK;
  const round = Math.min(rounds, Math.floor(t / (LOOK + AWAY)) + 1);

  return (
    <>
      <h1>Eye-contact trainer</h1>
      <p>Natural eye contact is a rhythm: hold for about 3 seconds, glance away for 2. Look at the camera (or the dot) as if it were a friend's eyes. Relax your jaw and breathe out slowly.</p>
      <Card className="center">
        <div className={`stage ${running ? (look ? 'look' : 'away') : ''}`}>
          {cam ? <video ref={video} muted playsInline className="mirror" /> : <div className="dot" aria-hidden="true" />}
        </div>
        <p className="big" aria-live="polite">{running ? (look ? 'Look and soften your face' : 'Glance away, breathe out') : finished ? 'Done. How comfortable was that?' : 'Ready'}</p>
        {running && <p className="muted">Round {round} of {rounds}</p>}
        <div className="row centered">
          <button onClick={toggleCam} disabled={running}>{cam ? 'Turn camera off' : 'Use my camera (not recorded)'}</button>
          {!running && <>
            <label htmlFor="er">Rounds</label>
            <select id="er" value={rounds} onChange={e => setRounds(Number(e.target.value))}>{[5, 8, 12].map(n => <option key={n}>{n}</option>)}</select>
            <button className="primary" onClick={() => { start.current = Date.now(); setT(0); setFinished(false); setComfort(undefined); setRunning(true); }}>Start</button>
          </>}
          {running && <button onClick={() => setRunning(false)}>Stop</button>}
        </div>
        {camErr && <p className="error">{camErr}</p>}
        {finished && <>
          <Rating id="comfort" label="Comfort (0 very hard, 10 easy)" value={comfort} onChange={setComfort} />
          <button className="primary" disabled={comfort === undefined} onClick={() => {
            set(x => ({ ...x, practice: [...x.practice, { id: uid(), createdAt: new Date().toISOString(), type: 'eye', durationS: total, rounds, comfort }] }));
            setFinished(false);
          }}>Save session</button>
        </>}
      </Card>
      <Card>
        <h2>In real conversations</h2>
        <ul className="points tight">
          <li>Triangle: move gaze slowly between left eye, right eye and mouth.</li>
          <li>50–70% of the time is normal; looking away while thinking is fine.</li>
          <li>For photos: breathe out, part your lips slightly, look just above the lens.</li>
        </ul>
      </Card>
    </>
  );
}
