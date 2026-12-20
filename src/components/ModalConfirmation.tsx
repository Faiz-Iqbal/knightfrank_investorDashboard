import { useEffect, useRef } from 'react'

// Replaces a modal's form once it is sent. The button that was pressed disappears, so focus moves
// here instead of being lost, and screen readers read the message.
export function ModalConfirmation({ heading }: { heading: string }) {
  const ref = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    ref.current?.focus()
  }, [])

  return (
    <p ref={ref} tabIndex={-1} role="status" className="animate-fade-in border border-border bg-surface p-4 text-[15px]">
      <strong className="font-semibold">{heading}</strong> Simulated for this prototype.
    </p>
  )
}
