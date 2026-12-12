import { useEffect, useState } from 'react';
import { useStore } from './lib/store';
import { useT } from './lib/i18n';
import Onboarding from './pages/Onboarding';
import Today from './pages/Today';
import Screening from './pages/Screening';
import Results from './pages/Results';
import Programme from './pages/Programme';
import ToolsHome from './pages/ToolsHome';
import Progress from './pages/Progress';
import Settings from './pages/Settings';
import Safety from './pages/Safety';
import Breathing from './tools/Breathing';
import ThoughtRecord from './tools/ThoughtRecord';
import FearLadder from './tools/FearLadder';
import SpeakingCoach from './tools/SpeakingCoach';
import EyeContact from './tools/EyeContact';
import Diary from './tools/Diary';
import PredictionLog from './tools/PredictionLog';

const ROUTES: Record<string, () => React.ReactElement> = {
  today: Today, check: Screening, results: Results, programme: Programme, tools: ToolsHome,
  progress: Progress, settings: Settings, safety: Safety,
  'tool-breathing': Breathing, 'tool-thought': ThoughtRecord, 'tool-ladder': FearLadder,
  'tool-speech': SpeakingCoach, 'tool-eye': EyeContact, 'tool-diary': Diary, 'tool-prediction': PredictionLog,
};

function useHash() {
  const read = () => location.hash.slice(1) || 'today';
  const [h, setH] = useState(read);
  useEffect(() => {
    const on = () => { setH(read()); window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return h;
}

export default function App() {
  const { s } = useStore();
  const t = useT();
  const route = useHash();
  if (!s.consentAt) return <Shell><Onboarding /></Shell>;
  const Page = ROUTES[route] ?? Today;
  const nav: [string, string][] = [['today', t('today')], ['programme', t('programme')], ['tools', t('tools')], ['check', t('check')], ['progress', t('progress')]];
  const section = route.startsWith('tool-') ? 'tools' : route === 'results' ? 'check' : route;
  return (
    <Shell>
      <nav className="nav" aria-label="Main">
        {nav.map(([k, label]) => <a key={k} href={`#${k}`} aria-current={section === k ? 'page' : undefined}>{label}</a>)}
        <a href="#settings" aria-current={section === 'settings' ? 'page' : undefined}>{t('settings')}</a>
      </nav>
      <main className="main"><Page /></main>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <>
      <header className="top">
        <a href="#today" className="brand">{t('appName')}</a>
        <span className="tag">{t('tagline')}</span>
      </header>
      <a className="crisis" href="#safety">{t('crisis')}</a>
      {children}
      <footer className="foot">{t('notDiagnosis')}</footer>
    </>
  );
}
