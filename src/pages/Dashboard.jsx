import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, History, MapPin, Navigation, Route as RouteIcon, Search, Share2, Siren, UserPlus } from 'lucide-react'
import { Avatar, Badge, Button, Card, EmptyState } from '../components/ui'
import { BatteryCard, NetworkCard, WeatherCard } from '../components/StatusCards'
import { useApp } from '../context/AppContext'
import { PLACES } from '../data/demo'
import { formatDate, formatKm, formatMinutes, greeting } from '../utils/geo'

const STATUS = {
  active: { label: 'In progress', tone: 'green' },
  paused: { label: 'Paused', tone: 'amber' },
  deviated: { label: 'Off route', tone: 'rose' },
  arrived: { label: 'Arrived', tone: 'green' },
  completed: { label: 'Completed', tone: 'gray' },
}

export default function Dashboard() {
  const { user, journey, contacts, history, setPlan, prefs } = useApp()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const first = user.name.split(' ')[0]

  const search = (text) => {
    const query = (text ?? q).trim()
    if (!query) return
    setPlan((p) => ({ ...p, query, destination: null, routes: [], selectedId: null, autoSearch: true }))
    navigate('/app/navigate')
  }

  const showJourney = journey && journey.status !== 'completed'
  const recent = prefs.privacy.hideHistory ? [] : history.slice(0, 3)

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <p className="text-sm font-semibold text-brand-600">{greeting()}</p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome, {first} 👋</h1>
        <p className="mt-1 text-ink-500">Where are we heading today?</p>
      </div>

      {/* destination search */}
      <Card className="gradient-hero border-0 p-5 text-white sm:p-7">
        <form onSubmit={(e) => { e.preventDefault(); search() }} role="search" className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="dash-search" className="sr-only">Destination</label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" aria-hidden />
            <input
              id="dash-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a destination, e.g. Home, Central Library"
              className="h-14 w-full rounded-2xl bg-white pl-12 pr-4 text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-4 focus:ring-white/40"
            />
          </div>
          <Button type="submit" variant="white" size="lg" icon={Navigation} disabled={!q.trim()}>Find routes</Button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          {PLACES.slice(0, 4).map((p) => (
            <button key={p.id} onClick={() => search(p.name)} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold backdrop-blur transition hover:bg-white/25">
              <MapPin className="h-3.5 w-3.5" aria-hidden /> {p.name.split(' – ')[0]}
            </button>
          ))}
        </div>
      </Card>

      {/* quick actions */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <QuickAction to="/app/navigate" icon={Navigation} label="Navigate" tone="brand" />
        <QuickAction to="/app/sos" icon={Siren} label="SOS" tone="rose" />
        <QuickAction to="/app/journey" icon={Share2} label="Share journey" tone="brand" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* current journey */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold"><RouteIcon className="h-5 w-5 text-brand-600" aria-hidden /> Current journey</h2>
            {showJourney && <Badge tone={STATUS[journey.status].tone}>{STATUS[journey.status].label}</Badge>}
          </div>
          {showJourney ? (
            <div className="mt-4">
              <p className="font-bold">{journey.start.name.split(' (')[0]} <ArrowRight className="mx-1 inline h-4 w-4 text-ink-400" /> {journey.destination.name}</p>
              <p className="text-sm text-ink-500">{journey.route.name} · ETA {journey.etaLabel}</p>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-valuenow={Math.round(journey.progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Journey progress">
                <div className="gradient-brand h-full rounded-full transition-all duration-500" style={{ width: `${journey.progress}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-xs font-semibold text-ink-500">
                <span>{Math.round(journey.progress)}% complete</span>
                <span>{formatKm(journey.remainingKm)} left</span>
              </div>
              <Button className="mt-4" onClick={() => navigate('/app/journey')} icon={ArrowRight}>Open live tracking</Button>
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                icon={Navigation}
                title="No journey in progress"
                text="Search a destination to compare route options and start a monitored journey."
                action={<Button onClick={() => navigate('/app/navigate')} icon={Navigation}>Plan a route</Button>}
              />
            </div>
          )}
        </Card>

        {/* contacts summary */}
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Trusted contacts</h2>
            <Link to="/app/contacts" className="text-sm font-semibold text-brand-600 hover:underline">Manage</Link>
          </div>
          {contacts.length ? (
            <>
              <ul className="mt-4 space-y-3">
                {contacts.slice(0, 3).map((c) => (
                  <li key={c.id} className="flex items-center gap-3">
                    <Avatar name={c.name} size="sm" tone="soft" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{c.name}</p>
                      <p className="text-xs text-ink-500">{c.relation}</p>
                    </div>
                    {c.shareLocation && <Badge tone="green">Sees journey</Badge>}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-ink-500">{contacts.length} trusted contact{contacts.length === 1 ? '' : 's'} · {contacts.filter((c) => c.shareLocation).length} can follow your journey</p>
            </>
          ) : (
            <div className="mt-4 text-center">
              <p className="text-sm text-ink-500">No trusted contacts yet. Add someone who should be told when you travel.</p>
              <Button className="mt-4" variant="soft" icon={UserPlus} onClick={() => navigate('/app/contacts')}>Add a contact</Button>
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <WeatherCard />
        <BatteryCard />
        <NetworkCard />
      </div>

      {/* recent journeys */}
      <Card>
        <h2 className="flex items-center gap-2 text-lg font-bold"><History className="h-5 w-5 text-brand-600" aria-hidden /> Recent journeys</h2>
        {recent.length ? (
          <ul className="mt-4 divide-y divide-brand-100">
            {recent.map((h) => (
              <li key={h.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-100 text-brand-600"><MapPin className="h-5 w-5" aria-hidden /></div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{h.from} → {h.to}</p>
                  <p className="text-xs text-ink-500">{h.routeName} · {formatKm(h.km)} · {formatMinutes(h.minutes)}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-ink-500">
                  {h.sample && <Badge tone="amber">Sample</Badge>}
                  <Clock className="h-3.5 w-3.5" aria-hidden /> {formatDate(h.date)}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-500">{prefs.privacy.hideHistory ? 'Journey history is hidden in your privacy settings.' : 'Completed journeys will appear here.'}</p>
        )}
      </Card>
    </div>
  )
}

function QuickAction({ to, icon: Icon, label, tone }) {
  return (
    <Link
      to={to}
      className={`card flex flex-col items-center gap-2 p-4 text-center text-sm font-bold transition hover:-translate-y-1 hover:shadow-lift sm:flex-row sm:justify-center sm:gap-3 sm:p-5 ${tone === 'rose' ? 'text-rose-600' : 'text-brand-700'}`}
    >
      <span className={`grid h-11 w-11 place-items-center rounded-2xl ${tone === 'rose' ? 'bg-rose-100' : 'bg-brand-100'}`}>
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      {label}
    </Link>
  )
}
