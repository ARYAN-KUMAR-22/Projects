import { useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';
import { Card } from '../ui';

/** Email and password sign-in. Shown after consent when the app is connected to Supabase. */
export default function Account() {
  const [mode, setMode] = useState<'signup' | 'signin' | 'reset'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true); setErr(''); setMsg('');
    const redirect = location.origin + location.pathname;
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirect } });
        if (error) throw error;
        if (!data.session) setMsg('Check your email and click the confirmation link, then come back and sign in.');
      } else if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirect });
        if (error) throw error;
        setMsg('If an account exists for that email, a reset link is on its way.');
      }
    } catch (e2) {
      const m = e2 instanceof Error ? e2.message : '';
      setErr(/fetch|network/i.test(m) ? 'Cannot reach the server. Check your internet connection and try again.'
        : /invalid login/i.test(m) ? 'Email or password is not correct.'
        : m || 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <main className="main narrow">
      <h1>{mode === 'signup' ? 'Create your account' : mode === 'signin' ? 'Sign in' : 'Reset password'}</h1>
      <p className="muted">Your account keeps your progress safe and lets you use Saathi on more than one device. Research data is stored under your participant code, not your email.</p>
      <div className="seg" role="group" aria-label="Account">
        <button aria-pressed={mode === 'signup'} onClick={() => setMode('signup')}>New account</button>
        <button aria-pressed={mode === 'signin'} onClick={() => setMode('signin')}>Sign in</button>
      </div>
      <Card>
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          {mode !== 'reset' && (
            <div className="field">
              <label htmlFor="pw">Password {mode === 'signup' && <span className="muted small">(at least 8 characters)</span>}</label>
              <input id="pw" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={8}
                value={password} onChange={e => setPassword(e.target.value)} />
            </div>
          )}
          <div className="row">
            <button className="primary" type="submit" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'signin' ? 'Sign in' : 'Send reset link'}
            </button>
            {mode === 'signin' && <button type="button" className="ghost" onClick={() => setMode('reset')}>Forgot password?</button>}
            {mode === 'reset' && <button type="button" className="ghost" onClick={() => setMode('signin')}>Back to sign in</button>}
          </div>
          {msg && <p className="okmsg" role="status">{msg}</p>}
          {err && <p className="error" role="alert">{err}</p>}
        </form>
      </Card>
    </main>
  );
}

/** Shown after following a password-reset link. */
export function NewPassword({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  return (
    <main className="main narrow">
      <h1>Choose a new password</h1>
      <Card>
        <form onSubmit={async e => {
          e.preventDefault();
          const { error } = await supabase!.auth.updateUser({ password: pw });
          if (error) setErr(error.message); else onDone();
        }}>
          <div className="field"><label htmlFor="npw">New password</label>
            <input id="npw" type="password" autoComplete="new-password" minLength={8} required value={pw} onChange={e => setPw(e.target.value)} /></div>
          <button className="primary" type="submit">Save password</button>
          {err && <p className="error" role="alert">{err}</p>}
        </form>
      </Card>
    </main>
  );
}
