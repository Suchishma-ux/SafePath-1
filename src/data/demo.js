// ---------------------------------------------------------------------------
// ALL DATA IN THIS FILE IS SAMPLE / DEMO DATA. Nothing here is live.
// The UI labels it as such wherever it is shown.
// ---------------------------------------------------------------------------

export const START = { name: 'Campus Gate 2 (your location – demo)', lat: 28.5450, lng: 77.1920 }

export const PLACES = [
  { id: 'home', name: 'Home – Rosewood Apartments', hint: 'Residential', lat: 28.5640, lng: 77.2110 },
  { id: 'library', name: 'Central Library', hint: 'Public building', lat: 28.5570, lng: 77.1760 },
  { id: 'metro', name: 'Sector 7 Metro Station', hint: 'Transit', lat: 28.5310, lng: 77.2150 },
  { id: 'mall', name: 'City Centre Mall', hint: 'Shopping', lat: 28.5260, lng: 77.1830 },
  { id: 'hostel', name: "Women's Hostel – Block C", hint: 'Accommodation', lat: 28.5570, lng: 77.2000 },
]

export const SAMPLE_CONTACTS = [
  { id: 'c1', name: 'Ananya Sharma', relation: 'Sister', phone: '+91 98100 00011', shareLocation: true, receiveSOS: true, notifyArrival: true, sample: true },
  { id: 'c2', name: 'Rohit Verma', relation: 'Father', phone: '+91 98100 00022', shareLocation: true, receiveSOS: true, notifyArrival: false, sample: true },
  { id: 'c3', name: 'Meera Iyer', relation: 'Roommate', phone: '+91 98100 00033', shareLocation: false, receiveSOS: true, notifyArrival: true, sample: true },
]

export const SAMPLE_HISTORY = [
  { id: 'h1', date: daysAgo(1), from: 'Campus Gate 2', to: 'Home – Rosewood Apartments', routeName: 'Well-lit main road', km: 3.4, minutes: 41, shared: true, sample: true },
  { id: 'h2', date: daysAgo(3), from: 'Central Library', to: "Women's Hostel – Block C", routeName: 'Via market street', km: 2.1, minutes: 29, shared: false, sample: true },
  { id: 'h3', date: daysAgo(6), from: 'City Centre Mall', to: 'Sector 7 Metro Station', routeName: 'Fastest route', km: 1.6, minutes: 20, shared: true, sample: true },
]

export const DEFAULT_PREFS = {
  notify: { deviation: true, arrival: true, lowBattery: true, tips: false },
  location: { shareDuringJourney: true, preciseLocation: true, autoStopOnArrival: true },
  privacy: { hideHistory: false, anonymousAnalytics: false },
}

export const SAMPLE_WEATHER = {
  temp: 27,
  feelsLike: 29,
  condition: 'Clear night',
  humidity: 58,
  windKmh: 9,
  visibility: 'Good',
  source: 'sample',
}

export const RELATIONS = ['Mother', 'Father', 'Sister', 'Brother', 'Friend', 'Roommate', 'Partner', 'Relative', 'Other']

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}
