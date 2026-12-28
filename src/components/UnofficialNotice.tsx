import { Info } from 'lucide-react'

// At the top of both login steps, before anything else, so nobody can take this for Knight Frank's own site.
export function UnofficialNotice() {
  return (
    <div className="border-b border-border bg-surface px-6 py-4 text-ink sm:px-12 lg:px-20">
      <p className="flex items-start gap-3 text-[15px]">
        <Info className="mt-1 size-4 shrink-0" aria-hidden="true" />
        <span>
          <b>Unofficial Prototype.</b> This is not a Knight Frank website. Built by Mohammed Faiz for Knight Frank's AI
          Intern Technical Challenge. Please do not enter real details.
        </span>
      </p>
    </div>
  )
}
