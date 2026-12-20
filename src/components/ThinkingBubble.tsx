// Delays for the three dots, so they pulse one after another instead of together.
const DOT_DELAYS = ['0ms', '200ms', '400ms']

// Shown during the simulated thinking pause, in the same ivory box as a reply. It sits inside the
// conversation's polite live region, so screen readers hear "Assistant is thinking" once.
// With reduced motion the dots are hidden and only the static word remains.
export function ThinkingBubble() {
  return (
    <div className="flex items-center gap-2 self-start bg-surface px-4 py-2.5 text-[14px] leading-5 text-muted">
      <span className="sr-only">Assistant is thinking</span>
      <span aria-hidden="true">Thinking</span>
      <span aria-hidden="true" className="flex gap-1 motion-reduce:hidden">
        {DOT_DELAYS.map((delay) => (
          <span key={delay} className="size-1 animate-pulse bg-muted" style={{ animationDelay: delay }} />
        ))}
      </span>
    </div>
  )
}
