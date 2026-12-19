import { AssistantBar } from '@/components/AssistantBar'
import { Conversation } from '@/components/Conversation'
import type { UnderstoodKey } from '@/lib/understoodChips'
import { useAssistantStore } from '@/store/assistantStore'

interface Props {
  /** True until the properties have loaded: the assistant needs them to build its vocabulary. */
  disabled: boolean
  onAsk: (text: string) => void
  onRemoveChip: (messageId: number, key: UnderstoodKey) => void
  onStartAgain: () => void
}

// The search bar, then the conversation once there is something in it.
export function AssistantPanel({ disabled, onAsk, onRemoveChip, onStartAgain }: Props) {
  const messages = useAssistantStore((s) => s.messages)
  return (
    <section aria-label="AI Assistant" className="flex flex-col gap-3">
      <AssistantBar disabled={disabled} hasThread={messages.length > 0} onAsk={onAsk} />
      {messages.length > 0 && (
        <Conversation messages={messages} onAsk={onAsk} onRemoveChip={onRemoveChip} onStartAgain={onStartAgain} />
      )}
    </section>
  )
}
