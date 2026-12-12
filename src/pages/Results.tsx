import { INSTRUMENTS, SCREENING_ORDER } from '../data/instruments';
import { WEEKS } from '../data/programme';
import { focusWeeks, score } from '../lib/scoring';
import { latest, useStore } from '../lib/store';
import { Bar, Card } from '../ui';

const EXPLAIN: Record<string, Record<string, string>> = {
  social: {
    low: 'Social nervousness is not a big problem for you right now.',
    mild: 'Some social nervousness, which is very common and improves with practice.',
    moderate: 'Social nervousness is clearly affecting you. The exposure and eye-contact weeks will help most.',
    high: 'Strong signs of social anxiety. The programme helps, and a counsellor trained in CBT can speed things up a lot.',
  },
  comm: {
    low: 'Speaking and conversation feel mostly fine.',
    mild: 'Small speaking difficulties, mostly from nervousness and speed.',
    moderate: 'Speaking clearly and knowing what to say are real challenges. Focus on weeks 4 and 6.',
    high: 'Speaking is a big challenge. If it does not improve in 2–3 months, a speech therapist can help.',
  },
};

export default function Results() {
  const { s } = useStore();
  const got = SCREENING_ORDER.map(k => latest(s, k));
  if (got.some(a => !a)) return <Card><h1>No results yet</h1><a className="btn primary" href="#check">Take the check-in</a></Card>;
  const scores = got.map(a => score(a!.instrument, a!.items));
  const soc = scores[0], comm = scores[1];
  const focus = focusWeeks(soc.total, comm.total).slice(0, 3);
  const needsHelp = scores.some(x => (x.instrument === 'gad7' || x.instrument === 'phq9') && x.total >= 10) || soc.severity === 'high';

  return (
    <>
      <h1>Your results</h1>
      <p className="muted">Taken {new Date(got[0]!.takenAt).toLocaleDateString()}. A snapshot, not a label: scores usually fall as you practise.</p>
      <Card>
        {scores.map(x => {
          const ins = INSTRUMENTS[x.instrument];
          const hot = ['moderate', 'high', 'severe'].includes(x.severity);
          const text = EXPLAIN[x.instrument]?.[x.severity] ??
            (x.instrument === 'gad7'
              ? (x.total >= 10 ? 'Your anxiety score is in a range where seeing a doctor or counsellor is recommended.' : 'Breathing, exercise and sleep help keep this low.')
              : (x.total >= 10 ? 'Your mood score suggests talking to a doctor or counsellor about how you feel.' : 'Mood looks okay.'));
          return (
            <div className="result" key={x.instrument}>
              <div className="rhead"><b>{ins.name}</b><span className={`pill ${hot ? 'hot' : ''}`}>{x.label} · {x.total}/{x.max}</span></div>
              <Bar value={x.total} max={x.max} tone={hot ? 'coral' : 'ind'} />
              <p className="muted">{text}</p>
            </div>
          );
        })}
      </Card>
      <Card>
        <h2>Your focus</h2>
        <p>Follow all 8 weeks in order. Spend extra time on these:</p>
        <ol>{focus.map(n => <li key={n}><b>Week {n}:</b> {WEEKS[n - 1].title}</li>)}</ol>
        <a className="btn primary" href="#programme">Open the programme</a>
      </Card>
      {needsHelp && (
        <Card className="warn">
          <h2>Extra support would help</h2>
          <p>Some scores are in a range where a professional can really help. CBT with a counsellor works very well for social anxiety, and your college may offer it free.</p>
          <p><b>Tele-MANAS</b>, free and 24/7: <b>14416</b> or <b>1-800-891-4416</b>.</p>
        </Card>
      )}
      <p className="muted small">Face twitching only during eye contact or on camera is usually muscle tension from nervousness. If it also happens when you are alone and relaxed, see a doctor once.</p>
    </>
  );
}
