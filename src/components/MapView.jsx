import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const pin = (color, label) =>
  L.divIcon({
    className: '',
    html: `<div class="sp-pin" style="--c:${color}"><span>${label}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
  })

const liveIcon = (color) =>
  L.divIcon({ className: '', html: `<div class="sp-live" style="--c:${color}"></div>`, iconSize: [22, 22], iconAnchor: [11, 11] })

/**
 * Leaflet + OpenStreetMap tiles.
 * Routes are illustrative paths (see data/routes.js), not real road geometry.
 */
export default function MapView({ start, dest, routes = [], selectedId, position, deviated = false, className = '' }) {
  const elRef = useRef(null)
  const mapRef = useRef(null)
  const groupRef = useRef(null)
  const liveRef = useRef(null)
  const fitKey = useRef('')

  // create / destroy the map
  useEffect(() => {
    const map = L.map(elRef.current, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView([start.lat, start.lng], 14)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map)
    groupRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    const t = setTimeout(() => map.invalidateSize(), 150)
    return () => {
      clearTimeout(t)
      map.remove()
      mapRef.current = null
      groupRef.current = null
      liveRef.current = null
      fitKey.current = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // draw routes + markers
  useEffect(() => {
    const map = mapRef.current
    const group = groupRef.current
    if (!map || !group) return
    group.clearLayers()

    routes
      .filter((r) => r.id !== selectedId)
      .forEach((r) => L.polyline(r.points, { color: '#b4abc8', weight: 5, opacity: 0.8, dashArray: '2 10', lineCap: 'round' }).addTo(group))
    const sel = routes.find((r) => r.id === selectedId)
    if (sel) {
      L.polyline(sel.points, { color: '#ffffff', weight: 10, opacity: 0.95, lineCap: 'round' }).addTo(group)
      L.polyline(sel.points, { color: '#6026bf', weight: 6, opacity: 1, lineCap: 'round' }).addTo(group)
    }
    L.marker([start.lat, start.lng], { icon: pin('#10b981', 'A'), title: 'Start' }).addTo(group)
    if (dest) L.marker([dest.lat, dest.lng], { icon: pin('#6026bf', 'B'), title: 'Destination' }).addTo(group)

    const key = `${dest?.id ?? 'none'}|${routes.length}`
    if (key !== fitKey.current) {
      fitKey.current = key
      const pts = [[start.lat, start.lng], ...(dest ? [[dest.lat, dest.lng]] : []), ...routes.flatMap((r) => r.points)]
      if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [36, 36] })
      else map.setView([start.lat, start.lng], 14)
    }
  }, [start, dest, routes, selectedId])

  // live position marker
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (!position) {
      if (liveRef.current) {
        liveRef.current.remove()
        liveRef.current = null
      }
      return
    }
    const color = deviated ? '#e11d48' : '#6026bf'
    if (!liveRef.current) {
      liveRef.current = L.marker(position, { icon: liveIcon(color), zIndexOffset: 1000, title: 'Simulated live location' }).addTo(map)
      liveRef.current._color = color
    } else {
      liveRef.current.setLatLng(position)
      if (liveRef.current._color !== color) {
        liveRef.current.setIcon(liveIcon(color))
        liveRef.current._color = color
      }
    }
  }, [position, deviated])

  return <div ref={elRef} className={`h-full min-h-[260px] w-full overflow-hidden rounded-3xl ${className}`} role="application" aria-label="Map" />
}
