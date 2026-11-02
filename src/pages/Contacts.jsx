import { useState } from 'react'
import { Phone, Trash2, UserPlus, Users, Sparkles } from 'lucide-react'
import { Avatar, Badge, Button, Card, EmptyState, Field, Modal, PageHeader, Select, Toggle } from '../components/ui'
import { useApp } from '../context/AppContext'
import { RELATIONS } from '../data/demo'

const PHONE_RE = /^\+?[0-9][0-9\s-]{7,16}$/

export default function Contacts() {
  const { contacts, addContact, removeContact, updateContact, loadSampleContacts, toast } = useApp()
  const [adding, setAdding] = useState(false)
  const [toRemove, setToRemove] = useState(null)
  const [form, setForm] = useState({ name: '', relation: '', phone: '' })
  const [errors, setErrors] = useState({})

  const openAdd = () => {
    setForm({ name: '', relation: '', phone: '' })
    setErrors({})
    setAdding(true)
  }

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (form.name.trim().length < 2) er.name = 'Enter the contact’s name.'
    if (!form.relation) er.relation = 'Choose a relationship.'
    if (!PHONE_RE.test(form.phone.trim())) er.phone = 'Enter a valid phone number (8–15 digits).'
    else if (contacts.some((c) => c.phone.replace(/\D/g, '') === form.phone.replace(/\D/g, ''))) er.phone = 'This number is already in your contacts.'
    setErrors(er)
    if (Object.keys(er).length) return
    addContact({ name: form.name.trim(), relation: form.relation, phone: form.phone.trim() })
    setAdding(false)
    toast(`${form.name.trim()} added to trusted contacts`)
  }

  const confirmRemove = () => {
    removeContact(toRemove.id)
    toast(`${toRemove.name} removed`, 'info')
    setToRemove(null)
  }

  return (
    <div>
      <PageHeader title="Trusted contacts" subtitle="People you choose to keep in the loop. You control what each one sees.">
        <Button icon={UserPlus} onClick={openAdd}>Add contact</Button>
      </PageHeader>

      {contacts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No trusted contacts yet"
          text="Add family or friends who should be able to follow your journeys or receive an SOS."
          action={
            <>
              <Button icon={UserPlus} onClick={openAdd}>Add contact</Button>
              <Button variant="soft" icon={Sparkles} onClick={() => { loadSampleContacts(); toast('Sample contacts loaded') }}>Load sample contacts</Button>
            </>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {contacts.map((c) => (
            <Card key={c.id} className="animate-fade-up">
              <div className="flex items-start gap-3">
                <Avatar name={c.name} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-lg font-bold">{c.name}</h2>
                    {c.sample && <Badge tone="amber">Sample</Badge>}
                  </div>
                  <p className="text-sm text-ink-500">{c.relation}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-ink-400"><Phone className="h-3 w-3" aria-hidden /> {c.phone}</p>
                </div>
                <button onClick={() => setToRemove(c)} aria-label={`Remove ${c.name}`} className="grid h-10 w-10 place-items-center rounded-xl text-ink-400 transition hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-3 divide-y divide-brand-100 border-t border-brand-100">
                <Toggle checked={c.shareLocation} onChange={(v) => updateContact(c.id, { shareLocation: v })} label="Can follow my journeys" description="Sees live status while you travel (simulated)" />
                <Toggle checked={c.receiveSOS} onChange={(v) => updateContact(c.id, { receiveSOS: v })} label="Receives SOS alerts" description="Included when you trigger SOS" />
                <Toggle checked={c.notifyArrival} onChange={(v) => updateContact(c.id, { notifyArrival: v })} label="Notify when I arrive" description="Gets an “arrived” note on completion" />
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Add trusted contact"
        footer={
          <>
            <Button variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            <Button type="submit" form="add-contact" icon={UserPlus}>Save contact</Button>
          </>
        }
      >
        <form id="add-contact" onSubmit={submit} noValidate className="space-y-4">
          <Field label="Full name" placeholder="e.g. Priya Nair" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} autoFocus />
          <Select label="Relationship" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} error={errors.relation}>
            <option value="">Select…</option>
            {RELATIONS.map((r) => <option key={r}>{r}</option>)}
          </Select>
          <Field label="Phone number" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
          <p className="text-xs text-ink-400">Demo only – this number is saved in your browser and never contacted.</p>
        </form>
      </Modal>

      <Modal
        open={Boolean(toRemove)}
        onClose={() => setToRemove(null)}
        title="Remove contact?"
        footer={
          <>
            <Button variant="outline" onClick={() => setToRemove(null)}>Keep</Button>
            <Button variant="danger" icon={Trash2} onClick={confirmRemove}>Remove</Button>
          </>
        }
      >
        <p className="text-sm text-ink-500">{toRemove?.name} will no longer be able to follow your journeys or receive SOS alerts.</p>
      </Modal>
    </div>
  )
}
