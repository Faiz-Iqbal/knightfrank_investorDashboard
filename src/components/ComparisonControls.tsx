import { Check, Plus } from 'lucide-react'
import { useId, type Ref } from 'react'
import { Button } from '@/components/ui/button'
import { COMPARE_LIMIT, isCompareFull } from '@/lib/compareList'

interface Props {
  /** The ids being compared. */
  ids: string[]
  /** The page puts focus back on Add Property when the modal closes. */
  addRef?: Ref<HTMLButtonElement>
  onAdd: () => void
  differencesOnly: boolean
  onDifferencesOnly: (on: boolean) => void
  /** Rows hidden by Show Differences Only. */
  hiddenRows: number
  onDownload: () => void
}

// The page passes the state in, so each state is plain to test. Never printed.
// With fewer than two properties there is nothing to compare or download, so only Add Property shows.
// Below 768px it is also on its own, because the table is not shown there.
export function ComparisonControls({
  ids,
  addRef,
  onAdd,
  differencesOnly,
  onDifferencesOnly,
  hiddenRows,
  onDownload,
}: Props) {
  const uid = useId()
  const comparing = ids.length > 1
  const full = isCompareFull(ids)

  return (
    <div className="flex flex-col gap-2 paper:hidden lg:items-end">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:justify-end">
        {comparing && (
          <label className="hidden min-h-11 cursor-pointer items-center gap-2.5 text-[15px] md:flex">
            {/* A real checkbox, drawn square and black; the tick lies on top and ignores the pointer. */}
            <span className="relative flex size-5 shrink-0">
              <input
                type="checkbox"
                checked={differencesOnly}
                onChange={(e) => onDifferencesOnly(e.target.checked)}
                className="peer size-5 cursor-pointer appearance-none border border-muted bg-white transition-colors checked:border-primary checked:bg-primary"
              />
              <Check
                className="pointer-events-none absolute inset-0.5 size-4 text-white opacity-0 peer-checked:opacity-100"
                aria-hidden="true"
              />
            </span>
            Show Differences Only
          </label>
        )}
        <Button
          ref={addRef}
          variant="secondary"
          disabled={full}
          aria-describedby={full ? `${uid}-full` : undefined}
          onClick={onAdd}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add Property
        </Button>
        {comparing && (
          <Button className="hidden md:inline-flex" aria-describedby={`${uid}-print`} onClick={onDownload}>
            Download Comparison
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-muted lg:justify-end">
        {full && (
          <p id={`${uid}-full`}>
            {COMPARE_LIMIT} of {COMPARE_LIMIT} added. Remove one to add another.
          </p>
        )}
        {comparing && (
          <p id={`${uid}-print`} className="hidden md:block">
            Opens your print window. Choose Save as PDF.
          </p>
        )}
        {/* Always in the page, even when empty, so a screen reader hears the words when they appear.
            The negative margin takes back the gap an empty one would leave. */}
        <p role="status" className="text-ink empty:-ml-6">
          {comparing && differencesOnly && `${hiddenRows} matching ${hiddenRows === 1 ? 'row' : 'rows'} hidden`}
        </p>
      </div>
    </div>
  )
}
