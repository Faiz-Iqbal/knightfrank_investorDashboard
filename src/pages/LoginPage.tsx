import { Loader2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { textLinkClass } from '@/components/ui/text-link'
import { DEMO_INVESTOR } from '@/data/demo-investor'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { useSessionStore } from '@/store/sessionStore'

interface LocationState {
  from?: { pathname: string; search: string }
}

// Step one of two: the password. The layout around it lives in AuthLayout.
export default function LoginPage() {
  usePageTitle('Login')
  const { isAuthenticated, submitPassword } = useSessionStore()
  const navigate = useNavigate()
  const routeState = useLocation().state as LocationState | null

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) return <Navigate to="/regions" replace />

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)
    // Short delay so the loading state is visible, as a real sign-in would be.
    window.setTimeout(() => {
      if (submitPassword(identifier, password)) {
        // Step two. Pass the page they were heading to along, so the verify page can send them there.
        navigate('/login/verify', { state: routeState })
      } else {
        setError('The details you entered do not match. Please try again.')
        setLoading(false)
      }
    }, 700)
  }

  return (
    <section className="w-full max-w-md self-center">
      <h1 className="mb-8 font-serif text-5xl">Login</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate aria-busy={loading}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="identifier">Username or Email</Label>
          <Input
            id="identifier"
            name="username"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            disabled={loading}
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'login-feedback' : undefined}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'login-feedback' : undefined}
          />
        </div>

        {/* Both regions are always in the page, so screen readers announce text when it appears:
            the error as an alert, the password-reset notice politely. */}
        <div>
          <FormError id="login-feedback" message={error} />
          <div role="status" aria-live="polite" className="text-sm">
            {notice && <p className="text-muted">{notice}</p>}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <Button type="submit" disabled={loading}>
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
      </form>

      <p className="mt-10 border-t border-border pt-4 text-xs text-muted">
        Demo access: username <b className="text-ink">{DEMO_INVESTOR.username}</b> or email{' '}
        <b className="text-ink">{DEMO_INVESTOR.email}</b>, password{' '}
        <b className="text-ink">{DEMO_INVESTOR.password}</b>. Next you will be asked for a demo code:{' '}
        <b className="text-ink">{DEMO_INVESTOR.authenticatorCode}</b>.
      </p>
    </section>
  )
}
