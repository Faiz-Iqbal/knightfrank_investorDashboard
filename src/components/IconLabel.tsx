import type { LucideIcon } from 'lucide-react'

interface Props {
  icon: LucideIcon
  label: string
  /** Hide the label below the sm breakpoint (640px) but keep it for screen readers. */
  collapse?: boolean
}

// An icon beside a label. With collapse, small screens show the icon only; the label stays
// in the page as sr-only text, so the control keeps its accessible name.
export function IconLabel({ icon: Icon, label, collapse = false }: Props) {
  return (
    <>
      <Icon className="size-[18px] shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span className={collapse ? 'sr-only sm:not-sr-only' : undefined}>{label}</span>
    </>
  )
}
