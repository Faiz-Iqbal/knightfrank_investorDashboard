interface Props {
  label: string
  code: string
}

// The demo code in one box per digit. Text, not fields, like DemoDetail. The boxes are only a picture, so
// screen readers skip them and hear the whole code once. Use it inside a <dl>.
export function DemoCode({ label, code }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <dt className="text-[13px] font-semibold text-ink">{label}</dt>
      <dd>
        <span className="sr-only">{code}</span>
        <span aria-hidden="true" className="flex gap-2">
          {[...code].map((digit, i) => (
            <span
              key={i}
              className="flex h-14 min-w-0 flex-1 items-center justify-center border border-input bg-white text-2xl text-ink"
            >
              {digit}
            </span>
          ))}
        </span>
      </dd>
    </div>
  )
}
