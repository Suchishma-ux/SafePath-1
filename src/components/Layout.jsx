import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom'
import { Home, Navigation, Route as RouteIcon, Siren, Users, Settings, LogOut, CheckCircle2, AlertTriangle, X, Info } from 'lucide-react'
import Logo from './Logo'
import { Avatar } from './ui'
import { useApp } from '../context/AppContext'

const NAV = [
  { to: '/app', label: 'Dashboard', short: 'Home', icon: Home, end: true },
  { to: '/app/navigate', label: 'Navigate', short: 'Navigate', icon: Navigation },
  { to: '/app/journey', label: 'Journey', short: 'Journey', icon: RouteIcon },
  { to: '/app/sos', label: 'Emergency SOS', short: 'SOS', icon: Siren, danger: true },
  { to: '/app/contacts', label: 'Trusted contacts', short: 'Contacts', icon: Users },
  { to: '/app/settings', label: 'Profile & settings', short: 'Profile', icon: Settings, desktopOnly: true },
]

export function Toasts() {
  const { toasts, dismissToast } = useApp()
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[2000] flex flex-col items-center gap-2 px-4" aria-live="polite">
      {toasts.map((t) => {
        const Icon = t.type === 'success' ? CheckCircle2 : t.type === 'warn' ? AlertTriangle : Info
        const tone = t.type === 'success' ? 'text-emerald-600' : t.type === 'warn' ? 'text-amber-600' : 'text-brand-600'
        return (
          <div key={t.id} className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border border-brand-100 bg-white px-4 py-3 shadow-lift animate-slide-in">
            <Icon className={`h-5 w-5 shrink-0 ${tone}`} aria-hidden />
            <p className="text-sm font-semibold text-ink-900">{t.message}</p>
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="ml-1 text-ink-400 hover:text-ink-900">
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default function Layout() {
  const { user, logout, journey, toast } = useApp()
  const navigate = useNavigate()
  const live = journey && ['active', 'paused', 'deviated', 'arrived'].includes(journey.status)

  const onLogout = () => {
    logout()
    toast('You have been signed out', 'info')
    navigate('/')
  }

  return (
    <div className="min-h-screen lg:flex">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-brand-100 bg-white px-5 py-6 lg:flex">
        <Link to="/" aria-label="SafePath home" className="px-2">
          <Logo />
        </Link>
        <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end, danger }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? danger ? 'bg-rose-600 text-white shadow-soft' : 'gradient-brand text-white shadow-soft'
                    : danger ? 'text-rose-600 hover:bg-rose-50' : 'text-ink-700 hover:bg-brand-50'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden />
              {label}
              {to === '/app/journey' && live && <span className="ml-auto h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" aria-label="Journey in progress" />}
            </NavLink>
          ))}
        </nav>
        <div className="rounded-2xl bg-lavender-100 p-4 text-xs leading-relaxed text-ink-700">
          <p className="font-bold text-brand-700">Prototype mode</p>
          Sample data only. SOS and location sharing are simulated – no real messages are sent.
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-brand-100 p-3">
          <Avatar name={user?.name ?? ''} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{user?.name}</p>
            <p className="truncate text-xs text-ink-500">{user?.email}</p>
          </div>
          <button onClick={onLogout} aria-label="Log out" className="grid h-9 w-9 place-items-center rounded-xl text-ink-500 hover:bg-rose-50 hover:text-rose-600">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* mobile top bar */}
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-brand-100 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <Link to="/app" aria-label="Dashboard">
            <Logo size={32} />
          </Link>
          <NavLink to="/app/settings" aria-label="Profile and settings">
            <Avatar name={user?.name ?? ''} size="sm" />
          </NavLink>
        </header>

        <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-10">
          <Outlet />
        </main>
      </div>

      {/* mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-brand-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Main">
        <ul className="mx-auto flex max-w-md items-stretch justify-around px-2 py-1.5">
          {NAV.filter((n) => !n.desktopOnly).map(({ to, short, icon: Icon, end, danger }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-semibold transition ${
                    danger ? (isActive ? 'text-rose-700' : 'text-rose-500') : isActive ? 'text-brand-700' : 'text-ink-400'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`grid h-8 w-12 place-items-center rounded-full transition ${isActive ? (danger ? 'bg-rose-100' : 'bg-brand-100') : ''}`}>
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    {short}
                    {to === '/app/journey' && live && <span className="absolute right-[28%] top-1.5 h-2 w-2 rounded-full bg-emerald-500" />}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
