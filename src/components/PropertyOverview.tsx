import { NOT_STATED } from '@/lib/compareTable'
import { tenantList } from '@/lib/propertyDetail'
import type { Property } from '@/types/property'

const headingClass = 'text-lg font-bold'
const listClass = 'flex list-[square] flex-col gap-1.5 pl-5 text-[15px] marker:text-muted'

export function PropertyOverview({ property: p }: { property: Property }) {
  const tenants = tenantList(p)
  return (
    <>
      <section className="flex flex-col gap-3">
        <h2 className={headingClass}>Summary</h2>
        <p className="max-w-[70ch] text-[15px] leading-relaxed">{p.summary}</p>
      </section>

      {p.highlights.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className={headingClass}>Highlights</h2>
          <ul className={listClass}>
            {p.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className={headingClass}>Tenancy</h2>
        {tenants.length > 0 ? (
          <ul className={listClass}>
            {tenants.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ) : (
          <p className="text-[15px] text-muted">Tenants {NOT_STATED.toLowerCase()}</p>
        )}
      </section>
    </>
  )
}
