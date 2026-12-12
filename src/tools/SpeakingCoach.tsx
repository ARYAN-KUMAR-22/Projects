import { useEffect, useRef, useState } from 'react';
import { countFillers, paceAdvice, PASSAGES, wordCount, wordsPerMinute } from '../lib/speech';
import { uid, useStore } from '../lib/store';
import { Card } from '../ui';

// Minimal typing for the Web Speech API (not in TypeScript's DOM lib everywhere).
type Rec = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null };
const SR = (globalThis as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec });
const Recognition = SR.SpeechRecognition ?? SR.webkitSpeechRecognition;

export default function SpeakingCoach() {
  const { s, set } = useStore();
  const [mode, setMode] = useState<'free' | 'passage'>(Recognition ? 'free' : 'passage');
  const [running, setRunning] = useState(false);
  const [startAt, setStartAt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [finalText, setFinalText] = useState('');
  const [interim, setInterim] = useState('');
  const [result, setResult] = useState<{ wpm: number; fillers: number; secs: number } | null>(null);
  const [err, setErr] = useState('');
  const rec = useRef<Rec | null>(null);
  const finalRef = useRef('');

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed((Date.now() - startAt) / 1000), 250);
    return () => clearInterval(id);
  }, [running, startAt]);

  const begin = () => {
    setResult(null); setErr(''); setFinalText(''); setInterim(''); finalRef.current = '';
    const now = Date.now(); setStartAt(now); setElapsed(0); setRunning(true);
    if (mode === 'free' && Recognition) {
      const r = new Recognition();
      r.lang = s.lang === 'hi' ? 'hi-IN' : 'en-IN';
      r.continuous = true; r.interimResults = true;
      r.onresult = e => {
        let fin = '', mid = '';
        for (let i = 0; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) fin += res[0].transcript + ' '; else mid += res[0].transcript;
        }
        finalRef.current = fin; setFinalText(fin); setInterim(mid);
      };
      r.onerror = e => setErr(e.error === 'not-allowed' ? 'Microphone permission was denied. Use passage mode instead.' : `Speech recognition error: ${e.error}`);
      r.onend = () => { if (rec.current === r) rec.current = null; };
      rec.current = r;
      try { r.start(); } catch { setErr('Could not start the microphone.'); }
    }
  };

  const stop = () => {
    const secs = (Date.now() - startAt) / 1000;
    setRunning(false);
    rec.current?.stop();
    const text = mode === 'free' ? finalRef.current + ' ' + interim : PASSAGES[s.lang];
    const words = wordCount(text);
    const out = { wpm: wordsPerMinute(words, secs), fillers: mode === 'free' ? countFillers(text) : 0, secs: Math.round(secs) };
    setResult(out);
    if (secs >= 10 && words > 0) {
      set(x => ({ ...x, practice: [...x.practice, { id: uid(), createdAt: new Date().toISOString(), type: 'speech', durationS: out.secs, wpm: out.wpm, fillers: mode === 'free' ? out.fillers : undefined }] }));
    }
  };

  const liveWpm = mode === 'free' && elapsed > 5 ? wordsPerMinute(wordCount(finalText + ' ' + interim), elapsed) : 0;

  return (
    <>
      <h1>Speaking coach</h1>
      <p>Aim for 120–150 words per minute, with pauses at full stops. Nothing is recorded; speech is processed by your browser.</p>
      <div className="seg" role="group" aria-label="Mode">
        <button aria-pressed={mode === 'free'} disabled={!Recognition || running} onClick={() => setMode('free')}>Talk freely</button>
        <button aria-pressed={mode === 'passage'} disabled={running} onClick={() => setMode('passage')}>Read a passage</button>
      </div>
      {!Recognition && <p className="muted small">This browser has no speech recognition (try Chrome). Passage mode still measures your speed.</p>}
      <Card>
        {mode === 'passage'
          ? <><p className="muted">Press start, read this aloud at a calm pace, then press stop.</p><p className="passage">{PASSAGES[s.lang]}</p></>
          : <><p className="muted">Press start and talk for at least 1 minute: your day, a film you liked, your plans.</p>
              <p className="transcript" aria-live="polite">{finalText}<span className="muted">{interim}</span>{!finalText && !interim && running ? 'Listening…' : ''}</p></>}
        <div className="row">
          {!running ? <button className="primary" onClick={begin}>Start</button> : <button className="primary" onClick={stop}>Stop</button>}
          <span className="timer">{Math.floor(elapsed / 60)}:{String(Math.floor(elapsed % 60)).padStart(2, '0')}</span>
          {running && liveWpm > 0 && <span className="pill">{liveWpm} wpm</span>}
        </div>
        {err && <p className="error">{err}</p>}
      </Card>
      {result && (
        <Card className="accent">
          <h2>{result.wpm} words per minute</h2>
          <p>{paceAdvice(result.wpm)}</p>
          {mode === 'free' && <p>Filler words: <b>{result.fillers}</b>{result.fillers > 3 ? '. Try replacing fillers with a short silent pause.' : '.'}</p>}
          {result.secs < 10 && <p className="muted small">Sessions under 10 seconds are not saved.</p>}
        </Card>
      )}
    </>
  );
}
