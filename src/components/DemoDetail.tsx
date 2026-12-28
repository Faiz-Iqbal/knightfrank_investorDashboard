interface Props {
  label: string
  value: string
}

// One demo login value. It looks like the login boxes but is text, not a field: nobody can type a real
// password into this site. Use it inside a <dl>.
export function DemoDetail({ label, value }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <dt className="text-[13px] font-semibold text-ink">{label}</dt>
      <dd className="flex min-h-12 items-center border border-input bg-white px-3 text-[15px] text-ink">{value}</dd>
    </div>
  )
}
