import { curve, haversine, hashString, pathLengthKm } from '../utils/geo'

// Illustrative route templates. In a production system these attributes would come
// from real datasets (street-light maps, POI data, live traffic). Here they are
// SAMPLE values, and the paths are illustrative curves, not real roads.
const TEMPLATES = [
  {
    id: 'lit',
    name: 'Well-lit main road',
    bend: 0.5,
    lighting: 'Good',
    places: 8,
    traffic: 'Moderate',
    note: 'Keeps to arterial roads with street lighting and open shops.',
  },
  {
    id: 'fast',
    name: 'Fastest route',
    bend: 0.06,
    lighting: 'Mixed',
    places: 3,
    traffic: 'Light',
    note: 'Shortest path. Includes a stretch of side lane with patchy lighting.',
  },
  {
    id: 'market',
    name: 'Via market street',
    bend: -0.7,
    lighting: 'Good',
    places: 9,
    traffic: 'Heavy',
    note: 'Busy and well lit, with a help desk (sample data), but slower in peak hours.',
  },
]

const LIGHT_SCORE = { Good: 90, Mixed: 58, Limited: 30 }
const TRAFFIC_FACTOR = { Light: 1, Moderate: 1.12, Heavy: 1.3 }
const TRAFFIC_PENALTY = { Light: 0, Moderate: 3, Heavy: 8 }
export const SPEEDS_KMH = { walk: 4.8, cab: 24 }

const WEIGHTS = {
  night: { light: 0.4, places: 0.35, direct: 0.25 },
  day: { light: 0.2, places: 0.3, direct: 0.5 },
}

/**
 * Build route options between two points.
 * `when` is 'night' | 'day' and changes how factors are weighted.
 */
export function buildRoutes({ start, dest, mode = 'walk', when = 'night' }) {
  const seed = hashString(dest.name)
  const w = WEIGHTS[when]

  const raw = TEMPLATES.map((t, i) => {
    const points = curve(start, dest, t.bend + ((seed >> i) % 5) * 0.004)
    const km = pathLengthKm(points) * 1.12 // rough street-grid factor
    const minutes = (km / SPEEDS_KMH[mode]) * 60 * TRAFFIC_FACTOR[t.traffic]
    return { ...t, points, km, minutes }
  })

  const shortest = Math.min(...raw.map((r) => r.km))
  const fastestId = raw.reduce((a, b) => (a.minutes <= b.minutes ? a : b)).id

  const scored = raw.map((r) => {
    const direct = (shortest / r.km) * 100
    const places = Math.min(100, r.places * 10)
    const score = Math.round(
      w.light * LIGHT_SCORE[r.lighting] + w.places * places + w.direct * direct - TRAFFIC_PENALTY[r.traffic],
    )
    return { ...r, score, directness: Math.round(direct), isFastest: r.id === fastestId }
  })

  const best = scored.reduce((a, b) => (a.score >= b.score ? a : b))
  const fastest = scored.find((r) => r.isFastest)

  return scored
    .map((r) => {
      const recommended = r.id === best.id
      const extra = Math.round(r.minutes - fastest.minutes)
      const reason = recommended
        ? r.isFastest
          ? 'Scores highest on the available data and is also the quickest option.'
          : `Scores highest on the available data for ${when === 'night' ? 'late-evening' : 'daytime'} travel (lighting, open places nearby, directness)${extra > 0 ? `, for about ${extra} min more than the fastest route` : ''}.`
        : r.isFastest
          ? 'Quickest, but with fewer lit or busy stretches in the data.'
          : 'A reasonable alternative; scores lower overall on the data used here.'
      return { ...r, recommended, reason }
    })
    .sort((a, b) => b.score - a.score)
}

/** Resolve a free-text query to a destination (known place or approximated custom one). */
export function resolveDestination(query, places, start) {
  const q = query.trim().toLowerCase()
  const match = places.find((p) => p.name.toLowerCase().includes(q) || p.id === q)
  if (match) return { ...match, custom: false }
  const h = hashString(q)
  const angle = ((h % 360) * Math.PI) / 180
  const dist = 0.012 + ((h >> 3) % 10) * 0.0015
  return {
    id: `custom-${h}`,
    name: query.trim().replace(/\s+/g, ' '),
    hint: 'Custom destination',
    lat: start.lat + Math.sin(angle) * dist,
    lng: start.lng + Math.cos(angle) * dist,
    custom: true,
  }
}

export { haversine }
