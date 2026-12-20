import { CompareTable } from '@/components/CompareTable'
import { UnderstoodChipList } from '@/components/UnderstoodChipList'
import { Button } from '@/components/ui/button'
import type { UnderstoodKey } from '@/lib/understoodChips'
import { cn } from '@/lib/utils'
import type { ChatMessage as Message } from '@/types/assistant'

interface Props {
  message: Message
  /** The newest reply. Only it offers chip removal, recoveries and examples, so nothing stale is clickable. */
  latest: boolean
  /** The conversation covers the cards, so a reply that changed them offers a way back to them. */
  expanded: boolean
  onRemoveChip: (key: UnderstoodKey) => void
  onAsk: (text: string) => void
  onShowResults: () => void
}

// 44px tall below 1024px, so every button is easy to tap.
const actionClass =
  'border border-primary bg-white px-3 py-1.5 text-left text-[13px] text-ink transition-colors hover:bg-surface active:bg-border max-lg:min-h-11'

export function ChatMessage({ message, latest, expanded, onRemoveChip, onAsk, onShowResults }: Props) {
  if (message.role === 'user') {
    return (
      <div className="max-w-[360px] self-end bg-primary px-4 py-2.5 text-[14px] leading-5 text-white">
        <span className="sr-only">You asked: </span>
        {message.text}
      </div>
    )
  }

  const { text, chips, applied, suggestions, examples, rows } = message
  return (
    // A compare needs room for three columns; every other reply keeps the narrower bubble. The 100%
    // cap makes a wide table scroll inside the bubble instead of stretching it past the screen.
    <div
      className={cn(
        'flex flex-col gap-2.5 self-start bg-surface p-4 text-[14px] leading-5 text-ink',
        rows.length > 0 ? 'max-w-[min(100%,880px)]' : 'max-w-[640px]',
      )}
    >
      <p>
        <span className="sr-only">Assistant: </span>
        {text}
      </p>
      {chips.length > 0 && <UnderstoodChipList chips={chips} removable={latest && applied} onRemove={onRemoveChip} />}
      {rows.length > 0 && <CompareTable rows={rows} />}
      {latest && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {/* A recovery removes one filter, the same as removing its chip. */}
          {suggestions.map((s) => (
            <button key={s.key} type="button" className={actionClass} onClick={() => onRemoveChip(s.key)}>
              {s.label}
            </button>
          ))}
        </div>
      )}
      {latest && examples.length > 0 && (
        <div className="flex flex-col items-start gap-2">
          <span className="text-[12px] text-muted">Try Asking</span>
          {examples.map((q) => (
            <button key={q} type="button" className={actionClass} onClick={() => onAsk(q)}>
              {q}
            </button>
          ))}
        </div>
      )}
      {latest && applied && expanded && (
        <Button
          type="button"
          variant="link"
          className="animate-fade-in self-start text-[13px] max-lg:min-h-11"
          onClick={onShowResults}
        >
          Show Results
        </Button>
      )}
    </div>
  )
}
