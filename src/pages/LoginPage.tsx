import { Loader2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { Logo } from '@/components/Logo'
import { Tagline } from '@/components/Tagline'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DEMO_INVESTOR } from '@/data/demo-investor'
import { useSessionStore } from '@/store/sessionStore'

interface LocationState {
  from?: { pathname: string; search: string }
}

export default function LoginPage() {
  const { isAuthenticated, logIn } = useSessionStore()
  const navigate = useNavigate()
  const from = (useLocation().state as LocationState | null)?.from

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated && !loading) return <Navigate to="/regions" replace />

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)
    // Short delay so the loading state is visible, as a real sign-in would be.
    window.setTimeout(() => {
      if (logIn(identifier, password)) {
        navigate(from ? `${from.pathname}${from.search}` : '/regions', { replace: true })
      } else {
        setError('The details you entered do not match. Please try again.')
        setLoading(false)
      }
    }, 700)
  }

  return (
    <div className="grid min-h-screen grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      {/* Cover photo: decorative (the page has its own text), so empty alt. One image, two shapes:
          a banner above the form below lg, and the left half of the page from lg up. */}
      <div className="relative h-40 bg-kf-green sm:h-[220px] lg:h-auto">
        <img src="/images/login-cover.webp" alt="" className="absolute inset-0 size-full object-cover" />
      </div>

      <main className="flex flex-col justify-between gap-12 px-6 py-8 sm:px-12 lg:px-20">
        <Logo className="h-8 self-start" />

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

            {/* Always in the page so screen readers announce text when it appears */}
            <div id="login-feedback" role="status" aria-live="polite" className="text-sm">
              {error && <p className="border border-border bg-surface px-3 py-2 text-ink">{error}</p>}
              {notice && <p className="text-muted">{notice}</p>}
            </div>

            <div className="flex items-center justify-between gap-4">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="size-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />}
                {loading ? 'Signing In' : 'Login'}
              </Button>
              <button
                type="button"
                onClick={() => setNotice('Password resets are not available in this prototype.')}
                className="text-sm font-semibold text-kf-green underline underline-offset-4"
              >
                Forgot Password
              </button>
            </div>
          </form>

          <p className="mt-10 border-t border-border pt-4 text-xs text-muted">
            Demo access: username <b className="text-ink">{DEMO_INVESTOR.username}</b> or email{' '}
            <b className="text-ink">{DEMO_INVESTOR.email}</b>, password{' '}
            <b className="text-ink">{DEMO_INVESTOR.password}</b>.
          </p>
        </section>

        <footer className="flex flex-col gap-1 text-kf-green">
          <Tagline className="font-serif text-xl" />
          <p className="text-sm text-muted">Partnership. Integrity. Prosperity.</p>
        </footer>
      </main>
    </div>
  )
}
