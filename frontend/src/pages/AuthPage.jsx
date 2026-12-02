import { useEffect, useState } from 'react';
import { authRequest } from '../services/http.js';
import Brand from '../components/Brand.jsx';
import { trackEvent } from '../utils/analytics.js';

export default function AuthPage({ onAuthenticated, notice = '', superAdminRegistration = false }) {
  const resetToken = new URLSearchParams(window.location.hash.slice(1)).get('resetToken') || '';
  const [mode, setMode] = useState(resetToken ? 'reset' : superAdminRegistration ? 'register' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [superAdminKeyword, setSuperAdminKeyword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resendAt, setResendAt] = useState(0);
  const [remaining, setRemaining] = useState(0);
  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, Math.ceil((resendAt - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [resendAt]);
  const switchMode = value => {
    setMode(value); setPassword(''); setCode(''); setChallengeId(''); setError(''); setMessage('');
  };
  const submit = async event => {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'forgot') {
        const result = await authRequest('password-reset/request', { email });
        setMessage(result.message);
      } else if (mode === 'reset') {
        const result = await authRequest('password-reset/complete', { token: resetToken, password });
        setPassword(''); setMode('login'); window.history.replaceState({}, '', window.location.pathname);
        setMessage(result.message);
      } else if (mode === 'register') {
        if (superAdminRegistration && !superAdminKeyword.trim()) throw new Error('Enter the Super Admin creation keyword.');
        const result = await authRequest('register', { name, email, password, ...(superAdminRegistration ? { superAdminKeyword } : {}) });
        setChallengeId(result.challengeId); setResendAt(Date.now() + result.resendAfter * 1000);
        setPassword(''); setSuperAdminKeyword(''); setMode('verify'); setMessage(result.message);
      } else {
        const authMode = mode;
        const result = await authRequest(authMode === 'verify' ? 'verify-email' : 'login', authMode === 'verify' ? { challengeId, code } : { email, password });
        trackEvent(authMode === 'verify' ? 'signup' : 'login');
        setPassword(''); setCode(''); onAuthenticated(result.user);
      }
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  };
  const resend = async () => {
    if (busy || remaining) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await authRequest('resend-code', { challengeId });
      setResendAt(Date.now() + result.resendAfter * 1000); setMessage(result.message); setCode('');
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  };
  const verifying = mode === 'verify';
  return <main className="auth-layout min-h-screen lg:grid lg:grid-cols-[1fr_1fr]">
    <section className="auth-story relative flex min-h-screen flex-col justify-between overflow-hidden p-6 text-[#17140d] sm:p-10 xl:p-14">
      <div className="relative z-10 flex items-center justify-between"><Brand/><nav className="hidden gap-6 text-sm font-semibold xl:flex"><a href="#product">Product</a><a href="#features">Features</a><a href="#sign-in">Docs</a></nav><a className="memphis-button memphis-teal px-5 py-2.5 text-sm" href="#sign-in">Start free →</a></div>
      <div className="relative z-10 max-w-2xl py-8">
        <p className="memphis-tag mb-6 inline-flex items-center gap-2 rounded-full bg-[#6b5be6] px-4 py-2 text-xs font-bold text-white"><i className="h-2 w-2 rounded-full bg-[#ffc531]"/> DESIGNED TO SHIP</p>
        <h1 className="display-heading text-[clamp(3.2rem,5.4vw,5rem)] leading-[.96]">Convert designs that <span className="marker marker-yellow">actually</span> work in <span className="marker marker-teal">code.</span></h1>
        <p className="mt-6 max-w-md text-lg leading-7 text-[#514c43]">Turn Figma frames into responsive Tailwind, HTML, React, or Vue. Keep the details that make your design yours.</p>
        <div className="mt-7 flex flex-wrap gap-4"><a className="memphis-button memphis-coral px-6 py-3.5" href="#sign-in">Start building →</a><a className="memphis-button bg-white px-6 py-3.5" href="#product">See how it works</a></div>
        <div id="product" className="dashboard-card mt-8" aria-label="Preview of the design conversion workspace"><div className="dashboard-top"><span className="flex gap-1.5"><i className="bg-[#ff5b57]"/><i className="bg-[#ffc531]"/><i className="bg-[#12b3a4]"/></span><strong>design.fig · New landing page</strong><span className="text-xs">•••</span></div><div className="p-4"><div className="flex items-center justify-between"><div><small className="text-[10px] text-[#777166]">FRAME TO CODE</small><h3 className="display-heading text-lg">Ready for your next idea</h3></div><span className="rounded-full border-2 border-[#17140d] bg-[#12b3a4] px-2 py-1 text-[10px] font-bold text-white">READY</span></div><div className="chart-panel mt-3"><div className="flex h-20 items-end justify-around gap-2"><span className="chart-bar h-[44%] bg-[#ffc531]"/><span className="chart-bar h-[62%] bg-[#ff5b57]"/><span className="chart-bar h-[52%] bg-[#6b5be6]"/><span className="chart-bar h-[82%] bg-[#12b3a4]"/><span className="chart-bar h-[70%] bg-[#3aa0ff]"/><span className="chart-bar h-[96%] bg-[#ff5b57]"/></div><div className="mt-2 flex justify-between text-[8px] text-[#777166]"><span>HTML</span><span>TAILWIND</span><span>REACT</span><span>VUE</span></div></div><div className="mt-3 space-y-1.5 text-[10px] font-semibold"><div className="task-row"><b>&#10003;</b> Keep your layout and styling</div><div className="task-row"><b>&#10003;</b> Preserve editable artwork</div></div></div></div>
      </div>
      <div className="relative z-10 flex flex-wrap gap-x-6 gap-y-2 border-t-2 border-[#17140d]/15 pt-5 text-xs font-semibold text-[#686256]"><span>Editable output</span><span>Responsive layouts</span><span>Your private workspace</span></div>
    </section>
    <section id="sign-in" className="flex min-h-screen flex-col bg-[#f5efe2] px-6 py-8 sm:px-12 lg:px-16">
      <div className="flex items-center justify-between gap-5 lg:justify-end"><span className="lg:hidden"><Brand/></span>{superAdminRegistration ? <a href="/" className="text-xs font-semibold text-violet-700 underline-offset-4 hover:underline">Back to sign in â†—</a> : <span className="text-xs text-slate-500">{mode === 'login' ? 'New around here?' : 'Already have an account?'} <button type="button" disabled={busy} onClick={() => switchMode(mode === 'login' ? 'register' : 'login')} className="ml-2 font-semibold text-violet-700 underline-offset-4 hover:underline disabled:opacity-50">{mode === 'login' ? 'Create an account' : 'Sign in'} â†—</button></span>}</div>
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-14">
        <p className="mb-5 text-[10px] font-semibold uppercase tracking-[.24em] text-violet-600">{verifying ? 'One last step' : mode === 'forgot' || mode === 'reset' ? 'Account recovery' : superAdminRegistration ? 'Super Admin setup' : mode === 'register' ? 'Start building' : 'Your workspace awaits'}</p>
        <h2 className="text-4xl font-semibold tracking-[-.04em] text-slate-950">{verifying ? 'Check your inbox.' : mode === 'forgot' ? 'Reset your password.' : mode === 'reset' ? 'Choose a new password.' : superAdminRegistration ? 'Create a Super Admin account.' : mode === 'register' ? 'Make room for ideas.' : 'Welcome back.'}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-500">{verifying ? <>Enter the six-digit code sent to <strong className="break-all font-medium text-slate-800">{email}</strong>. It expires in 10 minutes.</> : mode === 'forgot' ? 'If an account exists for this email, we will send a password reset link.' : mode === 'reset' ? 'Choose a new password with at least 15 characters.' : superAdminRegistration ? 'Enter the private creation keyword and verify your email to enable Super Admin access.' : mode === 'register' ? 'Create your account. Weâ€™ll verify your email before you enter.' : 'Sign in to your designs, exports, and everything in between.'}</p>
        {notice && <p role="status" className="mt-5 border-l-2 border-violet-500 bg-violet-50 p-3 text-xs leading-5 text-violet-900">{notice}</p>}
        <form onSubmit={submit} className="mt-8 space-y-5">
          <fieldset disabled={busy} className="space-y-5 disabled:opacity-60">
            {mode === 'register' && <div><label htmlFor="auth-name" className="field-label">Your name</label><input id="auth-name" className="auth-input" autoComplete="name" required minLength={2} maxLength={80} value={name} onChange={event => setName(event.target.value)} placeholder="How should we call you?"/></div>}
            {mode === 'register' && superAdminRegistration && <div><label htmlFor="auth-super-admin-keyword" className="field-label">Super Admin creation keyword</label><input id="auth-super-admin-keyword" className="auth-input" type="password" autoComplete="off" required maxLength={256} value={superAdminKeyword} onChange={event => setSuperAdminKeyword(event.target.value)} placeholder="Enter the private keyword"/><p className="mt-2 text-[11px] leading-5 text-slate-400">The keyword is checked securely by the backend.</p></div>}
            {!verifying && mode !== 'forgot' && mode !== 'reset' && <><div><label htmlFor="auth-email" className="field-label">Email address</label><input id="auth-email" className="auth-input" type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com"/></div><div><label htmlFor="auth-password" className="field-label">Password</label><div className="relative"><input id="auth-password" className="auth-input pr-16" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required minLength={mode === 'register' ? 15 : 1} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === 'register' ? 'A long, memorable passphrase' : 'Enter your password'}/><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-4 text-[11px] font-semibold text-slate-500">{showPassword ? 'Hide' : 'Show'}</button></div>{mode === 'register' && <p className="mt-2 text-[11px] leading-5 text-slate-400">15â€“128 characters. A few memorable words work well.</p>}</div></>}
            {mode === 'forgot' && <div><label htmlFor="auth-email" className="field-label">Email address</label><input id="auth-email" className="auth-input" type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com"/></div>}{mode === 'reset' && <div><label htmlFor="auth-password" className="field-label">New password</label><input id="auth-password" className="auth-input" type="password" autoComplete="new-password" required minLength={15} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 15 characters"/></div>}{verifying && <div><label htmlFor="auth-code" className="field-label">Verification code</label><input id="auth-code" className="auth-input text-center font-mono text-2xl tracking-[.4em]" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required maxLength={6} value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" autoFocus/></div>}
          </fieldset>
          {error && <p role="alert" className="border-l-2 border-red-500 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">{error}</p>}
          {message && <p role="status" className="border-l-2 border-emerald-500 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800">{message}</p>}
          <button type="submit" disabled={busy} className="flex w-full items-center justify-between bg-violet-600 px-5 py-4 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60"><span>{busy ? 'Please waitâ€¦' : verifying ? 'Verify email & enter' : mode === 'forgot' ? 'Send reset link' : mode === 'reset' ? 'Reset password' : mode === 'register' ? 'Create account' : 'Sign in'}</span><span aria-hidden="true">â†’</span></button>
        </form>
        {!superAdminRegistration && mode === 'login' && <button type="button" onClick={() => { switchMode('forgot'); setMessage(''); }} className="mt-4 w-full text-center text-xs font-semibold text-violet-700 hover:underline">Forgot password?</button>}
        {verifying && <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs"><button type="button" onClick={resend} disabled={busy || remaining > 0} className="font-semibold text-violet-700 disabled:text-slate-400">{remaining > 0 ? `Resend in ${remaining}s` : 'Resend code'}</button><button type="button" disabled={busy} onClick={() => switchMode('register')} className="text-slate-500 hover:text-slate-800">Change email</button></div>}
        <div className="mt-9 flex items-center gap-3 border-t border-slate-200 pt-6 text-[11px] leading-5 text-slate-500"><svg className="shrink-0 text-violet-500" width="16" height="18" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M10 1L2 4v6c0 5 8 10 8 10s8-5 8-10V4L10 1Z"/><path d="m6 10 3 3 5-6"/></svg><span>Email verified accounts. Your design history stays private.</span></div>
      </div>
      <p className="text-center text-[10px] tracking-wide text-slate-400">FRAME TO CODE Â· BUILT FOR YOUR NEXT CHAPTER</p>
      {!superAdminRegistration && mode === 'login' && <a href="/super-admin/register" className="mt-3 text-center text-[10px] text-slate-400 underline-offset-4 hover:text-violet-700 hover:underline">Super Admin registration</a>}
    </section>
    <section className="memphis-logos lg:col-span-2"><span>BUILT FOR TEAMS WHO SHIP</span><strong>FIGMA</strong><strong>TAILWIND</strong><strong>REACT</strong><strong>HTML</strong><strong>VUE</strong></section>
    <section id="features" className="memphis-features lg:col-span-2"><p className="memphis-tag inline-flex rounded-full bg-[#6b5be6] px-4 py-2 text-xs font-bold text-white">WHY TEAMS SWITCH</p><h2 className="display-heading mx-auto mt-5 max-w-2xl text-4xl leading-tight sm:text-5xl">From frame to finished. <span className="marker marker-yellow">Keep the momentum.</span></h2><div className="mt-10 grid gap-6 md:grid-cols-3"><article className="feature-card"><span className="feature-icon bg-[#ff5b57]">✳</span><h3 className="display-heading mt-6 text-2xl">Layouts that last</h3><p className="mt-3 text-sm leading-6 text-[#5b554b]">Responsive output keeps your original structure intact across screen sizes.</p></article><article className="feature-card"><span className="feature-icon bg-[#12b3a4]">↗</span><h3 className="display-heading mt-6 text-2xl">Code you can own</h3><p className="mt-3 text-sm leading-6 text-[#5b554b]">Export editable HTML, Tailwind CSS, React, or Vue and make it yours.</p></article><article className="feature-card"><span className="feature-icon bg-[#6b5be6]">◎</span><h3 className="display-heading mt-6 text-2xl">Made for the crew</h3><p className="mt-3 text-sm leading-6 text-[#5b554b]">Keep your design history in a private workspace built for real projects.</p></article></div></section>
  </main>;
}
