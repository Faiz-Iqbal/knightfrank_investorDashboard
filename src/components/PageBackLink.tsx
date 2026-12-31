import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

interface Props {
  to: string
  label: string
}

/** The link at the top of a page that leads back to where the investor came from. */
export function PageBackLink({ to, label }: Props) {
  return (
    // Hover: the underline fades in and the arrow steps 2px back, the way the link goes.
    <Link
      to={to}
      className="group inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-primary underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current lg:min-h-0"
    >
      <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
      {label}
    </Link>
  )
}
