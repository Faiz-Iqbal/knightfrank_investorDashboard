import { Navigate, Outlet, useLocation } from 'react-router'
import { useSessionStore } from '@/store/sessionStore'

// Wraps both login steps, so nobody sees a login form before the page that says what this site is.
// The route state goes along: it holds the page they first asked for.
export function WelcomeGate() {
  const { isAuthenticated, hasSeenWelcome } = useSessionStore()
  const routeState: unknown = useLocation().state
  if (!isAuthenticated && !hasSeenWelcome) return <Navigate to="/welcome" replace state={routeState} />
  return <Outlet />
}
