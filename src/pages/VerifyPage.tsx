import { Loader2, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { DemoDetail } from '@/components/DemoDetail'
import { Button } from '@/components/ui/button'
import { textLinkClass } from '@/components/ui/text-link'
import { DEMO_INVESTOR } from '@/data/demo-investor'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { useSessionStore } from '@/store/sessionStore'

interface LocationState {
  from?: { pathname: string; search: string }
}

// Step two of two: the demo code, filled in like the details on the login page.
export default function VerifyPage() {
  usePageTitle('Two-Step Verification')
  const { isAuthenticated, passwordPassed, submitCode, backToPassword } = useSessionStore()
  const navigate = useNavigate()
  const routeState = useLocation().state as LocationState | null
  const from = routeState?.from
  const [loading, setLoading] = useState(false)

  // Only reachable after the password step. A refresh or a direct visit starts again at /login.
  // The state goes along so "Back To Login" (which clears the step first) still remembers the page they wanted.
  if (!passwordPassed && !isAuthenticated) return <Navigate to="/login" replace state={routeState} />
  if (isAuthenticated && !loading) return <Navigate to="/regions" replace />

  function verify() {
    setLoading(true)
    // Same short delay as the password step, so it feels like a real check.
    window.setTimeout(() => {
      submitCode(DEMO_INVESTOR.authenticatorCode)
      navigate(from ? `${from.pathname}${from.search}` : '/regions', { replace: true })
    }, 700)
  }

  return (
    <section className="w-full max-w-md self-center">
      <ShieldCheck className="mb-4 size-8 text-primary" aria-hidden="true" />
      <h1 className="mb-3 font-serif text-5xl">Two-Step Verification</h1>
      <p className="mb-8 text-[15px] text-muted">
        This step is simulated and no real authenticator app is used. The demo code is already filled in.
      </p>

      <dl className="mb-5">
        <DemoDetail label="Demo Code" value={DEMO_INVESTOR.authenticatorCode} />
      </dl>

      <div className="flex items-center justify-between gap-4">
        <Button type="button" onClick={verify} disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
          {loading ? 'Verifying' : 'Verify'}
        </Button>
        {/* A link because it navigates. It also clears the password step, and keeps the page they were heading to. */}
        <Link to="/login" state={routeState} onClick={backToPassword} className={cn(textLinkClass, 'text-sm')}>
          Back To Login
        </Link>
      </div>
    </section>
  )
}
