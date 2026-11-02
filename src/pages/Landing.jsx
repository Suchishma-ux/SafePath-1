import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, BellRing, Compass, Info, Lightbulb, MapPinned, Menu, Share2, ShieldCheck, Siren, Users, X, Sparkles, Route as RouteIcon,
} from 'lucide-react'
import Logo from '../components/Logo'
import HeroIllustration from '../components/HeroIllustration'
import { Button } from '../components/ui'
import { useApp } from '../context/AppContext'

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'how', label: 'How It Works' },
  { id: 'about', label: 'About' },
]

const FEATURES = [
  { icon: Compass, title: 'Smarter route suggestions', text: 'Compares routes using available data – lighting, open places nearby, time of day and traffic – not just speed.' },
  { icon: RouteIcon, title: 'Journey monitoring', text: 'Follow your progress, see your ETA and get a heads-up if you drift away from the planned route.' },
  { icon: Share2, title: 'Live status sharing', text: 'Choose which trusted contacts can follow your journey, and switch sharing off whenever you like.' },
  { icon: BellRing, title: 'Route deviation alerts', text: 'A quick "are you OK?" prompt when your path changes unexpectedly, so a false alarm is one tap away.' },
  { icon: Siren, title: 'User-activated SOS', text: 'You are always in control: nothing is sent until you confirm. (In this prototype SOS is fully simulated.)' },
  { icon: Users, title: 'Trusted contacts', text: 'Add people you trust, set their relationship and decide what each one can see or receive.' },
]

const STEPS = [
  { n: 1, title: 'Tell us where you are going', text: 'Search a destination from your dashboard.' },
  { n: 2, title: 'Compare route options', text: 'See time, distance and the safety-related data behind each suggestion.' },
  { n: 3, title: 'Travel with support', text: 'Start your journey, share status with trusted contacts and get deviation prompts.' },
  { n: 4, title: 'Arrive and check in', text: 'Complete the journey and let your contacts know you got there.' },
]

