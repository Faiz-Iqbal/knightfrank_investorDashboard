import { ThinkingSparkles } from '@/components/ThinkingSparkles'

// Shown during the simulated thinking pause, in the same ivory box as a reply. It sits inside the
// conversation's polite live region, so screen readers hear "Assistant is thinking" once.
// With reduced motion the sparkles stay on screen, still.
export function ThinkingBubble() {
  return (
    <div className="flex items-center gap-2 self-start bg-surface px-4 py-2.5 text-[14px] leading-5 text-muted">
      <span className="sr-only">Assistant is thinking</span>
      <span aria-hidden="true">Thinking</span>
      <ThinkingSparkles />
    </div>
  )
}
