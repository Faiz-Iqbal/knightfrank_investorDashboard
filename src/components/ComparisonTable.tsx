import { Link } from 'react-router'
import { ComparisonCell } from '@/components/ComparisonCell'
import { FadeInImage } from '@/components/FadeInImage'
import { ImagePlaceholder } from '@/components/ImagePlaceholder'
import { RemoveFromCompareButton } from '@/components/RemoveFromCompareButton'
import { buttonVariants } from '@/components/ui/button-variants'
import type { ComparisonSection } from '@/lib/comparison'
import { COMPARE_PATH, propertyHref } from '@/lib/propertyDetail'
import { cn } from '@/lib/utils'
import type { Property } from '@/types/property'

// The gap between columns is padding inside the cells, so the row lines run unbroken across it.
const gutter = 'pl-4 paper:pl-3 lg:pl-6'
const line = 'border-t border-border'
const photoClass = 'aspect-[16/9] max-h-[280px] w-full paper:aspect-auto paper:h-16'
// Opaque and above the rows, so nothing shows through while they scroll underneath.
const stickyClass =
  'sticky top-0 z-10 border-b border-primary bg-white pt-3 pb-4 align-top paper:static paper:pt-1.5 paper:pb-2'
// On paper a table hidden on a phone is shown for the first time, which would start its entrance.
const enter = 'animate-rise-in stagger paper:animate-none'

interface Props {
  properties: Property[]
  /** The rows to show, from buildComparison: all of them, or only the ones that differ. */
  sections: ComparisonSection[]
  onRemove: (id: string) => void
  className?: string
}

// One column per property, one row per figure, in a real table: a screen reader can announce
// "Yield, Durr HQ, 14.0%" as it moves between cells.
// The names stay at the top of the window. A transform on the table or its header would break that,
// so the entrance is on the photos, the sections and the last row, never on anything around the names.
// Borders are separate because collapsed ones do not travel with a sticky cell.
// data-comparison switches on the print styles (the "paper" variant in index.css).
export function ComparisonTable({ properties, sections, onRemove, className }: Props) {
  return (
    <table
      data-comparison
      className={cn('w-full table-fixed border-separate border-spacing-0 text-left text-ink', className)}
    >
      <caption className="sr-only">Comparison of {properties.length} properties</caption>
      {/* Only the label column has a width; a fixed table shares the rest equally. */}
      <colgroup>
        <col className="w-[116px] paper:w-[116px] lg:w-[210px]" />
        {properties.map((p) => (
          <col key={p.id} />
        ))}
      </colgroup>

      <thead>
        <tr>
          <td />
          {properties.map((p) => {
            const image = p.images[0]
            return (
              <td key={p.id} className={cn(gutter, 'align-top')}>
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
        <tr>
          <td className={stickyClass} />
          {properties.map((p) => (
            // Named by the property alone. Otherwise a screen reader would read the place and the
            // remove button out as part of the header, before every figure in the column.
            <th key={p.id} scope="col" aria-labelledby={`compare-${p.id}`} className={cn(stickyClass, gutter, 'font-normal')}>
              <div className="flex items-start justify-between gap-1">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span
                    id={`compare-${p.id}`}
                    className="wrap-break-word text-sm font-bold leading-snug paper:text-[13px] lg:text-lg"
                  >
                    {p.name}
                  </span>
                  <span className="text-[13px] text-muted paper:text-[11px]">
                    {p.city}, {p.country}
                  </span>
                  {p.confidential && <span className="text-xs font-semibold text-kf-red paper:text-[11px]">Confidential</span>}
                </div>
                {/* Pulled out so the X, not its 44px target, lines up with the name and the column edge. */}
                <RemoveFromCompareButton
                  name={p.name}
                  onRemove={() => onRemove(p.id)}
                  className="-mt-3 -mr-3.5 paper:hidden"
                />
              </div>
            </th>
          ))}
        </tr>
      </thead>

      {sections.map((section) => (
        <tbody key={section.title} className={cn(enter, '[--i:2]')}>
          <tr className="paper:break-inside-avoid paper:break-after-avoid">
            <th
              scope="rowgroup"
              colSpan={properties.length + 1}
              className="pt-9 pb-3 font-serif text-2xl font-normal paper:pt-2 paper:pb-0.5 paper:text-base"
            >
              {section.title}
            </th>
          </tr>
          {section.rows.map((row) => (
            <tr key={row.key} className="paper:break-inside-avoid">
              <th
                scope="row"
                className={cn(line, 'py-4 align-top text-sm font-normal text-muted paper:py-1.5 paper:text-[11px]')}
              >
                {row.label}
                {row.labelNote && <span className="block text-[13px] paper:text-[10px]">{row.labelNote}</span>}
              </th>
              {properties.map((p, i) => (
                <td key={p.id} className={cn(line, gutter, 'py-4 align-top paper:py-1.5')}>
                  <ComparisonCell row={row} index={i} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      ))}

      <tfoot className={cn(enter, '[--i:3] paper:hidden')}>
        <tr>
          <td className={line} />
          {properties.map((p) => (
            <td key={p.id} className={cn(line, gutter, 'pt-5')}>
              {/* scroll-mt keeps a focused link clear of the names row when tabbing backwards. */}
              <Link
                to={propertyHref(p.id, COMPARE_PATH)}
                className={cn(buttonVariants({ variant: 'secondary' }), 'w-full scroll-mt-40 px-2')}
              >
                View Property<span className="sr-only"> {p.name}</span>
              </Link>
            </td>
          ))}
        </tr>
      </tfoot>
    </table>
  )
}
