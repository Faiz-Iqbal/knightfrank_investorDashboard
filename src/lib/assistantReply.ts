// The assistant's one-sentence replies. Every count comes from applyFilters in filters.ts, the same
// function the cards use, so a reply can never claim more or fewer results than are on screen.
import {
  SORT_PHRASES,
  answerQuestion,
  describeConditions,
  describeNoun,
  describePlace,
  listNames,
  type Answer,
  type AnswerContext,
} from '@/lib/assistantAnswers'
import { DEFAULT_FILTERS, applyFilters, getRegionProperties, type PropertyFilters } from '@/lib/filters'
import type { ParsedQuery } from '@/lib/queryParser'
import { buildUnderstoodChips, removeUnderstoodChip, type UnderstoodKey } from '@/lib/understoodChips'
import type { Property } from '@/types/property'

/** The four example queries from the brief, offered when a question is not understood. */
export const EXAMPLE_QUERIES: readonly string[] = [
  'Show me all logistics assets in Europe yielding above 6.5%.',
  'What hotels are available in the Middle East below AED 500 million?',
  'Compare the three highest-yielding office assets in the UK.',
  'Show me income-producing logistics investments in Europe between €50m and €150m, above 6%, excluding leasehold.',
]

export interface Recovery {
  key: UnderstoodKey
  /** "Remove the yield filter to see 9". */
  label: string
  count: number
  /** The filters with that one filter removed, ready for the URL. */
  filters: PropertyFilters
}

export interface Reply extends Answer {
  /** Ways out of zero results, most results first. */
  suggestions?: Recovery[]
  /** Example queries, when the question was not understood. */
  examples?: string[]
}

const RECOVERY_NAMES: Partial<Record<UnderstoodKey, string>> = {
  country: 'country',
  city: 'city',
  assetClass: 'asset class',
  price: 'price',
  yield: 'yield',
  income: 'net income',
  size: 'size',
  'tenure-freehold': 'freehold',
  'tenure-leasehold': 'leasehold',
  incomeProducing: 'income-producing',
}

/** Recounts with each active filter removed in turn, keeping only removals that find something. */
export function recoverySuggestions(regionProperties: Property[], f: PropertyFilters): Recovery[] {
  return buildUnderstoodChips(f)
    .map((chip) => chip.key)
    .filter((key) => RECOVERY_NAMES[key] !== undefined)
    .map((key) => {
      const filters = removeUnderstoodChip(f, key)
      const count = applyFilters(regionProperties, filters).length
      return { key, label: `Remove the ${RECOVERY_NAMES[key]} filter to see ${count}`, count, filters }
    })
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count)
}

export function buildReply(parsed: ParsedQuery, properties: Property[], context: AnswerContext = {}): Reply {
  if (!parsed.ok) return failureReply(parsed)
  if (parsed.intent === 'reset') return { text: 'Starting again: all filters are cleared.' }
  if (parsed.intent !== 'search') return answerQuestion(properties, parsed, context)

  const f = parsed.filters
  const region = parsed.regionSlug ? getRegionProperties(properties, parsed.regionSlug) : properties
  const n = applyFilters(region, f).length
  const place = describePlace(parsed.regionSlug, f)
  const conditions = describeConditions(f, parsed.parts.priceMoney)

  if (n === 0) {
    const suggestions = recoverySuggestions(region, f)
    const way = suggestions[0] ? `; ${suggestions[0].label.charAt(0).toLowerCase()}${suggestions[0].label.slice(1)}` : ''
    return { text: `No ${describeNoun(f, 2)} ${place}${conditions} match${way}.`, suggestions }
  }
  if (f.limit !== undefined) {
    return { text: `Showing the top ${n} ${describeNoun(f, n)} ${place}${conditions} by ${SORT_PHRASES[f.sort]}.` }
  }
  const sorted = f.sort !== DEFAULT_FILTERS.sort ? `, sorted by ${SORT_PHRASES[f.sort]}` : ''
  return { text: `Showing ${n} ${describeNoun(f, n)} ${place}${conditions}${sorted}.` }
}

// Says plainly what was not understood. The understood chips stay on the parsed result, so the user
// can see the parts that were read, and the cards are left as they were.
function failureReply(parsed: ParsedQuery): Reply {
  const words = listNames(parsed.unrecognised.map((w) => `"${w}"`))
  let text = 'Sorry, I could not work out what to search for, so the results are unchanged.'
  if (parsed.unrecognised.length > 0 && parsed.understood.length > 0) {
    text = `Sorry, I did not understand ${words}, so the results are unchanged; the parts I did understand are shown below.`
  } else if (parsed.unrecognised.length > 0) {
    text = `Sorry, I did not understand ${words}, so the results are unchanged.`
  }
  return { text, examples: EXAMPLE_QUERIES.slice(0, 3) }
}
