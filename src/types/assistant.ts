import type { AnswerRow } from '@/lib/assistantAnswers'
import type { Recovery } from '@/lib/assistantReply'
import type { UnderstoodChip } from '@/lib/understoodChips'

export interface UserMessage {
  id: number
  role: 'user'
  text: string
}

export interface AssistantMessage {
  id: number
  role: 'assistant'
  text: string
  /** What the assistant read in the question, shown as chips under the reply. */
  chips: UnderstoodChip[]
  /** True when this reply changed the filters in the URL, so its chips can undo parts of it. */
  applied: boolean
  /** Ways out of zero results, from buildReply. Empty when there are none. */
  suggestions: Recovery[]
  /** Example queries offered when the question was not understood. */
  examples: string[]
  /** The properties of a compare reply, one table column each. Empty for every other reply. */
  rows: AnswerRow[]
}

export type ChatMessage = UserMessage | AssistantMessage

/** A reply before the store gives it an id. */
export type AssistantReplyDraft = Omit<AssistantMessage, 'id' | 'role'>
