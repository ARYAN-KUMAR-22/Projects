import { useEffect, useState } from 'react';
import { useStore } from './lib/store';
import { useCloud } from './lib/cloud';
import { supabase } from './lib/supabase';
import SyncBadge from './SyncBadge';
import Account, { NewPassword } from './pages/Account';
import Feedback from './pages/Feedback';
import Research from './pages/Research';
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
  progress: Progress, settings: Settings, safety: Safety, feedback: Feedback, research: Research,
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
  const cloud = useCloud();
  const route = useHash();
  const [recovering, setRecovering] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange(e => { if (e === 'PASSWORD_RECOVERY') setRecovering(true); });
    return () => data.subscription.unsubscribe();
  }, []);
  if (route === 'safety') return <Shell><main className="main"><Safety /></main></Shell>;
  if (recovering) return <Shell><NewPassword onDone={() => setRecovering(false)} /></Shell>;
  if (!s.consentAt) return <Shell><Onboarding /></Shell>;
  if (cloud.enabled && !cloud.ready) return <Shell><main className="main"><p className="muted">Loading…</p></main></Shell>;
  if (cloud.enabled && !cloud.session) return <Shell><Account /></Shell>;
  const Page = ROUTES[route] ?? Today;
  const nav: [string, string][] = [['today', t('today')], ['programme', t('programme')], ['tools', t('tools')], ['check', t('check')], ['progress', t('progress')]];
  const section = route.startsWith('tool-') ? 'tools' : route === 'results' ? 'check' : route;
  return (
    <Shell>
      <nav className="nav" aria-label="Main">
        {nav.map(([k, label]) => <a key={k} href={`#${k}`} aria-current={section === k ? 'page' : undefined}>{label}</a>)}
        <a href="#settings" aria-current={section === 'settings' ? 'page' : undefined}>{t('settings')}</a>
        {cloud.researcher && <a href="#research" aria-current={section === 'research' ? 'page' : undefined}>Research</a>}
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
        <SyncBadge />
      </header>
      <a className="crisis" href="#safety">{t('crisis')}</a>
      {children}
      <footer className="foot">{t('notDiagnosis')}</footer>
    </>
  );
}
