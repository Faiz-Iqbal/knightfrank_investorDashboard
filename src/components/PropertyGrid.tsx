import type { ReactNode } from 'react'
import type { Property } from '@/types/property'
import { PropertyCard } from '@/components/PropertyCard'
import { staggerIndex } from '@/lib/motion'

// 1 column below 640px, 2 from 640px, 3 from 1360px, 4 from 1760px. Shared with the loading skeleton.
export const GRID_CLASS =
  'grid grid-cols-1 gap-6 min-[640px]:grid-cols-2 min-[1360px]:grid-cols-3 min-[1760px]:grid-cols-4'

interface Props {
  properties: Property[]
  /** Cards arrive in batches of this size (a page of results); each batch staggers from 0. */
  batchSize: number
  /** Optional extra row at the foot of each card, such as Remove on the Favourites page. */
  cardFooter?: (property: Property) => ReactNode
}

// Keyed by property id, so a card that stays in the results stays mounted and does not animate again.
// Only cards that newly mount play their entrance.
export function PropertyGrid({ properties, batchSize, cardFooter }: Props) {
  return (
    <div className={GRID_CLASS}>
      {properties.map((p, i) => (
        <PropertyCard key={p.id} property={p} entryIndex={staggerIndex(i, batchSize)} footer={cardFooter?.(p)} />
      ))}
    </div>
  )
}
