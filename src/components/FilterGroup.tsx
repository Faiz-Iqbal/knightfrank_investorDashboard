import type { ReactNode } from 'react'

interface Props {
  id: string
  title: string
  unit?: string
  error?: string
  children: ReactNode
}

// One block of the rail: a title with its unit, the boxes, and a short message when they are wrong.
export function FilterGroup({ id, title, unit, error, children }: Props) {
  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-2 flex w-full items-baseline justify-between text-[15px] font-semibold text-ink">
        {title}
        {unit && <span className="text-[13px] font-normal text-muted">{unit}</span>}
      </legend>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[13px] font-semibold text-ink">
          {error}
        </p>
      )}
    </fieldset>
  )
}
