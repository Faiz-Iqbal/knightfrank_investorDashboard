import { useEffect, useRef, useState } from 'react'
import { FilterRail } from '@/components/FilterRail'
import { Button } from '@/components/ui/button'
import type { RailValues } from '@/lib/filterForm'
import type { PropertyFilters } from '@/lib/filters'

interface Props {
  filters: PropertyFilters
  appliedCount: number
  onApply: (values: RailValues) => void
  onClearAll: () => void
}

// Below 1024px the rail lives in a native <dialog>. showModal gives us the focus trap, Esc to close
// and the dimmed backdrop for free. The form is only mounted while open, so it always starts from the URL.
export function FilterSheet({ filters, appliedCount, onApply, onClearAll }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <div className="lg:hidden">
      {/* Only shown below 1024px, so 44px tall for touch. Never wraps or shrinks: "Filters (1)" stays on one line. */}
      <Button variant="secondary" className="h-11 shrink-0 whitespace-nowrap px-4" onClick={() => setOpen(true)}>
        Filters{appliedCount > 0 ? ` (${appliedCount})` : ''}
      </Button>
      {/* onClose also fires for Esc, which keeps `open` in step with the dialog. */}
      <dialog
        ref={ref}
        aria-label="Filters"
        onClose={() => setOpen(false)}
        // The entry animations start each time [open] makes it visible; close hides it at once.
        className="fixed inset-y-0 right-0 left-auto m-0 hidden h-dvh max-h-none w-full max-w-none flex-col overflow-y-auto bg-white p-6 text-ink backdrop:animate-fade-in backdrop:bg-black/40 open:flex open:animate-sheet-in sm:max-w-[400px]"
      >
        {/* A 44px target. The smaller margins take back its extra height, so the word and the filters
            below stay where they were. */}
        <div className="-mt-2.5 mb-1.5 flex justify-end">
          <Button type="button" variant="text" className="min-h-11 min-w-11 justify-end" onClick={() => setOpen(false)}>
            Close
          </Button>
        </div>
        {open && (
          <FilterRail
            filters={filters}
            onApply={onApply}
            onClearAll={onClearAll}
            onDone={() => setOpen(false)}
            applyVariant="primary"
          />
        )}
      </dialog>
    </div>
  )
}
