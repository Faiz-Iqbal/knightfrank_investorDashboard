interface Props {
  label: string
  value: string
}

// One demo login value, shown as text and not as a field: nobody can type a real password into this site.
// Use it inside a <dl>.
export function DemoDetail({ label, value }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <dt className="text-[13px] font-semibold text-ink">{label}</dt>
      <dd className="flex min-h-12 items-center border border-border bg-surface px-3 text-[15px] text-ink">{value}</dd>
    </div>
  )
}
