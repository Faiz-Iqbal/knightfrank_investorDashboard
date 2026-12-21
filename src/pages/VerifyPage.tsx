import { Loader2, ShieldCheck } from 'lucide-react'
import { useState, type ClipboardEvent, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { CodeInput } from '@/components/CodeInput'
import { FormError } from '@/components/FormError'
import { Label } from '@/components/ui/label'
import { textLinkClass } from '@/components/ui/text-link'
import { DEMO_INVESTOR } from '@/data/demo-investor'
import { digitsOnly } from '@/lib/demoAuth'
import { usePageTitle } from '@/lib/usePageTitle'
import { cn } from '@/lib/utils'
import { useSessionStore } from '@/store/sessionStore'

interface LocationState {
  from?: { pathname: string; search: string }
}

const CODE_LENGTH = 6

export default function VerifyPage() {
  usePageTitle('Two-Step Verification')
  const { isAuthenticated, passwordPassed, submitCode, backToPassword } = useSessionStore()
  const navigate = useNavigate()
  const routeState = useLocation().state as LocationState | null
  const from = routeState?.from

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Only reachable after the password step. A refresh or a direct visit starts again at /login.
  // The state goes along so "Back To Login" (which clears the step first) still remembers the page they wanted.
  if (!passwordPassed && !isAuthenticated) return <Navigate to="/login" replace state={routeState} />
  if (isAuthenticated && !loading) return <Navigate to="/regions" replace />

  // maxLength would cut "482 913" to "482 91" before onChange sees it, so pasted text is cleaned here first.
  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault()
    setCode(digitsOnly(e.clipboardData.getData('text')).slice(0, CODE_LENGTH))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    // Same short delay as the password step, so it feels like a real check.
    window.setTimeout(() => {
      if (submitCode(code)) {
        navigate(from ? `${from.pathname}${from.search}` : '/regions', { replace: true })
      } else {
        setError('That code is not correct. Please try again.')
        setLoading(false)
      }
    }, 700)
  }

  return (
    <section className="w-full max-w-md self-center">
      <ShieldCheck className="mb-4 size-8 text-primary" aria-hidden="true" />
      <h1 className="mb-3 font-serif text-5xl">Two-Step Verification</h1>
      <p className="mb-8 text-[15px] text-muted">Enter the 6-digit code from your authenticator app.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate aria-busy={loading}>
        <div className="flex flex-col gap-2">
          <Label htmlFor="code">Authenticator Code</Label>
          <CodeInput
            id="code"
            length={CODE_LENGTH}
            value={code}
            onChange={(e) => setCode(digitsOnly(e.target.value))}
            onPaste={handlePaste}
            disabled={loading}
            invalid={Boolean(error)}
            aria-describedby={error ? 'verify-feedback' : undefined}
          />
        </div>

        {/* Always in the page, so screen readers announce the error as an alert when it appears */}
        <FormError id="verify-feedback" message={error} />

        <div className="flex items-center justify-between gap-4">
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
            {loading ? 'Verifying' : 'Verify'}
          </Button>
          {/* A link because it navigates. It also clears the password step, and keeps the page they were heading to. */}
          <Link
            to="/login"
            state={routeState}
            onClick={backToPassword}
            className={cn(textLinkClass, 'text-sm')}
          >
            Back To Login
          </Link>
        </div>
      </form>

      <p className="mt-10 border-t border-border pt-4 text-xs text-muted">
        Demo code: <b className="text-ink">{DEMO_INVESTOR.authenticatorCode}</b>. This step is simulated and no real
        authenticator app is used.
      </p>
    </section>
  )
}
