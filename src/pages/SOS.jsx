import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Battery, CheckCircle2, Clock, FileText, Loader2, MapPin, Route as RouteIcon, ShieldAlert, Siren, UserPlus } from 'lucide-react'
import { Avatar, Badge, Button, Card, EmptyState, Modal, PageHeader } from '../components/ui'
import { useApp } from '../context/AppContext'
import { useDeviceStatus } from '../utils/hooks'
import { START } from '../data/demo'
import { formatClock } from '../utils/geo'

export default function SOS() {
  const { user, contacts, journey, toast } = useApp()
  const { battery } = useDeviceStatus()
  const eligible = contacts.filter((c) => c.receiveSOS)
  const [selected, setSelected] = useState(() => new Set(eligible.map((c) => c.id)))
  const [confirm, setConfirm] = useState(false)
  const [stage, setStage] = useState('idle') // idle | sending | done
  const [sentAt, setSentAt] = useState(null)

  const chosen = eligible.filter((c) => selected.has(c.id))
  const toggle = (id) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  const loc = journey?.position ?? [START.lat, START.lng]
  const live = journey && journey.status !== 'completed'
  const payload = {
    from: user.name,
    time: new Date(),
    location: `${loc[0].toFixed(5)}, ${loc[1].toFixed(5)}`,
    locationNote: live ? 'Simulated live position on journey' : 'Demo starting location (no active journey)',
    journey: live ? `${journey.start.name.split(' (')[0]} → ${journey.destination.name} · ${Math.round(journey.progress)}% complete · ETA ${journey.etaLabel}` : 'No journey in progress',
    battery: `${battery.level}%${battery.source === 'sample' ? ' (sample)' : ''}`,
  }
  const message = `${user.name} has triggered an SOS and may need help. Last known location: ${payload.location}. ${live ? `Journey: ${payload.journey}.` : ''} Battery ${payload.battery}.`

  const simulate = () => {
    setConfirm(false)
    setStage('sending')
    setSentAt(new Date())
    setTimeout(() => {
      setStage('done')
      toast('SOS SIMULATED – no real message was sent', 'warn')
    }, 1800)
  }

  return (
    <div>
      <PageHeader title="Emergency SOS" subtitle="You decide who is alerted, and nothing is sent until you confirm." />

      <div role="status" className="mb-6 flex items-start gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p><strong>SIMULATION ONLY.</strong> This prototype never sends real messages or places calls. In a real emergency, contact your local emergency number (112 in India) or the nearest help.</p>
      </div>

      {!contacts.length ? (
        <EmptyState
          icon={UserPlus}
          title="Add a trusted contact first"
          text="SOS alerts go to people you choose. Add at least one trusted contact to try the flow."
          action={<Link to="/app/contacts"><Button icon={UserPlus}>Add contacts</Button></Link>}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {/* button + contacts */}
          <div className="space-y-5">
            <Card className="flex flex-col items-center py-10 text-center">
              <div className="relative">
                {stage === 'idle' && <span className="absolute inset-0 animate-ring rounded-full bg-rose-400" aria-hidden />}
                <button
                  onClick={() => (chosen.length ? setConfirm(true) : toast('Select at least one contact', 'warn'))}
                  disabled={stage === 'sending'}
                  aria-label="Trigger SOS simulation"
                  className="relative grid h-44 w-44 place-items-center rounded-full bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-[0_20px_50px_-12px_rgba(225,29,72,.7)] transition hover:scale-105 active:scale-95 disabled:opacity-70 sm:h-52 sm:w-52"
                >
                  {stage === 'sending' ? <Loader2 className="h-16 w-16 animate-spin" /> : <span className="text-5xl font-black tracking-wider">SOS</span>}
                </button>
              </div>
              <p className="mt-6 text-sm font-semibold text-ink-700">
                {stage === 'sending' ? 'Preparing simulated alert…' : 'Tap to prepare an alert'}
              </p>
              <p className="mt-1 text-xs text-ink-400">You’ll get a confirmation step before anything happens.</p>
            </Card>

            <Card>
              <h2 className="text-lg font-bold">Who should be alerted?</h2>
              <p className="text-xs text-ink-500">Only contacts who opted in to receive SOS alerts are listed.</p>
              {eligible.length ? (
                <ul className="mt-3 space-y-2">
                  {eligible.map((c) => (
                    <li key={c.id}>
                      <label className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition ${selected.has(c.id) ? 'border-brand-400 bg-brand-50' : 'border-brand-100'}`}>
                        <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggle(c.id)} className="h-5 w-5 rounded accent-brand-600" />
                        <Avatar name={c.name} size="sm" tone="soft" />
                        <span className="flex-1"><span className="block text-sm font-bold">{c.name}</span><span className="text-xs text-ink-500">{c.relation} · {c.phone}</span></span>
                      </label>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-ink-500">No contact is set to receive SOS alerts. <Link to="/app/contacts" className="font-semibold text-brand-600 underline">Update sharing preferences</Link>.</p>
              )}
            </Card>
          </div>

          {/* alert preview / result */}
          <div className="space-y-5">
            <Card>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold"><FileText className="h-5 w-5 text-brand-600" aria-hidden /> Alert preview</h2>
                <Badge tone="amber">Simulated</Badge>
              </div>
              <p className="mt-1 text-xs text-ink-500">This is what would be prepared and sent to your selected contacts.</p>
              <dl className="mt-4 space-y-3 text-sm">
                <Row icon={Clock} label="Time" value={formatClock(payload.time)} />
                <Row icon={MapPin} label="Location" value={payload.location} sub={payload.locationNote} />
                <Row icon={RouteIcon} label="Journey" value={payload.journey} />
                <Row icon={Battery} label="Battery" value={payload.battery} />
              </dl>
              <div className="mt-4 rounded-2xl bg-lavender-100 p-4 text-sm leading-relaxed text-ink-700">
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-ink-400">Message</p>
                {message}
              </div>
            </Card>

            {stage !== 'idle' && (
              <Card className="animate-fade-up">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">Delivery (simulated)</h2>
                  <Badge tone={stage === 'done' ? 'green' : 'amber'}>{stage === 'done' ? 'Simulation complete' : 'In progress'}</Badge>
                </div>
                <ul className="mt-3 space-y-2">
                  {chosen.map((c) => (
                    <li key={c.id} className="flex items-center gap-3 rounded-2xl bg-lavender-100 p-3 text-sm">
                      <Avatar name={c.name} size="sm" tone="soft" />
                      <span className="flex-1 font-semibold">{c.name}</span>
                      {stage === 'done' ? <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700"><CheckCircle2 className="h-4 w-4" /> Would be delivered</span> : <Loader2 className="h-4 w-4 animate-spin text-brand-600" />}
                    </li>
                  ))}
                </ul>
                {stage === 'done' && (
                  <>
                    <p className="mt-3 text-xs text-ink-500">Simulated at {formatClock(sentAt)}. No SMS, push notification or call was made.</p>
                    <Button className="mt-3" variant="outline" size="sm" onClick={() => setStage('idle')}>Reset demo</Button>
                  </>
                )}
              </Card>
            )}
          </div>
        </div>
      )}

      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Send SOS alert?"
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirm(false)}>Cancel – I’m OK</Button>
            <Button variant="danger" icon={Siren} onClick={simulate}>Simulate sending</Button>
          </>
        }
      >
        <div className="rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">Demo mode: this will only simulate the alert. Nothing real is sent.</div>
        <p className="mt-4 text-sm text-ink-700">In a live product this would alert <strong>{chosen.length} contact{chosen.length === 1 ? '' : 's'}</strong> with your location and journey details:</p>
        <ul className="mt-2 list-inside list-disc text-sm text-ink-500">{chosen.map((c) => <li key={c.id}>{c.name} ({c.relation})</li>)}</ul>
      </Modal>
    </div>
  )
}

function Row({ icon: Icon, label, value, sub }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-600"><Icon className="h-4 w-4" aria-hidden /></span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold text-ink-400">{label}</dt>
        <dd className="font-semibold text-ink-900">{value}</dd>
        {sub && <dd className="text-xs text-ink-400">{sub}</dd>}
      </div>
    </div>
  )
}
