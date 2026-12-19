import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

interface Props {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

// The FilterSheet pattern: a native <dialog> opened with showModal gives the focus trap, Esc to close
// and the backdrop for free. Children mount only while open, so each opening starts fresh.
export function Modal({ open, title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // The close event also fires when the parent shuts the dialog itself (open is already false then).
      // Only a close the user made (Esc) is passed up, so handing over to another modal is not undone.
      onClose={() => open && onClose()}
      className="m-auto hidden max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[520px] flex-col gap-5 overflow-y-auto border border-border bg-white p-6 text-ink backdrop:bg-black/40 open:flex"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-xl font-bold leading-snug">
          {title}
        </h2>
        <Button type="button" variant="text" className="min-h-11 text-sm lg:min-h-0" onClick={onClose}>
          Close
        </Button>
      </div>
      {open && children}
    </dialog>
  )
}
