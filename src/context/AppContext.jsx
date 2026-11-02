import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_PREFS, SAMPLE_CONTACTS, SAMPLE_HISTORY } from '../data/demo'
import { formatClock, pointAt } from '../utils/geo'

export const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const KEY = 'safepath.demo.v1'
const TICK_MS = 400
const DEMO_SECONDS = 90 // a "journey" takes ~90 s at 1x demo speed

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
function save(value) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value))
  } catch {
    /* storage unavailable – app still works in memory */
  }
}
const uid = () => Math.random().toString(36).slice(2, 10)
const ev = (text, type = 'info') => ({ id: uid(), at: new Date().toISOString(), text, type })

export function AppProvider({ children }) {
  const saved = useMemo(load, [])
  const [user, setUser] = useState(saved?.user ?? null)
  const [contacts, setContacts] = useState(saved?.contacts ?? [])
  const [history, setHistory] = useState(saved?.history ?? [])
  const [prefs, setPrefs] = useState(saved?.prefs ?? DEFAULT_PREFS)

  useEffect(() => save({ user, contacts, history, prefs }), [user, contacts, history, prefs])

  // ---- toasts ----
  const [toasts, setToasts] = useState([])
  const toast = useCallback((message, type = 'success') => {
    const id = uid()
    setToasts((t) => [...t, { id, message, type }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600)
  }, [])
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  // ---- auth (DEMO ONLY: nothing is sent anywhere, no password is stored) ----
  const login = useCallback(
    ({ name, email, demo = false }) => {
      const profile = demo
        ? { name: 'Aarya Kapoor', email: 'demo@safepath.app', phone: '+91 98100 00000', college: 'Demo University', demo: true }
        : { name: name || email.split('@')[0], email, phone: '', college: '', demo: false }
      setUser(profile)
      if (demo) {
        setContacts((c) => (c.length ? c : SAMPLE_CONTACTS))
        setHistory((h) => (h.length ? h : SAMPLE_HISTORY))
      }
    },
    [],
  )

  const [plan, setPlan] = useState({ query: '', destination: null, routes: [], selectedId: null, mode: 'walk', when: 'night' })
  const [journey, setJourney] = useState(null)
  const journeyRef = useRef(null)
  journeyRef.current = journey

  const logout = useCallback(() => {
    setUser(null)
    setJourney(null)
    setPlan({ query: '', destination: null, routes: [], selectedId: null, mode: 'walk', when: 'night' })
  }, [])

  const updateProfile = useCallback((patch) => setUser((u) => ({ ...u, ...patch })), [])

  // ---- contacts ----
  const addContact = useCallback((c) => {
    setContacts((list) => [...list, { id: uid(), shareLocation: true, receiveSOS: true, notifyArrival: false, ...c }])
  }, [])
  const removeContact = useCallback((id) => setContacts((l) => l.filter((c) => c.id !== id)), [])
  const updateContact = useCallback((id, patch) => setContacts((l) => l.map((c) => (c.id === id ? { ...c, ...patch } : c))), [])
  const loadSampleContacts = useCallback(() => setContacts(SAMPLE_CONTACTS), [])

  const setPref = useCallback((group, key, value) => {
    setPrefs((p) => ({ ...p, [group]: { ...p[group], [key]: value } }))
  }, [])

  const clearDemoData = useCallback(() => {
    setContacts([])
    setHistory([])
    setPrefs(DEFAULT_PREFS)
  }, [])

  // ---- journey simulation ----
  const startJourney = useCallback(
    (route, destination, start) => {
      setJourney({
        status: 'active',
        route,
        destination,
        start,
        progress: 0,
        speed: 1,
        sharing: prefs.location.shareDuringJourney,
        deviationOffset: null,
        startedAt: new Date().toISOString(),
        events: [ev('Journey started (simulated)', 'success')],
      })
    },
    [prefs.location.shareDuringJourney],
  )

  useEffect(() => {
    if (journey?.status !== 'active') return undefined
    const id = setInterval(() => {
      setJourney((j) => {
        if (!j || j.status !== 'active') return j
        const next = Math.min(100, j.progress + (100 / DEMO_SECONDS) * (TICK_MS / 1000) * j.speed)
        const events = [...j.events]
        if (j.progress < 50 && next >= 50) events.push(ev('Halfway to destination'))
        if (next >= 100) {
          events.push(ev('Arrived at destination (simulated)', 'success'))
          return { ...j, progress: 100, status: 'arrived', events }
        }
        return { ...j, progress: next, events }
      })
    }, TICK_MS)
    return () => clearInterval(id)
  }, [journey?.status])

  const journeyActions = useMemo(
    () => ({
      togglePause: () =>
        setJourney((j) => {
          if (!j || !['active', 'paused'].includes(j.status)) return j
          const paused = j.status === 'active'
          return { ...j, status: paused ? 'paused' : 'active', events: [...j.events, ev(paused ? 'Journey paused' : 'Journey resumed')] }
        }),
      setSpeed: (speed) => setJourney((j) => (j ? { ...j, speed } : j)),
      toggleSharing: () =>
        setJourney((j) => {
          if (!j) return j
          const sharing = !j.sharing
          return { ...j, sharing, events: [...j.events, ev(sharing ? 'Live status sharing ON (simulated)' : 'Live status sharing OFF')] }
        }),
      triggerDeviation: () =>
        setJourney((j) => {
          if (!j || j.status !== 'active') return j
          return { ...j, status: 'deviated', deviationOffset: [0.0042, -0.0038], events: [...j.events, ev('Route deviation detected (demo trigger)', 'warn')] }
        }),
      resolveDeviation: (choice) =>
        setJourney((j) => {
          if (!j || j.status !== 'deviated') return j
          const text = choice === 'ok' ? 'You confirmed you are OK – deviation dismissed' : 'Back on the planned route'
          return { ...j, status: 'active', deviationOffset: null, events: [...j.events, ev(text, 'success')] }
        }),
      complete: () => {
        const j = journeyRef.current
        if (!j || j.status === 'completed') return
        setHistory((h) => [
          {
            id: uid(),
            date: new Date().toISOString(),
            from: j.start.name.split(' (')[0],
            to: j.destination.name,
            routeName: j.route.name,
            km: j.route.km,
            minutes: j.route.minutes,
            shared: j.sharing,
          },
          ...h,
        ])
        setJourney({ ...j, status: 'completed', events: [...j.events, ev('Journey completed', 'success')] })
      },
      dismiss: () => setJourney(null),
    }),
    [],
  )

  const journeyView = useMemo(() => {
    if (!journey) return null
    const base = pointAt(journey.route.points, journey.progress)
    const position = journey.deviationOffset ? [base[0] + journey.deviationOffset[0], base[1] + journey.deviationOffset[1]] : base
    const remainingMin = journey.route.minutes * (1 - journey.progress / 100)
    const eta = new Date(Date.now() + remainingMin * 60000)
    return { ...journey, position, remainingMin, remainingKm: journey.route.km * (1 - journey.progress / 100), etaLabel: formatClock(eta) }
  }, [journey])

  const value = {
    user, login, logout, updateProfile,
    contacts, addContact, removeContact, updateContact, loadSampleContacts,
    history, prefs, setPref, clearDemoData,
    plan, setPlan,
    journey: journeyView, startJourney, ...journeyActions,
    toasts, toast, dismissToast,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
