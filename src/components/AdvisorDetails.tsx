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
        <p className="flex items-center gap-2 pt-2">
          <Phone className="size-4 shrink-0 text-muted" strokeWidth={1.5} aria-label="Phone" />
          {advisor.phone}
        </p>
        <p className="flex min-w-0 items-center gap-2">
          <Mail className="size-4 shrink-0 text-muted" strokeWidth={1.5} aria-label="Email" />
          <span className="min-w-0 break-all">{advisor.email}</span>
        </p>
        <p className="pt-2 text-xs text-muted">Fictional advisor for demonstration</p>
      </div>
    </section>
  )
}
