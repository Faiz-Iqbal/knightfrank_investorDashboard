import { Navigate, Outlet, useLocation } from 'react-router'
import { useSessionStore } from '@/store/sessionStore'

// Wraps every page that needs a login. Remembers where the visitor was going.
export function ProtectedRoute() {
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated)
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}
