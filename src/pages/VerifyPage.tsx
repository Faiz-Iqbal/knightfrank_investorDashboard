import { Loader2, ShieldCheck } from 'lucide-react'
import { useState, type ClipboardEvent, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { CodeInput } from '@/components/CodeInput'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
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

// Step two of two. The code is typed, unlike the password: it is a public demo code, shown on the page.
export default function VerifyPage() {
  usePageTitle('Two-Step Verification')
  const { isAuthenticated, passwordPassed, submitCode, backToPassword } = useSessionStore()
  const navigate = useNavigate()
  const routeState = useLocation().state as LocationState | null
  const from = routeState?.from

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Only reachable after the password step. (A refresh or a direct visit never gets here: WelcomeGate sends it to /welcome.)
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
        setError('That code is not correct. Please enter the demo code shown above.')
        setLoading(false)
      }
    }, 700)
  }

  // Same minimum height as the login step, so the heading starts at the same place on both.
  return (
    <section className="relative w-full max-w-md self-center lg:min-h-[25.5rem]">
      {/* -ml-1 cancels the empty space inside the icon's own box. From lg up it sits above the heading without pushing it down. */}
      <ShieldCheck className="mb-4 -ml-1 size-8 text-primary lg:absolute lg:-top-11 lg:left-0" aria-hidden="true" />
      <h1 className="mb-3 font-serif text-5xl lg:text-[44px]">Two-Step Verification</h1>
      <p id="verify-hint" className="mb-8 text-[15px] text-muted">
        This step is simulated and no real authenticator app is used. Enter the demo code{' '}
        <b className="text-ink">{DEMO_INVESTOR.authenticatorCode}</b>.
      </p>

      <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
        <div className="mb-5 flex flex-col gap-2">
          <Label htmlFor="code">Demo Code</Label>
          <CodeInput
            id="code"
            length={CODE_LENGTH}
            value={code}
            onChange={(e) => setCode(digitsOnly(e.target.value))}
            onPaste={handlePaste}
            disabled={loading}
            invalid={Boolean(error)}
            aria-describedby={error ? 'verify-hint verify-feedback' : 'verify-hint'}
          />
        </div>

        {/* Always in the page, so screen readers announce the error as an alert when it appears.
            Margins, not a flex gap: while it is empty they collapse into one 20px space. */}
        <div className="mb-5">
          <FormError id="verify-feedback" message={error} />
        </div>

        <div className="flex items-center justify-between gap-4">
          <Button type="submit" disabled={loading}>
            {loading && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
            {loading ? 'Verifying' : 'Verify'}
          </Button>
          {/* A link because it navigates. It also clears the password step, and keeps the page they were heading to. */}
          <Link to="/login" state={routeState} onClick={backToPassword} className={cn(textLinkClass, 'text-sm')}>
            Back To Login
          </Link>
        </div>
      </form>
    </section>
  )
}
