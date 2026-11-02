import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Lock, Mail, PlayCircle, ShieldCheck, User } from 'lucide-react'
import Logo from '../components/Logo'
import { Button, Field } from '../components/ui'
import { useApp } from '../context/AppContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validate(mode, v) {
  const e = {}
  if (mode === 'signup' && v.name.trim().length < 2) e.name = 'Please enter your full name.'
  if (!v.email.trim()) e.email = 'Email is required.'
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.'
  if (!v.password) e.password = 'Password is required.'
  else if (mode === 'signup' && (v.password.length < 8 || !/\d/.test(v.password) || !/[a-zA-Z]/.test(v.password)))
    e.password = 'Use at least 8 characters, including a letter and a number.'
  else if (mode === 'login' && v.password.length < 6) e.password = 'Password must be at least 6 characters.'
  if (mode === 'signup' && v.confirm !== v.password) e.confirm = 'Passwords do not match.'
  return e
}

export default function Auth() {
  const [params, setParams] = useSearchParams()
  const mode = params.get('mode') === 'signup' ? 'signup' : 'login'
  const { user, login, toast } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to={location.state?.from ?? '/app'} replace />

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }
  const switchMode = (m) => {
    setErrors({})
    setParams(m === 'signup' ? { mode: 'signup' } : {})
  }

  const finish = (payload, msg) => {
    login(payload)
    toast(msg)
    navigate(location.state?.from ?? '/app', { replace: true })
  }

  const submit = (e) => {
    e.preventDefault()
    const er = validate(mode, values)
    setErrors(er)
    if (Object.keys(er).length) return
    setLoading(true)
    // Demo auth: simulated delay, nothing is sent anywhere and no password is stored.
    setTimeout(() => {
      setLoading(false)
      finish(
        { name: values.name.trim(), email: values.email.trim() },
        mode === 'signup' ? 'Account created (demo)' : 'Welcome back!',
      )
    }, 900)
  }

  const demo = () => finish({ demo: true }, 'Signed in with the demo account')

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* brand panel */}
      <aside className="gradient-hero relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex">
        <Link to="/"><Logo light /></Link>
        <div>
          <h2 className="text-4xl font-extrabold leading-tight">A smarter way<br />to get there.</h2>
          <p className="mt-4 max-w-md text-white/80">Compare routes using the data that matters, share your journey with people you trust, and stay in control of every alert.</p>
          <ul className="mt-8 space-y-3 text-sm font-semibold">
            {['Route suggestions beyond “fastest”', 'Live journey status for trusted contacts', 'User-activated SOS (simulated in this prototype)'].map((t) => (
              <li key={t} className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-brand-200" /> {t}</li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-white/60">Hackathon prototype · sample data only</p>
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/5" />
      </aside>

      <main className="flex items-center justify-center bg-lavender-50 px-5 py-10">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link to="/"><Logo /></Link>
          </div>
          <Link to="/" className="mb-5 hidden items-center gap-2 text-sm font-semibold text-ink-500 hover:text-brand-700 lg:inline-flex">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>

          <div className="card p-7 sm:p-8">
            <div role="tablist" aria-label="Authentication" className="mb-6 grid grid-cols-2 rounded-2xl bg-brand-50 p-1">
              {[['login', 'Log in'], ['signup', 'Sign up']].map(([m, label]) => (
                <button key={m} role="tab" aria-selected={mode === m} onClick={() => switchMode(m)} className={`rounded-xl py-2.5 text-sm font-bold transition ${mode === m ? 'bg-white text-brand-700 shadow-soft' : 'text-ink-500'}`}>
                  {label}
                </button>
              ))}
            </div>
            <h1 className="text-2xl font-extrabold">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
            <p className="mt-1 text-sm text-ink-500">{mode === 'signup' ? 'Takes less than a minute.' : 'Log in to plan your next journey.'}</p>

            <form onSubmit={submit} noValidate className="mt-6 space-y-4">
              {mode === 'signup' && <Field label="Full name" icon={User} placeholder="Aarya Kapoor" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />}
              <Field label="Email" icon={Mail} type="email" placeholder="you@example.com" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
              <Field label="Password" icon={Lock} reveal placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={values.password} onChange={set('password')} error={errors.password} />
              {mode === 'signup' && <Field label="Confirm password" icon={Lock} reveal placeholder="Repeat password" autoComplete="new-password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} />}
              <Button type="submit" size="lg" loading={loading} className="w-full">
                {loading ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-ink-300">
              <span className="h-px flex-1 bg-brand-100" /> or <span className="h-px flex-1 bg-brand-100" />
            </div>
            <Button variant="soft" size="lg" icon={PlayCircle} onClick={demo} className="w-full">
              Continue in demo mode
            </Button>
            <p className="mt-4 text-center text-xs leading-relaxed text-ink-400">
              Demo authentication only: nothing is sent to a server and passwords are never stored. Demo mode loads sample contacts and journey history.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
