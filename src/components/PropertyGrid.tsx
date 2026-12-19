import type { Property } from '@/types/property'
import { PropertyCard } from '@/components/PropertyCard'

// 1 column below 640px, 2 from 640px, 3 from 1360px, 4 from 1760px. Shared with the loading skeleton.
export const GRID_CLASS =
  'grid grid-cols-1 gap-6 min-[640px]:grid-cols-2 min-[1360px]:grid-cols-3 min-[1760px]:grid-cols-4'

export function PropertyGrid({ properties }: { properties: Property[] }) {
  return (
    <div className={GRID_CLASS}>
      {properties.map((p) => (
        <PropertyCard key={p.id} property={p} />
      ))}
    </div>
  )
}
