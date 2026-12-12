import { WEEKS } from '../data/programme';
import { currentWeek, latest, today, useStore } from '../lib/store';
import { useT } from '../lib/i18n';
import { Bar, Card } from '../ui';

export default function Today() {
  const { s } = useStore();
  const t = useT();
  const wk = WEEKS[currentWeek(s) - 1];
  const next = wk.tasks.find(x => !s.taskLogs[x.id]);
  const doneWeek = wk.tasks.filter(x => s.taskLogs[x.id]).length;
  const doneAll = Object.keys(s.taskLogs).length;
  const lastCheck = latest(s, 'gad7');
  const daysSince = lastCheck ? Math.floor((Date.now() - new Date(lastCheck.takenAt).getTime()) / 864e5) : null;
  const diaryToday = s.diary[today()];
  const streak = (() => { let n = 0; const d = new Date(); while (s.diary[today(d)]) { n++; d.setDate(d.getDate() - 1); } return n; })();

  return (
    <>
      <h1>{t('week')} {wk.n}: {wk.title}</h1>
      {!lastCheck && (
        <Card className="accent"><h2>Start with the check-in</h2><p>About 5 minutes. It shows which areas to focus on and personalises your plan.</p>
          <a className="btn primary" href="#check">Take the check-in</a></Card>
      )}
      {currentWeek(s) >= 6 && !latest(s, 'sus') && (
        <Card className="accent"><h2>Tell us how Saathi works for you</h2><p>10 quick statements about the app, about 2 minutes.</p>
          <a className="btn primary" href="#feedback">Give feedback</a></Card>
      )}
      <Card>
        <h2>Today's step</h2>
        {next ? (
          <>
            <p className="big">{next.title}</p>
            <p className="muted">Technique: {next.technique}</p>
            <div className="row">
              <a className="btn primary" href={`#programme`}>Open in programme</a>
              {next.tool && <a className="btn" href={`#tool-${next.tool}`}>Open the tool</a>}
            </div>
          </>
        ) : <p>All of this week's steps are done. Repeat the hardest one, or look ahead to next week.</p>}
        <div className="stat"><span>This week</span><Bar value={doneWeek} max={7} tone="ok" /><span>{doneWeek}/7</span></div>
        <div className="stat"><span>Whole programme</span><Bar value={doneAll} max={56} /><span>{doneAll}/56</span></div>
      </Card>
      <div className="grid2">
        <Card>
          <h2>Daily diary</h2>
          <p>{diaryToday ? `Done today: mood ${diaryToday.mood}/10, anxiety ${diaryToday.anxiety}/10.` : 'Not done yet today. It takes 1 minute.'}</p>
          <p className="muted">Streak: {streak} day{streak === 1 ? '' : 's'}</p>
          <a className="btn" href="#tool-diary">{diaryToday ? 'Edit entry' : 'Write entry'}</a>
        </Card>
        <Card>
          <h2>Every day</h2>
          <ul className="points tight">
            <li><a href="#tool-breathing">Breathe</a> 2 minutes: in 4, out 6–8</li>
            <li><a href="#tool-speech">Speak</a> 5 minutes slowly and clearly</li>
            <li>Move 20 minutes: walk, sport or workout</li>
          </ul>
          {daysSince !== null && daysSince >= 14 && <p><b>Re-test due:</b> last check-in {daysSince} days ago. <a href="#check">Take it now</a>.</p>}
        </Card>
      </div>
    </>
  );
}
