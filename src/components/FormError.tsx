import { AlertCircle } from 'lucide-react'

interface Props {
  /** The always-present alert region's id, so the inputs' aria-describedby can point at it. */
  id: string
  /** Empty means no error: the region stays in the page, so a new message is announced. */
  message: string
}

// The one place the pale red tint is allowed (see the Brand section of CLAUDE.md): the verify error and Forgot Password.
// Only the banner fades in; the alert region around it never unmounts, so announcements are unchanged.
export function FormError({ id, message }: Props) {
  return (
    <div id={id} role="alert" className="text-sm">
      {message && (
        <p className="flex animate-fade-in items-start gap-2 border border-kf-red bg-error-surface px-3 py-2 text-error-ink">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </p>
      )}
    </div>
  )
}
