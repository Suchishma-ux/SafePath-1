const toRad = (d) => (d * Math.PI) / 180

/** Great-circle distance in km. */
export function haversine(a, b) {
  const R = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/**
 * Illustrative path between two points: a quadratic curve whose bend is
 * perpendicular to the straight line. These are NOT real road geometries.
 */
export function curve(a, b, bend, n = 56) {
  const mx = (a.lat + b.lat) / 2
  const my = (a.lng + b.lng) / 2
  const dx = b.lat - a.lat
  const dy = b.lng - a.lng
  const c = { lat: mx - dy * bend, lng: my + dx * bend }
  const pts = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const u = 1 - t
    pts.push([
      u * u * a.lat + 2 * u * t * c.lat + t * t * b.lat,
      u * u * a.lng + 2 * u * t * c.lng + t * t * b.lng,
    ])
  }
  return pts
}

export function pathLengthKm(points) {
  let total = 0
  for (let i = 1; i < points.length; i++) {
    total += haversine(
      { lat: points[i - 1][0], lng: points[i - 1][1] },
      { lat: points[i][0], lng: points[i][1] },
    )
  }
  return total
}

/** Point at `pct` (0-100) along a polyline of [lat, lng] pairs. */
export function pointAt(points, pct) {
  const pos = (Math.max(0, Math.min(100, pct)) / 100) * (points.length - 1)
  const i = Math.floor(pos)
  const f = pos - i
  const p = points[i]
  const q = points[Math.min(i + 1, points.length - 1)]
  return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]
}

export function formatMinutes(min) {
  const m = Math.max(0, Math.round(min))
  if (m < 60) return `${m} min`
  return `${Math.floor(m / 60)} h ${m % 60} min`
}

export function formatKm(km) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}

export function formatClock(date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short' })
}

export function greeting(date = new Date()) {
  const h = date.getHours()
  if (h < 5) return 'Good night'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export function initials(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'SP'
  )
}

export function hashString(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}
