import { create } from 'zustand'
import type { UnderstoodKey } from '@/lib/understoodChips'
import type { AssistantReplyDraft, ChatMessage } from '@/types/assistant'

interface AssistantState {
  /** The thread, oldest first. */
  messages: ChatMessage[]
  nextId: number
  /** The question waiting for its reply during the thinking pause, or null. Not part of the thread yet. */
  pending: string | null
  setPending: (question: string | null) => void
  /** Adds a question and its reply together, so the thread never shows a question without an answer. */
  addExchange: (question: string, reply: AssistantReplyDraft) => void
  /** Drops one chip from a reply. Its recovery buttons go too, because they no longer fit the filters. */
  removeChip: (messageId: number, key: UnderstoodKey) => void
  /** True while the conversation covers the cards. */
  expanded: boolean
  setExpanded: (expanded: boolean) => void
  /** Empties the thread, drops any pending question and collapses, so the next question starts in the compact box. */
  clear: () => void
}

// No persist middleware on purpose: the thread lives in memory only, so a refresh clears it.
// It sits outside the page component, so it survives moving between regions.
export const useAssistantStore = create<AssistantState>()((set) => ({
  messages: [],
  nextId: 1,
  pending: null,
  setPending: (pending) => set({ pending }),
  // The reply has arrived, so the waiting question becomes a real message and pending ends.
  addExchange: (question, reply) =>
    set((s) => ({
      messages: [
        ...s.messages,
        { id: s.nextId, role: 'user', text: question },
        { id: s.nextId + 1, role: 'assistant', ...reply },
      ],
      nextId: s.nextId + 2,
      pending: null,
    })),
  removeChip: (messageId, key) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === messageId && m.role === 'assistant'
          ? { ...m, chips: m.chips.filter((c) => c.key !== key), suggestions: [] }
          : m,
      ),
    })),
  expanded: false,
  setExpanded: (expanded) => set({ expanded }),
  clear: () => set({ messages: [], expanded: false, pending: null }),
}))
