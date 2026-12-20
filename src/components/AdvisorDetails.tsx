import { Mail, Phone } from 'lucide-react'
import type { Advisor } from '@/types/property'

// Plain text, not tel: or mailto: links: every advisor is fictional, including on real listings.
export function AdvisorDetails({ advisor }: { advisor: Advisor }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">Advisor</h2>
      <div className="flex flex-col gap-1 text-[15px]">
        <p className="font-semibold text-kf-red">{advisor.name}</p>
        <p className="text-muted">{advisor.title}</p>
        {/* The icons are decoration; the words "Phone" and "Email" are kept for screen readers. */}
        <p className="flex items-center gap-2 pt-2">
          <Phone className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <span>
            <span className="sr-only">Phone: </span>
            {advisor.phone}
          </span>
        </p>
        <p className="flex min-w-0 items-center gap-2">
          <Mail className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <span className="min-w-0 break-all">
            <span className="sr-only">Email: </span>
            {advisor.email}
          </span>
        </p>
        <p className="pt-2 text-xs text-muted">Fictional advisor for demonstration</p>
      </div>
    </section>
  )
}
