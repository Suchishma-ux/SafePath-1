import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Layout, { Toasts } from './components/Layout'
import { useApp } from './context/AppContext'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import NavigatePage from './pages/NavigatePage'
import Journey from './pages/Journey'
import SOS from './pages/SOS'
import Contacts from './pages/Contacts'
import SettingsPage from './pages/SettingsPage'

function Protected({ children }) {
  const { user } = useApp()
  const loc = useLocation()
  if (!user) return <Navigate to="/auth" replace state={{ from: loc.pathname }} />
  return children
}

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Toasts />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/app"
          element={
            <Protected>
              <Layout />
            </Protected>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="navigate" element={<NavigatePage />} />
          <Route path="journey" element={<Journey />} />
          <Route path="sos" element={<SOS />} />
          <Route path="contacts" element={<Contacts />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
