// One turn of the conversation: question in, reply and an action out. Pure, so every case can be
// tested without a browser. useAssistant carries out the action (URL, navigation, store).
import { buildReply } from '@/lib/assistantReply'
import type { PropertyFilters } from '@/lib/filters'
import { parseQuery } from '@/lib/queryParser'
import type { Vocabulary } from '@/lib/vocabulary'
import type { AssistantReplyDraft } from '@/types/assistant'
import type { Property } from '@/types/property'

/** none: the cards stay as they are. apply: put these filters in the URL. reset: clear filters and thread. */
export type TurnAction =
  | { kind: 'none' }
  | { kind: 'apply'; regionSlug: string; filters: PropertyFilters }
  | { kind: 'reset' }

export interface TurnContext {
  /** The region on screen. */
  regionSlug: string
  /** The filters on screen, from the URL. */
  filters: PropertyFilters
  properties: Property[]
  vocabulary: Vocabulary
}

export interface Turn {
  reply: AssistantReplyDraft
  action: TurnAction
}

export function runTurn(text: string, ctx: TurnContext): Turn {
  const parsed = parseQuery(text, { regionSlug: ctx.regionSlug, filters: ctx.filters, vocabulary: ctx.vocabulary })
  const reply = buildReply(parsed, ctx.properties, { regionSlug: ctx.regionSlug, filters: ctx.filters })

  // Only an understood search or compare changes the cards. A question is answered in the thread,
  // and a sentence that was not fully understood leaves everything as it was.
  let action: TurnAction = { kind: 'none' }
  if (parsed.ok && parsed.intent === 'reset') action = { kind: 'reset' }
  else if (parsed.ok && (parsed.intent === 'search' || parsed.intent === 'compare')) {
    action = { kind: 'apply', regionSlug: parsed.regionSlug ?? ctx.regionSlug, filters: parsed.filters }
  }

  return {
    reply: {
      text: reply.text,
      chips: parsed.understood,
      applied: action.kind === 'apply',
      suggestions: reply.suggestions ?? [],
      examples: reply.examples ?? [],
      // Ranking answers also carry rows, but only a compare is shown as a table.
      rows: parsed.ok && parsed.intent === 'compare' ? (reply.rows ?? []) : [],
    },
    action,
  }
}
