// The red full stop is part of the brand. Keep it to this one place per page.
export function Tagline({ className }: { className?: string }) {
  return (
    <p className={className}>
      Connecting people &amp; property, perfectly<span className="text-kf-red">.</span>
    </p>
  )
}
