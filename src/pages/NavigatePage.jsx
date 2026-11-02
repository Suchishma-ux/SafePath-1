import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Car, Check, Clock, Footprints, Info, Lightbulb, MapPin, Moon, Navigation, Search, Store, Sun, TrafficCone, Users, Play } from 'lucide-react'
import MapView from '../components/MapView'
import { Badge, Button, Card, EmptyState, PageHeader, Skeleton } from '../components/ui'
import { useApp } from '../context/AppContext'
import { PLACES, START } from '../data/demo'
import { buildRoutes, resolveDestination } from '../data/routes'
import { formatKm, formatMinutes } from '../utils/geo'

const tone = { Good: 'green', Mixed: 'amber', Limited: 'rose', Light: 'green', Moderate: 'amber', Heavy: 'rose' }

export default function NavigatePage() {
  const { plan, setPlan, journey, startJourney, toast } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState(plan.query ?? '')
  const [focus, setFocus] = useState(false)
  const [loading, setLoading] = useState(false)
  const timer = useRef(null)

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PLACES.filter((p) => !q || p.name.toLowerCase().includes(q))
  }, [query])

  const search = (text = query, opts = plan) => {
    const t = text.trim()
    if (!t) {
      toast('Enter a destination first', 'warn')
      return
    }
    setLoading(true)
    setFocus(false)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const dest = resolveDestination(t, PLACES, START)
      const routes = buildRoutes({ start: START, dest, mode: opts.mode, when: opts.when })
      setPlan((p) => ({ ...p, query: dest.name, destination: dest, routes, selectedId: routes.find((r) => r.recommended).id, autoSearch: false }))
      setQuery(dest.name)
      setLoading(false)
    }, 900) // simulated lookup so the loading state is visible
  }

  // auto-run when arriving from the dashboard search
  useEffect(() => {
    if (plan.autoSearch && plan.query) search(plan.query)
    return () => clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // changing mode / time of day re-scores the existing destination
  const rescore = (patch) => {
    const next = { ...plan, ...patch }
    if (plan.destination) {
      const routes = buildRoutes({ start: START, dest: plan.destination, mode: next.mode, when: next.when })
      const keep = routes.find((r) => r.id === plan.selectedId)
      setPlan({ ...next, routes, selectedId: (keep ?? routes[0]).id })
    } else setPlan(next)
  }

  const selected = plan.routes.find((r) => r.id === plan.selectedId)
  const journeyRunning = journey && journey.status !== 'completed'

  const start = () => {
    startJourney(selected, plan.destination, START)
    toast('Demo journey started')
    navigate('/app/journey')
  }

  return (
    <div>
      <PageHeader title="Smart navigation" subtitle="Compare routes using the data available – not just speed." />

      <div className="grid gap-5 lg:grid-cols-[430px_1fr]">
        <div className="order-2 space-y-4 lg:order-1">
          {/* search */}
          <Card className="relative z-30 p-4">
            <form onSubmit={(e) => { e.preventDefault(); search() }} role="search">
              <label htmlFor="dest" className="mb-1.5 block text-sm font-semibold text-ink-700">Destination</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden />
                <input
                  id="dest"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setFocus(true)}
                  onBlur={() => setTimeout(() => setFocus(false), 150)}
                  autoComplete="off"
                  placeholder="Where are you going?"
                  className="h-12 w-full rounded-2xl border border-brand-200 bg-white pl-10 pr-28 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
                />
                <Button type="submit" size="sm" className="absolute right-1.5 top-1/2 -translate-y-1/2" loading={loading}>Search</Button>
                {focus && suggestions.length > 0 && (
                  <ul className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-lift" role="listbox">
                    {suggestions.map((p) => (
                      <li key={p.id}>
                        <button type="button" role="option" aria-selected={false} onMouseDown={() => { setQuery(p.name); search(p.name) }} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-brand-50">
                          <MapPin className="h-4 w-4 text-brand-600" aria-hidden />
                          <span className="flex-1 text-sm font-semibold">{p.name}</span>
                          <span className="text-xs text-ink-400">{p.hint}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p className="mt-2 text-xs text-ink-400">Starting from: {START.name}</p>
            </form>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Segment label="Travel mode" value={plan.mode} onChange={(mode) => rescore({ mode })} options={[{ v: 'walk', label: 'Walk', icon: Footprints }, { v: 'cab', label: 'Cab / auto', icon: Car }]} />
              <Segment label="Time of travel (demo)" value={plan.when} onChange={(when) => rescore({ when })} options={[{ v: 'day', label: 'Daytime', icon: Sun }, { v: 'night', label: '9 PM', icon: Moon }]} />
            </div>
          </Card>

          {/* results */}
          {loading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Finding routes">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}
            </div>
          ) : plan.routes.length ? (
            <>
              <div className="space-y-3" role="radiogroup" aria-label="Route options">
                {plan.routes.map((r) => (
                  <RouteCard key={r.id} route={r} selected={r.id === plan.selectedId} onSelect={() => setPlan((p) => ({ ...p, selectedId: r.id }))} />
                ))}
              </div>
              <div className="flex gap-3 rounded-2xl bg-lavender-100 p-4 text-xs leading-relaxed text-ink-700">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
                <p>
                  <strong>No route is guaranteed safe.</strong> Suggestions are based only on the data available (sample data in this prototype) and are meant to help you decide – always trust your own judgement.
                  {plan.destination?.custom && ' This custom destination’s location is approximated for the demo.'}
                </p>
              </div>
              {journeyRunning ? (
                <Button size="lg" className="w-full" icon={Navigation} onClick={() => navigate('/app/journey')}>A journey is in progress – open it</Button>
              ) : (
                <Button size="lg" className="w-full" icon={Play} onClick={start} disabled={!selected}>Start journey</Button>
              )}
            </>
          ) : (
            <EmptyState icon={Navigation} title="Pick a destination" text="Search above or choose a suggestion to see route options with time, distance and safety-related information." />
          )}
        </div>

        <div className="order-1 h-[300px] overflow-hidden rounded-3xl border border-brand-100 shadow-soft sm:h-[420px] lg:sticky lg:top-6 lg:order-2 lg:h-[calc(100vh-9rem)] lg:min-h-[520px]">
          <MapView start={START} dest={plan.destination} routes={plan.routes} selectedId={plan.selectedId} />
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-ink-400 lg:text-left">Route lines are illustrative demo paths, not real road geometry. Map © OpenStreetMap contributors.</p>
    </div>
  )
}

function Segment({ label, value, onChange, options }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold text-ink-500">{label}</p>
      <div className="grid grid-cols-2 rounded-2xl bg-brand-50 p-1">
        {options.map(({ v, label: l, icon: Icon }) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${value === v ? 'bg-white text-brand-700 shadow-soft' : 'text-ink-500'}`}>
            <Icon className="h-3.5 w-3.5" aria-hidden /> {l}
          </button>
        ))}
      </div>
    </div>
  )
}

function RouteCard({ route: r, selected, onSelect }) {
  return (
    <button
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`card relative w-full p-4 text-left transition duration-200 hover:-translate-y-0.5 ${selected ? 'border-brand-500 ring-2 ring-brand-500 shadow-lift' : 'hover:shadow-lift'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-extrabold">{r.name}</h3>
            {r.recommended && <Badge icon={Check}>Recommended</Badge>}
            {r.isFastest && <Badge tone="gray" icon={Clock}>Fastest</Badge>}
          </div>
          <p className="mt-1 text-xs text-ink-500">{r.note}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xl font-extrabold text-brand-700">{formatMinutes(r.minutes)}</p>
          <p className="text-xs text-ink-500">{formatKm(r.km)}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <Chip icon={Lightbulb} label="Lighting" value={r.lighting} tone={tone[r.lighting]} />
        <Chip icon={Store} label="Open places nearby" value={r.places} tone={r.places >= 7 ? 'green' : r.places >= 4 ? 'amber' : 'rose'} />
        <Chip icon={TrafficCone} label="Traffic" value={r.traffic} tone={tone[r.traffic]} />
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-xs font-semibold text-ink-500">
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden /> Suitability score (demo)</span>
          <span className="text-ink-900">{r.score}/100</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-brand-100">
          <div className="gradient-brand h-full rounded-full transition-all duration-500" style={{ width: `${r.score}%` }} />
        </div>
      </div>
      <p className="mt-2.5 text-xs leading-relaxed text-ink-500">{r.reason}</p>
    </button>
  )
}

function Chip({ icon: Icon, label, value, tone: t }) {
  const colors = { green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-800', rose: 'bg-rose-50 text-rose-700' }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${colors[t]}`}>
      <Icon className="h-3 w-3" aria-hidden /> {label}: {value}
    </span>
  )
}
