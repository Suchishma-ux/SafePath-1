import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Briefcase, Eraser, GraduationCap, LogOut, Mail, MapPin, Pencil, Phone, Shield, User } from 'lucide-react'
import { Avatar, Badge, Button, Card, Field, Modal, PageHeader, Toggle } from '../components/ui'
import { useApp } from '../context/AppContext'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function SettingsPage() {
  const { user, updateProfile, prefs, setPref, logout, clearDemoData, toast } = useApp()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [form, setForm] = useState(user)
  const [errors, setErrors] = useState({})

  const openEdit = () => { setForm(user); setErrors({}); setEditing(true) }
  const save = (e) => {
    e.preventDefault()
    const er = {}
    if (form.name.trim().length < 2) er.name = 'Name is required.'
    if (!EMAIL_RE.test(form.email.trim())) er.email = 'Enter a valid email address.'
    if (form.phone && !/^\+?[0-9][0-9\s-]{7,16}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number.'
    setErrors(er)
    if (Object.keys(er).length) return
    updateProfile({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), college: form.college.trim() })
    setEditing(false)
    toast('Profile updated')
  }

  const onToggle = (group, key, label) => (v) => {
    setPref(group, key, v)
    toast(`${label} ${v ? 'on' : 'off'}`, 'info')
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Profile & settings" subtitle="Manage your details, notifications and privacy." />

      <Card className="flex flex-wrap items-center gap-4">
        <Avatar name={user.name} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-extrabold">{user.name}</h2>
            {user.demo && <Badge tone="amber">Demo account</Badge>}
          </div>
          <ul className="mt-1 space-y-0.5 text-sm text-ink-500">
            <li className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" aria-hidden /> {user.email}</li>
            {user.phone && <li className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" aria-hidden /> {user.phone}</li>}
            {user.college && <li className="flex items-center gap-2"><GraduationCap className="h-3.5 w-3.5" aria-hidden /> {user.college}</li>}
          </ul>
        </div>
        <Button variant="soft" icon={Pencil} onClick={openEdit}>Edit profile</Button>
      </Card>

      <Section icon={Bell} title="Notifications">
        <Toggle checked={prefs.notify.deviation} onChange={onToggle('notify', 'deviation', 'Deviation alerts')} label="Route deviation alerts" description="Prompt me if I move away from my planned route" />
        <Toggle checked={prefs.notify.arrival} onChange={onToggle('notify', 'arrival', 'Arrival updates')} label="Arrival updates" description="Tell my contacts when I arrive" />
        <Toggle checked={prefs.notify.lowBattery} onChange={onToggle('notify', 'lowBattery', 'Low-battery warnings')} label="Low-battery warnings" description="Warn me before a journey if my battery is low" />
        <Toggle checked={prefs.notify.tips} onChange={onToggle('notify', 'tips', 'Travel tips')} label="Travel tips" description="Occasional tips for travelling alone" />
      </Section>

      <Section icon={MapPin} title="Location sharing">
        <Toggle checked={prefs.location.shareDuringJourney} onChange={onToggle('location', 'shareDuringJourney', 'Share during journeys')} label="Share status during journeys by default" description="You can still switch it off for any journey" />
        <Toggle checked={prefs.location.preciseLocation} onChange={onToggle('location', 'preciseLocation', 'Precise location')} label="Share precise location" description="Off shares only an approximate area" />
        <Toggle checked={prefs.location.autoStopOnArrival} onChange={onToggle('location', 'autoStopOnArrival', 'Auto-stop on arrival')} label="Stop sharing automatically on arrival" description="Recommended" />
      </Section>

      <Section icon={Shield} title="Privacy">
        <Toggle checked={prefs.privacy.hideHistory} onChange={onToggle('privacy', 'hideHistory', 'Hide journey history')} label="Hide journey history" description="Don’t show recent journeys on the dashboard" />
        <Toggle checked={prefs.privacy.anonymousAnalytics} onChange={onToggle('privacy', 'anonymousAnalytics', 'Anonymous analytics')} label="Anonymous usage analytics" description="Help improve SafePath (no analytics are collected in this prototype)" />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-100 pt-4">
          <p className="max-w-sm text-xs text-ink-500">Demo data lives only in this browser. Clearing removes contacts, history and preferences.</p>
          <Button variant="dangerSoft" size="sm" icon={Eraser} onClick={() => setClearing(true)}>Clear demo data</Button>
        </div>
      </Section>

      <Button variant="outline" size="lg" icon={LogOut} className="mt-6 w-full" onClick={() => { logout(); toast('You have been signed out', 'info'); navigate('/') }}>
        Log out
      </Button>

      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit profile"
        footer={<><Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button><Button type="submit" form="edit-profile">Save changes</Button></>}
      >
        <form id="edit-profile" onSubmit={save} noValidate className="space-y-4">
          <Field label="Full name" icon={User} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
          <Field label="Email" icon={Mail} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
          <Field label="Phone (optional)" icon={Phone} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
          <Field label="College / workplace (optional)" icon={Briefcase} value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
        </form>
      </Modal>

      <Modal
        open={clearing}
        onClose={() => setClearing(false)}
        title="Clear demo data?"
        footer={<><Button variant="outline" onClick={() => setClearing(false)}>Cancel</Button><Button variant="danger" icon={Eraser} onClick={() => { clearDemoData(); setClearing(false); toast('Demo data cleared', 'info') }}>Clear</Button></>}
      >
        <p className="text-sm text-ink-500">Your trusted contacts, journey history and preferences will be reset. You can reload sample contacts from the Contacts page.</p>
      </Modal>
    </div>
  )
}

function Section({ icon: Icon, title, children }) {
  return (
    <Card className="mt-5">
      <h2 className="mb-1 flex items-center gap-2 text-lg font-bold"><Icon className="h-5 w-5 text-brand-600" aria-hidden /> {title}</h2>
      <div className="divide-y divide-brand-100">{children}</div>
    </Card>
  )
}
