# SafePath – Smart Women's Safety Navigation (hackathon prototype)

> Not just the fastest way home. A smarter way to get there.

A responsive React prototype that compares routes using lighting, open public places nearby, time of travel and traffic, then supports the journey with live-status sharing, route-deviation prompts and a user-activated SOS.

**Stack:** React 18 · Vite · Tailwind CSS · Lucide React · Leaflet + OpenStreetMap · React Router (hash routing)

## Run it

Requires Node.js 18+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

The map needs internet access for OpenStreetMap tiles.
Optional live weather: copy `.env.example` to `.env` and set `VITE_OPENWEATHER_KEY`.

## Honesty notes (also shown in the app)

- No route is ever called "safe" or "guaranteed". Suggestions are based on available data and shown with a disclaimer.
- Route attributes, places, contacts and history are **sample data**, badged "Sample" wherever shown. Route lines are illustrative curves, not real roads.
- **SOS is simulated.** Nothing is sent and no call is made. The UI says so on the page, in the confirmation dialog and in the toast.
- Journey position and ETA are simulated (no GPS). Battery and network use the real browser APIs where available (Chromium), otherwise labelled sample values. Weather is sample data unless an OpenWeather key is set.
- Auth is demo-only: nothing is sent to a server and passwords are never stored.

## Demo script (about 3 minutes)

1. Landing page → **Get Started** → **Continue in demo mode** (loads sample contacts and history).
2. Dashboard → search "Home" → **Find routes**.
3. Navigation → flip **Time of travel** between *Daytime* and *9 PM* and **Walk / Cab**: scores and the **Recommended** label re-calculate. Select a different route card.
4. **Start journey** → Live journey: watch progress, ETA and the moving marker. Try **2× / 4× speed**.
5. Turn on **Share live status** → **Simulate deviation** → answer the alert (*I'm OK* / *Rejoin* / *Open SOS*).
6. **SOS** → pick contacts → press SOS → read the alert preview → confirm (clearly marked simulation).
7. **Complete journey** → it appears under Recent journeys on the dashboard.
8. Contacts: add (with validation) / remove / change sharing preferences. Profile: edit details, toggle settings, log out.

## Project structure

```
src/
  main.jsx, App.jsx           entry + routes (HashRouter, protected /app/* routes)
  context/AppContext.jsx      auth, contacts, journey simulation, toasts (persisted to localStorage)
  data/demo.js                ALL sample data (places, contacts, history, weather, defaults)
  data/routes.js              route generator + time-of-day scoring model
  utils/geo.js, hooks.js      geometry/formatting; battery, network and weather hooks
  components/                 Logo, ui kit, MapView (Leaflet), Layout (sidebar + bottom nav), StatusCards, HeroIllustration
  pages/                      Landing, Auth, Dashboard, NavigatePage, Journey, SOS, Contacts, SettingsPage
```

## How the route scoring works (demo model)

Each route has sample values for lighting, number of open places nearby and traffic. The score blends lighting, public places and directness (shortest path ÷ route length), with weights that shift toward lighting and public places at night and toward directness in the day, minus a small penalty for heavy traffic. The top score gets the **Recommended** label; the quickest gets **Fastest**. In production the sample values would come from real datasets (street-light maps, POI data, live traffic).

## Not wired up in this prototype

The brief lists Firebase (Auth, Firestore, Cloud Messaging) and a FastAPI backend as the target stack. They are **not** implemented here; the demo is fully client-side so it works without keys.
Where to plug them in:

| Target | Replace / extend |
|---|---|
| Firebase Auth | `login()` / `logout()` in `context/AppContext.jsx` and the form submit in `pages/Auth.jsx` |
| Firestore | the `contacts`, `history`, `prefs` state in `AppContext.jsx` (currently `localStorage`) |
| Cloud Messaging | the simulated deviation / SOS / arrival notifications in `AppContext.jsx` and `pages/SOS.jsx` |
| FastAPI | `buildRoutes()` in `data/routes.js` → an endpoint returning real routes + safety attributes |
| Real GPS | the `journey.position` calculation in `AppContext.jsx` → `navigator.geolocation.watchPosition` |
