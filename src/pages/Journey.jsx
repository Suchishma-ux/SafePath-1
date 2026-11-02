import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, Flag, Navigation, Pause, Play, Share2, Siren, Users, Route as RouteIcon, MapPinned } from 'lucide-react'
import MapView from '../components/MapView'
import { Avatar, Badge, Button, Card, EmptyState, Modal, PageHeader, Toggle } from '../components/ui'
import { useApp } from '../context/AppContext'
import { formatClock, formatKm, formatMinutes } from '../utils/geo'

const STATUS = {
  active: { label: 'In progress', tone: 'green' },
  paused: { label: 'Paused', tone: 'amber' },
  deviated: { label: 'Off planned route', tone: 'rose' },
  arrived: { label: 'Arrived', tone: 'green' },
  completed: { label: 'Completed', tone: 'gray' },
}

export default function Journey() {
  const app = useApp()
  const { journey: j, contacts, toast } = app
  const navigate = useNavigate()
  const [confirmEnd, setConfirmEnd] = useState(false)

  if (!j) {
    return (
      <div>
        <PageHeader title="Live journey" subtitle="Track progress, share status and handle route changes." />
        <EmptyState
          icon={RouteIcon}
          title="No journey started yet"
          text="Choose a destination and a route, then start a monitored demo journey to see live tracking here."
          action={<Button icon={Navigation} onClick={() => navigate('/app/navigate')}>Plan a route</Button>}
        />
      </div>
    )
  }

  const status = STATUS[j.status]
  const finished = j.status === 'completed'
  const sharers = contacts.filter((c) => c.shareLocation)

  const toggleShare = () => {
    app.toggleSharing()
    toast(j.sharing ? 'Sharing stopped' : `Status shared with ${sharers.length} contact${sharers.length === 1 ? '' : 's'} (simulated)`, j.sharing ? 'info' : 'success')
  }
  const complete = () => {
    app.complete()
    setConfirmEnd(false)
    toast('Journey completed and saved to history')
  }

  if (finished) {
    return (
      <div>
        <PageHeader title="Journey complete" />
        <Card className="mx-auto max-w-xl text-center">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 className="h-9 w-9" /></div>
          <h2 className="mt-4 text-2xl font-extrabold">You made it 🎉</h2>
          <p className="mt-1 text-ink-500">{j.destination.name} · {j.route.name}</p>
          <dl className="mt-6 grid grid-cols-3 gap-3 text-sm">
            <Stat label="Distance" value={formatKm(j.route.km)} />
            <Stat label="Time" value={formatMinutes(j.route.minutes)} />
            <Stat label="Shared with" value={j.sharing ? `${sharers.length}` : 'No one'} />
          </dl>
          <p className="mt-5 text-xs text-ink-400">
            {j.sharing && sharers.length ? 'Your contacts would receive an “arrived safely” note (simulated).' : 'Saved to your journey history.'}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button onClick={() => { app.dismiss(); navigate('/app/navigate') }} icon={Navigation}>Plan another journey</Button>
            <Button variant="outline" onClick={() => { app.dismiss(); navigate('/app') }}>Back to dashboard</Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="Live journey" subtitle="Simulated location – no real GPS tracking is used in this prototype.">
        <Badge tone={status.tone} className="px-3.5 py-1.5 text-sm">
          <span className={`mr-1 inline-block h-2 w-2 rounded-full ${j.status === 'active' ? 'animate-pulse bg-emerald-500' : j.status === 'deviated' ? 'animate-pulse bg-rose-500' : 'bg-current'}`} />
          {status.label}
        </Badge>
      </PageHeader>

      {j.status === 'deviated' && (
        <div role="alert" className="mb-5 flex flex-col gap-4 rounded-3xl border-2 border-rose-300 bg-rose-50 p-5 animate-fade-up sm:flex-row sm:items-center">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose-600 text-white"><AlertTriangle className="h-6 w-6" /></div>
          <div className="flex-1">
            <p className="text-lg font-extrabold text-rose-800">You’re off the planned route</p>
            <p className="text-sm text-rose-700">About 250 m from your route. Are you OK? {j.sharing && sharers.length ? 'Your contacts would be notified if you don’t respond (simulated).' : ''}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="white" onClick={() => { app.resolveDeviation('ok'); toast('Marked as OK – alert dismissed') }} icon={CheckCircle2}>I’m OK</Button>
            <Button onClick={() => { app.resolveDeviation('rejoin'); toast('Back on route') }}>Rejoin route</Button>
            <Button variant="danger" onClick={() => navigate('/app/sos')} icon={Siren}>Open SOS</Button>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
        <div className="h-[340px] overflow-hidden rounded-3xl border border-brand-100 shadow-soft sm:h-[460px] lg:h-[620px]">
          <MapView start={j.start} dest={j.destination} routes={[j.route]} selectedId={j.route.id} position={j.position} deviated={j.status === 'deviated'} />
        </div>

        <div className="space-y-4">
          {/* progress */}
          <Card>
            <p className="truncate text-sm text-ink-500">{j.start.name.split(' (')[0]} <ArrowRight className="mx-0.5 inline h-3.5 w-3.5" /> {j.destination.name}</p>
            <div className="mt-3 flex items-end justify-between">
              <p className="text-5xl font-extrabold tracking-tight text-gradient">{Math.round(j.progress)}%</p>
              <div className="text-right">
                <p className="text-xs font-semibold text-ink-500">Estimated arrival</p>
                <p className="flex items-center justify-end gap-1.5 text-xl font-extrabold"><Clock className="h-4 w-4 text-brand-600" aria-hidden /> {j.status === 'arrived' ? 'Arrived' : j.etaLabel}</p>
              </div>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-valuenow={Math.round(j.progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Journey progress">
              <div className="gradient-brand h-full rounded-full transition-all duration-500" style={{ width: `${j.progress}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-xs font-semibold text-ink-500">
              <span>{formatKm(j.remainingKm)} left</span>
              <span>{formatMinutes(j.remainingMin)} remaining</span>
            </div>
            <p className="mt-3 text-xs text-ink-400">Route: {j.route.name}</p>
          </Card>

          {/* controls */}
          <Card>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-ink-400">Demo controls</h2>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="soft" icon={j.status === 'paused' ? Play : Pause} onClick={app.togglePause} disabled={!['active', 'paused'].includes(j.status)}>
                {j.status === 'paused' ? 'Resume' : 'Pause'}
              </Button>
              <Button variant="dangerSoft" icon={AlertTriangle} onClick={() => { app.triggerDeviation(); toast('Route deviation simulated', 'warn') }} disabled={j.status !== 'active'}>
                Simulate deviation
              </Button>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-2xl bg-lavender-100 p-1" role="group" aria-label="Demo speed">
              {[1, 2, 4].map((s) => (
                <button key={s} aria-pressed={j.speed === s} onClick={() => app.setSpeed(s)} className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${j.speed === s ? 'bg-white text-brand-700 shadow-soft' : 'text-ink-500'}`}>
                  {s}× speed
                </button>
              ))}
            </div>
          </Card>

          {/* sharing */}
          <Card>
            <Toggle checked={j.sharing} onChange={toggleShare} label="Share live status" description="Simulated – no message is actually sent." />
            {j.sharing && (
              <div className="mt-1 border-t border-brand-100 pt-3">
                {sharers.length ? (
                  <ul className="space-y-2">
                    {sharers.map((c) => (
                      <li key={c.id} className="flex items-center gap-3 text-sm">
                        <Avatar name={c.name} size="sm" tone="soft" />
                        <span className="flex-1 font-semibold">{c.name}</span>
                        <Badge tone="green" icon={Share2}>Can follow</Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-ink-500">No contact is set to receive journey status. <Link to="/app/contacts" className="font-semibold text-brand-600 underline">Update contacts</Link></p>
                )}
              </div>
            )}
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="danger" size="lg" icon={Siren} onClick={() => navigate('/app/sos')}>SOS</Button>
            <Button size="lg" icon={Flag} onClick={() => (j.status === 'arrived' ? complete() : setConfirmEnd(true))}>Complete journey</Button>
          </div>
        </div>
      </div>

      {/* timeline */}
      <Card className="mt-5">
        <h2 className="flex items-center gap-2 text-lg font-bold"><MapPinned className="h-5 w-5 text-brand-600" aria-hidden /> Journey log</h2>
        <ol className="mt-4 space-y-3">
          {[...j.events].reverse().map((e) => (
            <li key={e.id} className="flex items-start gap-3 text-sm">
              <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${e.type === 'warn' ? 'bg-rose-500' : e.type === 'success' ? 'bg-emerald-500' : 'bg-brand-400'}`} />
              <span className="flex-1">{e.text}</span>
              <span className="text-xs text-ink-400">{formatClock(new Date(e.at))}</span>
            </li>
          ))}
        </ol>
      </Card>

      <Modal
        open={confirmEnd}
        onClose={() => setConfirmEnd(false)}
        title="End journey now?"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmEnd(false)}>Keep going</Button>
            <Button onClick={complete} icon={Flag}>Yes, complete</Button>
          </>
        }
      >
        <p className="text-sm text-ink-500">You are {Math.round(j.progress)}% of the way there. Completing now saves this journey to your history and stops live status sharing.</p>
      </Modal>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl bg-lavender-100 p-3">
      <dt className="text-xs text-ink-500">{label}</dt>
      <dd className="mt-0.5 font-extrabold">{value}</dd>
    </div>
  )
}
