import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { AppLayout } from './app/AppLayout'
import { DecisionDetail } from './app/DecisionDetail'
import { DecisionFormPage } from './app/DecisionFormPage'
import { DecisionsList } from './app/DecisionsList'
import { NotFound } from './app/NotFound'
import { Overview } from './app/Overview'
import { ToastProvider } from './components/ui/Toast'
import { LandingPage } from './landing/LandingPage'
import { DecisionsProvider } from './store/DecisionsProvider'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function App() {
  return (
    // HashRouter: GitHub Pages has no server-side rewrites, so hash URLs are the
    // reliable way to make deep links and refreshes work.
    <HashRouter>
      <DecisionsProvider>
        <ToastProvider>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/app" element={<AppLayout />}>
              <Route index element={<Overview />} />
              <Route path="decisions" element={<DecisionsList />} />
              <Route path="decisions/new" element={<DecisionFormPage />} />
              <Route path="decisions/:id" element={<DecisionDetail />} />
              <Route path="decisions/:id/edit" element={<DecisionFormPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </DecisionsProvider>
    </HashRouter>
  )
}
