import { useEffect, useState } from 'react'
import { SAMPLE_WEATHER, START } from '../data/demo'

/**
 * Battery + network status.
 * Uses the real browser APIs when the device exposes them (Chromium-based browsers),
 * otherwise falls back to clearly-labelled sample values.
 */
export function useDeviceStatus() {
  const [battery, setBattery] = useState({ level: 78, charging: false, source: 'sample' })
  const [network, setNetwork] = useState(() => readNetwork())

  useEffect(() => {
    let cancelled = false
    let b
    const update = () => {
      if (!cancelled && b) setBattery({ level: Math.round(b.level * 100), charging: b.charging, source: 'device' })
    }
    if (typeof navigator !== 'undefined' && navigator.getBattery) {
      navigator
        .getBattery()
        .then((bat) => {
          b = bat
          update()
          bat.addEventListener('levelchange', update)
          bat.addEventListener('chargingchange', update)
        })
        .catch(() => {})
    }
    return () => {
      cancelled = true
      if (b) {
        b.removeEventListener('levelchange', update)
        b.removeEventListener('chargingchange', update)
      }
    }
  }, [])

  useEffect(() => {
    const update = () => setNetwork(readNetwork())
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    const c = navigator.connection
    if (c && c.addEventListener) c.addEventListener('change', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
      if (c && c.removeEventListener) c.removeEventListener('change', update)
    }
  }, [])

  return { battery, network }
}

function readNetwork() {
  if (typeof navigator === 'undefined') return { online: true, label: 'Online', source: 'sample' }
  const c = navigator.connection
  const type = c?.effectiveType ? c.effectiveType.toUpperCase() : null
  return {
    online: navigator.onLine,
    label: navigator.onLine ? (type ? `Online · ${type}` : 'Online') : 'Offline',
    source: 'device',
  }
}

/**
 * Weather. With VITE_OPENWEATHER_KEY set, fetches live data from OpenWeather.
 * Otherwise (or on error) returns sample data flagged as `source: 'sample'`.
 */
export function useWeather(coords = START) {
  const key = import.meta.env.VITE_OPENWEATHER_KEY
  const [weather, setWeather] = useState({ ...SAMPLE_WEATHER, loading: Boolean(key) })

  useEffect(() => {
    if (!key) return undefined
    const ctrl = new AbortController()
    fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lng}&units=metric&appid=${key}`,
      { signal: ctrl.signal },
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d) =>
        setWeather({
          temp: Math.round(d.main.temp),
          feelsLike: Math.round(d.main.feels_like),
          condition: d.weather?.[0]?.description ?? 'Unknown',
          humidity: d.main.humidity,
          windKmh: Math.round((d.wind?.speed ?? 0) * 3.6),
          visibility: d.visibility >= 8000 ? 'Good' : d.visibility >= 3000 ? 'Moderate' : 'Low',
          source: 'live',
          loading: false,
        }),
      )
      .catch((e) => {
        if (e.name !== 'AbortError') setWeather({ ...SAMPLE_WEATHER, loading: false, error: true })
      })
    return () => ctrl.abort()
  }, [key, coords.lat, coords.lng])

  return weather
}
