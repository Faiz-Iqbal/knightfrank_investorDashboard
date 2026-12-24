import { Link } from 'react-router'
import { ComparisonCell } from '@/components/ComparisonCell'
import { FadeInImage } from '@/components/FadeInImage'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { PropertyPicker } from '@/components/PropertyPicker'
import { RemoveFromCompareButton } from '@/components/RemoveFromCompareButton'
import { buttonVariants } from '@/components/ui/button-variants'
import type { ComparisonSection } from '@/lib/comparison'
import { COMPARE_PATH, propertyHref } from '@/lib/propertyDetail'
import { cn } from '@/lib/utils'
import type { Property } from '@/types/property'

const rowClass = 'grid grid-cols-2 gap-x-4'
const photoClass = 'aspect-[16/9] w-full'
const enter = 'animate-rise-in stagger'
const PICKER_LABELS = ['First property shown', 'Second property shown']
// Keeps a focused control clear of the names strip when tabbing backwards.
const clearOfNames = 'scroll-mt-28'

interface Props {
  /** The two on screen, in column order. */
  shown: Property[]
  /** Every compared property. With more than two, each name becomes a picker. */
  compared: Property[]
  /** The rows for the two on screen, from buildComparison: all of them, or only the ones that differ. */
  sections: ComparisonSection[]
  onPick: (column: number, id: string) => void
  onRemove: (id: string) => void
  className?: string
}

// The comparison below 768px: two columns, with each row's label on its own line above its cells.
// Still a real table, so a screen reader can announce "Yield, Durr HQ, 14.0%". CSS grid moves the
// label, and a table with a changed display can stop counting as a table, so the roles are written out.
// Only the names stay at the top. They stick inside the table, so nothing from the table up may have a
// transform, an animation or an overflow, and the thead has no box of its own to hold them back.
export function ComparisonPhoneTable({ shown, compared, sections, onPick, onRemove, className }: Props) {
  const canPick = compared.length > shown.length
  // The label column of the header rows: it keeps the columns lined up for screen readers and takes no room.
  const corner = <td role="cell" className="absolute" />

  return (
    <div className={className}>
      {canPick && <p className="pb-3 text-[13px] text-muted">Tags compare the two properties shown.</p>}
      <table role="table" aria-label="Comparison of the two properties shown" className="block text-left text-ink">
        <thead role="rowgroup" className="contents">
          <tr role="row" className={cn(rowClass, 'relative')}>
            {corner}
            {shown.map((p, column) => {
              const image = p.images[0]
              return (
                <td key={column} role="cell" className="min-w-0">
                  <div className={cn(enter, 'bg-surface [--i:1]')}>
                    {image ? (
                      <FadeInImage src={image.src} alt={image.alt} className={cn('block object-cover', photoClass)} />
                    ) : (
                      <ImagePlaceholder label="Image Not Available" className={photoClass} />
                    )}
                  </div>
                </td>
              )
            })}
          </tr>
          {/* Opaque and above the rows, so nothing shows through while they scroll underneath. */}
          <tr role="row" className={cn(rowClass, 'sticky top-0 z-10 border-b border-primary bg-white py-2')}>
            {corner}
            {/* Keyed by column, not by property, so a picker keeps focus when its property changes. */}
            {shown.map((p, column) => {
              const nameId = `compare-shown-${column}`
              return (
                // Named by the property alone, not by everything inside the header.
                <th key={column} role="columnheader" scope="col" aria-labelledby={nameId} className="min-w-0 font-normal">
                  {canPick ? (
                    <PropertyPicker
                      property={p}
                      options={compared}
                      label={PICKER_LABELS[column]}
                      nameId={nameId}
                      onPick={(id) => onPick(column, id)}
                    />
                  ) : (
                    <span id={nameId} className="block wrap-break-word text-sm leading-tight font-semibold">
                      {p.name}
                    </span>
                  )}
                </th>
              )
            })}
          </tr>
          <tr role="row" className={cn(rowClass, 'relative')}>
            {corner}
            {shown.map((p, column) => (
              <td key={column} role="cell" className="flex min-w-0 items-start justify-between gap-1">
                <div className="flex min-w-0 flex-col gap-0.5 py-3 text-[13px]">
                  <span className="wrap-break-word text-muted">
                    {p.city}, {p.country}
                  </span>
                  {p.confidential && <span className="text-xs font-semibold text-kf-red">Confidential</span>}
                </div>
                {/* Pulled out so the X, not its 44px target, lines up with the column edge. */}
                <RemoveFromCompareButton
                  name={p.name}
                  onRemove={() => onRemove(p.id)}
                  className={cn('-mr-3.5', clearOfNames)}
                />
              </td>
            ))}
          </tr>
        </thead>

        {sections.map((section) => (
          <tbody key={section.title} role="rowgroup" className={cn('block', enter, '[--i:2]')}>
            <tr role="row" className="block">
              <th
                role="rowheader"
                scope="rowgroup"
                colSpan={3}
                className="block pt-7 pb-3 font-serif text-2xl font-normal"
              >
                {section.title}
              </th>
            </tr>
            {section.rows.map((row) => (
              <tr key={row.key} role="row" className={cn(rowClass, 'gap-y-1.5 border-t border-border py-4')}>
                <th role="rowheader" scope="row" className="col-span-2 text-sm font-normal text-muted">
                  {row.label}
                  {row.labelNote && <span className="block text-[13px]">{row.labelNote}</span>}
                </th>
                {shown.map((p, column) => (
                  <td key={p.id} role="cell" className="min-w-0">
                    <ComparisonCell row={row} index={column} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}

        <tfoot role="rowgroup" className={cn('block', enter, '[--i:3]')}>
          <tr role="row" className={cn(rowClass, 'relative border-t border-border pt-5')}>
            {corner}
            {shown.map((p, column) => (
              <td key={column} role="cell" className="min-w-0">
                <Link
                  to={propertyHref(p.id, COMPARE_PATH)}
                  className={cn(buttonVariants({ variant: 'secondary' }), 'h-auto min-h-12 w-full px-2 py-2 text-center', clearOfNames)}
                >
                  View Property<span className="sr-only"> {p.name}</span>
                </Link>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
