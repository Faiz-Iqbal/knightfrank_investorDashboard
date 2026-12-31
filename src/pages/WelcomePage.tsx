import { Link, Navigate, useLocation } from 'react-router'
import { buttonVariants } from '@/components/ui/button-variants'
import { usePageTitle } from '@/lib/usePageTitle'
import { useSessionStore } from '@/store/sessionStore'

// The first page every visitor sees. Deliberately plain: no logo, tagline or fields, so it cannot
// be taken for Knight Frank's own site.
export default function WelcomePage() {
  usePageTitle('Welcome')
  const { isAuthenticated, continueFromWelcome } = useSessionStore()
  const routeState: unknown = useLocation().state

  if (isAuthenticated) return <Navigate to="/regions" replace />

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 py-12 text-ink sm:px-12">
      <div className="w-full max-w-xl animate-fade-in">
        <h1 className="mb-6 font-serif text-4xl sm:text-5xl">AI Intern Technical Challenge</h1>
        <p className="mb-10 text-base leading-relaxed">
          This is an unofficial prototype of a global investment portal, built by Mohammed Faiz for Knight Frank's AI
          Intern Technical Challenge. It is not a Knight Frank website. It uses a demo login, and there are no real
          accounts.
        </p>
        {/* A link because it navigates. The state carries the page they first asked for on to the login. */}
        <Link to="/login" state={routeState} onClick={continueFromWelcome} className={buttonVariants()}>
          Continue to Demo
        </Link>
      </div>
    </main>
  )
}