export default function Landing() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { user, login } = useApp()

  const go = (id) => {
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const start = () => navigate(user ? '/app' : '/auth?mode=signup')
  const demo = () => {
    login({ demo: true })
    navigate('/app')
  }

  return (
    <div className="bg-white">
      {/* ---------- hero ---------- */}
      <section id="home" className="gradient-hero relative overflow-hidden text-white">
        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <button onClick={() => go('home')} aria-label="SafePath home">
            <Logo light />
          </button>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {LINKS.map((l) => (
              <button key={l.id} onClick={() => go(l.id)} className="text-sm font-semibold text-white/85 transition hover:text-white">
                {l.label}
              </button>
            ))}
            <Link to={user ? '/app' : '/auth'} className="rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-brand-700 shadow-soft transition hover:-translate-y-0.5">
              {user ? 'Dashboard' : 'Login'}
            </Link>
          </nav>
          <button className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>
        </header>
        {open && (
          <div className="relative z-20 mx-5 mb-2 rounded-3xl bg-white p-3 text-ink-900 shadow-lift md:hidden animate-fade-up">
            {LINKS.map((l) => (
              <button key={l.id} onClick={() => go(l.id)} className="block w-full rounded-2xl px-4 py-3 text-left font-semibold hover:bg-brand-50">
                {l.label}
              </button>
            ))}
            <Link to={user ? '/app' : '/auth'} className="mt-1 block rounded-2xl gradient-brand px-4 py-3 text-center font-bold text-white">
              {user ? 'Dashboard' : 'Login'}
            </Link>
          </div>
        )}

        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-5 pb-20 pt-6 sm:px-8 lg:grid-cols-2 lg:pb-28 lg:pt-12">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> Hackathon prototype
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Your Safety.<br />Your Journey.<br />
              <span className="text-brand-200">Your Confidence.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              SafePath helps women travelling alone choose routes using more than speed – lighting, nearby public places, time of day and traffic – then supports the journey with live status sharing, deviation prompts and a user-activated SOS.
            </p>
            <p className="mt-3 text-sm font-semibold text-brand-200">Not just the fastest way home. A smarter way to get there.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button variant="white" size="lg" onClick={start}>
                Get Started <ArrowRight className="h-5 w-5" />
              </Button>
              <Button variant="ghostLight" size="lg" onClick={() => go('features')}>
                Explore Features
              </Button>
            </div>
            <button onClick={demo} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white/90 underline-offset-4 hover:underline">
              <MapPinned className="h-4 w-4" aria-hidden /> Skip sign-up – try the demo
            </button>
          </div>
          <div className="mx-auto w-full max-w-lg lg:max-w-none">
            <HeroIllustration className="h-auto w-full drop-shadow-2xl" />
          </div>
        </div>
        <div className="pointer-events-none absolute -bottom-px left-0 right-0 h-12 bg-white" style={{ clipPath: 'ellipse(75% 100% at 50% 100%)' }} />
      </section>

      {/* ---------- features ---------- */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-4 px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">Features</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Everything for the walk, ride or commute home</h2>
          <p className="mt-3 text-ink-500">One platform that combines smart navigation, journey tracking and support when you want it.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <article key={title} className="card group p-6 transition duration-300 hover:-translate-y-1.5 hover:shadow-lift animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}>
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-600 transition group-hover:gradient-brand group-hover:text-white">
                <Icon className="h-6 w-6" aria-hidden />
              </div>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- how it works ---------- */}
      <section id="how" className="scroll-mt-4 bg-lavender-100 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600">How it works</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">From “where to?” to “I’ve arrived”</h2>
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <li key={s.n} className="card relative p-6">
                <span className="gradient-brand grid h-10 w-10 place-items-center rounded-full text-lg font-extrabold text-white shadow-soft">{s.n}</span>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-ink-500">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Button size="lg" onClick={demo} icon={ArrowRight}>Try the demo journey</Button>
          </div>
        </div>
      </section>

      {/* ---------- about ---------- */}
      <section id="about" className="mx-auto grid max-w-7xl scroll-mt-4 items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600">About SafePath</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Built for students, professionals and solo travellers</h2>
          <p className="mt-4 leading-relaxed text-ink-500">
            Most navigation apps answer one question: what is the fastest way? SafePath adds a second one: which option fits me best right now? It brings together the information that matters to a woman travelling alone, and keeps her trusted people in the loop on her terms.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {['Female college students heading back to hostels late', 'Working women commuting after office hours', 'Anyone travelling alone in an unfamiliar area'].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="card border-brand-200 bg-gradient-to-br from-brand-50 to-white p-7">
          <div className="flex items-center gap-3 text-brand-700">
            <Info className="h-6 w-6" aria-hidden />
            <h3 className="text-lg font-extrabold">Honest by design</h3>
          </div>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-700">
            <li className="flex gap-3"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />No route is ever guaranteed safe. Suggestions reflect the data available and are one input to your own judgement.</li>
            <li className="flex gap-3"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />This prototype runs on clearly-labelled sample data. Locations, routes and contacts are simulated.</li>
            <li className="flex gap-3"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />SOS here is a simulation. In a real emergency, contact your local emergency number (112 in India).</li>
          </ul>
        </div>
      </section>

      {/* ---------- footer ---------- */}
      <footer className="gradient-hero text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-10 text-center sm:px-8 md:flex-row md:text-left">
          <div>
            <Logo light />
            <p className="mt-3 max-w-sm text-sm text-white/75">Not just the fastest way home. A smarter way to get there.</p>
          </div>
          <nav className="flex flex-wrap justify-center gap-6 text-sm font-semibold text-white/85" aria-label="Footer">
            {LINKS.map((l) => (
              <button key={l.id} onClick={() => go(l.id)} className="hover:text-white">{l.label}</button>
            ))}
            <Link to="/auth" className="hover:text-white">Login</Link>
          </nav>
        </div>
        <p className="border-t border-white/15 px-5 py-4 text-center text-xs text-white/65">© {new Date().getFullYear()} SafePath · Hackathon prototype · Sample data only</p>
      </footer>
    </div>
  )
}
