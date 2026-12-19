import { UnderstoodChipList } from '@/components/UnderstoodChipList'
import type { UnderstoodKey } from '@/lib/understoodChips'
import type { ChatMessage as Message } from '@/types/assistant'

interface Props {
  message: Message
  /** The newest reply. Only it offers chip removal, recoveries and examples, so nothing stale is clickable. */
  latest: boolean
  onRemoveChip: (key: UnderstoodKey) => void
  onAsk: (text: string) => void
}

const actionClass = 'border border-primary bg-white px-3 py-1.5 text-left text-[13px] text-ink hover:bg-surface'

export function ChatMessage({ message, latest, onRemoveChip, onAsk }: Props) {
  if (message.role === 'user') {
    return (
      <div className="max-w-[360px] self-end bg-primary px-4 py-2.5 text-[14px] leading-5 text-white">
        <span className="sr-only">You asked: </span>
        {message.text}
      </div>
    )
  }

  const { text, chips, applied, suggestions, examples } = message
  return (
    <div className="flex max-w-[640px] flex-col gap-2.5 self-start bg-surface p-4 text-[14px] leading-5 text-ink">
      <p>
        <span className="sr-only">Assistant: </span>
        {text}
      </p>
      {chips.length > 0 && <UnderstoodChipList chips={chips} removable={latest && applied} onRemove={onRemoveChip} />}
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
    </div>
  )
}
