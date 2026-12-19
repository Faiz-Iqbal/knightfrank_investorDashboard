import { dataLabel } from '@/lib/propertyDetail'
import type { Property } from '@/types/property'

// Every record says whether it is real brochure data or invented, as CLAUDE.md requires.
export function DataLabels({ property }: { property: Property }) {
  const { kind, source } = dataLabel(property)
  return (
    <section className="flex flex-col gap-1 border-t border-border pt-4 text-xs text-muted">
      <h2 className="font-semibold text-ink">About This Data</h2>
      <p>{kind}</p>
      {source && <p>Source: {source}</p>}
    </section>
  )
}
