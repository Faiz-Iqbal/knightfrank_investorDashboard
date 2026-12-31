import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { DemoDetail } from '@/components/DemoDetail'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { textLinkClass } from '@/components/ui/text-link'
import { DEMO_INVESTOR } from '@/data/demo-investor'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { useSessionStore } from '@/store/sessionStore'

// Step one of two: the demo password. The layout around it lives in AuthLayout.
// The details are filled in and cannot be edited, so the site never asks for anyone's real login.
export default function LoginPage() {
  usePageTitle('Demo Login')
  const { isAuthenticated, submitPassword } = useSessionStore()
  const navigate = useNavigate()
  const routeState: unknown = useLocation().state
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/regions" replace />

  function logIn() {
    setLoading(true)
    // Short delay so the loading state is visible, as a real sign-in would be.
    window.setTimeout(() => {
      submitPassword(DEMO_INVESTOR.username, DEMO_INVESTOR.password)
      // Step two. Pass the page they were heading to along, so the verify page can send them there.
      navigate('/login/verify', { state: routeState })
    }, 700)
  }

  // From lg up both steps share one minimum height, tall enough for a message, so the centred heading stays put.
  return (
    <section className="w-full max-w-md self-center lg:min-h-[25.5rem]">
      <h1 className="mb-3 font-serif text-5xl lg:text-[44px]">Demo Login</h1>
      <p className="mb-8 text-[15px] text-muted">The demo details are already filled in. Select Login to continue.</p>

      <dl className="mb-5 flex flex-col gap-5">
        <DemoDetail label="Demo Username" value={DEMO_INVESTOR.username} />
        <DemoDetail label="Demo Password" value={DEMO_INVESTOR.password} />
      </dl>

      {/* Always in the page, so screen readers announce the text when it appears. */}
      <div className="mb-5">
        <FormError id="login-feedback" message={notice} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <Button type="button" onClick={logIn} disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
          {loading ? 'Signing In' : 'Login'}
        </Button>
        <button
          type="button"
          onClick={() => setNotice('Password resets are not available in this prototype.')}
          className={cn(textLinkClass, 'text-sm')}
        >
          Forgot Password
        </button>
      </div>
    </section>
  )
}
