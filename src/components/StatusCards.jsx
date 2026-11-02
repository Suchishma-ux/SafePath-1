import { Battery, BatteryCharging, BatteryLow, Cloud, Droplets, Moon, Wifi, WifiOff, Wind } from 'lucide-react'
import { Badge, Card, Skeleton } from './ui'
import { useDeviceStatus, useWeather } from '../utils/hooks'

const SourceBadge = ({ source }) =>
  source === 'sample' ? <Badge tone="amber">Sample data</Badge> : <Badge tone="green">{source === 'live' ? 'Live' : 'From device'}</Badge>

export function WeatherCard() {
  const w = useWeather()
  return (
    <Card className="h-full">
      <div className="flex items-start justify-between">
        <p className="text-sm font-semibold text-ink-500">Weather near you</p>
        <SourceBadge source={w.source} />
      </div>
      {w.loading ? (
        <Skeleton className="mt-4 h-16" />
      ) : (
        <>
          <div className="mt-3 flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-brand-600">
              {/night/i.test(w.condition) ? <Moon className="h-7 w-7" /> : <Cloud className="h-7 w-7" />}
            </div>
            <div>
              <p className="text-3xl font-extrabold">{w.temp}°C</p>
              <p className="text-sm capitalize text-ink-500">{w.condition}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-500">
            <span className="inline-flex items-center gap-1"><Droplets className="h-3.5 w-3.5" /> {w.humidity}%</span>
            <span className="inline-flex items-center gap-1"><Wind className="h-3.5 w-3.5" /> {w.windKmh} km/h</span>
            <span>Visibility: {w.visibility}</span>
          </div>
          {w.source === 'sample' && (
            <p className="mt-3 text-[11px] text-ink-400">Add VITE_OPENWEATHER_KEY to show live weather.</p>
          )}
        </>
      )}
    </Card>
  )
}

export function BatteryCard() {
  const { battery } = useDeviceStatus()
  const low = battery.level <= 20 && !battery.charging
  const Icon = battery.charging ? BatteryCharging : low ? BatteryLow : Battery
  return (
    <Card className="h-full">
      <div className="flex items-start justify-between">
        <p className="text-sm font-semibold text-ink-500">Battery</p>
        <SourceBadge source={battery.source} />
      </div>
      <div className="mt-3 flex items-center gap-4">
        <div className={`grid h-14 w-14 place-items-center rounded-2xl ${low ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <p className="text-3xl font-extrabold">{battery.level}%</p>
          <p className="text-sm text-ink-500">{battery.charging ? 'Charging' : low ? 'Low – charge before travelling' : 'Good for a journey'}</p>
        </div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-brand-100" role="progressbar" aria-valuenow={battery.level} aria-valuemin={0} aria-valuemax={100} aria-label="Battery level">
        <div className={`h-full rounded-full transition-all ${low ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${battery.level}%` }} />
      </div>
    </Card>
  )
}

export function NetworkCard() {
  const { network } = useDeviceStatus()
  const Icon = network.online ? Wifi : WifiOff
  return (
    <Card className="h-full">
      <div className="flex items-start justify-between">
        <p className="text-sm font-semibold text-ink-500">Network</p>
        <SourceBadge source={network.source} />
      </div>
      <div className="mt-3 flex items-center gap-4">
        <div className={`grid h-14 w-14 place-items-center rounded-2xl ${network.online ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xl font-extrabold">{network.label}</p>
          <p className="text-sm text-ink-500">{network.online ? 'Location sharing can work' : 'Sharing will pause until you reconnect'}</p>
        </div>
      </div>
    </Card>
  )
}
