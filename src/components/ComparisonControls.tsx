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
  /** Rows hidden by Show Differences Only, comparing every property. */
  hiddenRows: number
  /** The same below 768px, where only two properties are on screen. */
  hiddenRowsOnPhone: number
  onDownload: () => void
}

const hiddenText = (rows: number) => `${rows} matching ${rows === 1 ? 'row' : 'rows'} hidden`

// The page passes the state in, so each state is plain to test. Never printed.
// With fewer than two properties there is nothing to compare or download, so only Add Property shows.
// Below 768px the controls are stacked at full width.
export function ComparisonControls({
  ids,
  addRef,
  onAdd,
  differencesOnly,
  onDifferencesOnly,
  hiddenRows,
  hiddenRowsOnPhone,
  onDownload,
}: Props) {
  const uid = useId()
  const comparing = ids.length > 1
  const full = isCompareFull(ids)

  return (
    <div className="flex flex-col gap-2 paper:hidden lg:items-end">
      <div className="flex flex-col gap-x-6 gap-y-3 md:flex-row md:flex-wrap md:items-center lg:justify-end">
        {comparing && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 self-start text-[15px] md:self-auto">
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
          className="h-auto min-h-12 py-2"
          disabled={full}
          aria-describedby={full ? `${uid}-full` : undefined}
          onClick={onAdd}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add Property
        </Button>
        {comparing && (
          // Grows instead of cutting its words off when a reader has made the text larger.
          <Button className="h-auto min-h-12 py-2" aria-describedby={`${uid}-print`} onClick={onDownload}>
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
          <p id={`${uid}-print`}>Opens your print window. Choose Save as PDF.</p>
        )}
        {/* Always in the page, even when empty, so a screen reader hears the words when they appear.
            The negative margin takes back the gap an empty one would leave. CSS shows one of the two
            counts, as it does with the two tables. */}
        <p role="status" className="text-ink empty:-ml-6">
          {comparing && differencesOnly && (
            <>
              <span className="md:hidden">{hiddenText(hiddenRowsOnPhone)}</span>
              <span className="hidden md:inline">{hiddenText(hiddenRows)}</span>
            </>
          )}
        </p>
      </div>
    </div>
  )
}
