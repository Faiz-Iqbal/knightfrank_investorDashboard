import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { runTurn } from '@/lib/assistantTurn'
import { regionPath, withFilters } from '@/lib/dashboardUrl'
import { DEFAULT_FILTERS, type PropertyFilters } from '@/lib/filters'
import { removeUnderstoodChip, type UnderstoodKey } from '@/lib/understoodChips'
import { buildVocabulary } from '@/lib/vocabulary'
import { useAssistantStore } from '@/store/assistantStore'
import type { Property } from '@/types/property'

interface Options {
  /** The region on screen. */
  slug: string
  /** The filters on screen, from the URL. */
  filters: PropertyFilters
  properties: Property[]
}

/**
 * Connects the pure runTurn to the app. The assistant never filters anything itself: it writes the
 * parsed filters into the URL, and the dashboard's normal pipeline turns the URL into cards.
 */
export function useAssistant({ slug, filters, properties }: Options) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const vocabulary = useMemo(() => buildVocabulary(properties), [properties])
  const addExchange = useAssistantStore((s) => s.addExchange)
  const dropChip = useAssistantStore((s) => s.removeChip)
  const clearThread = useAssistantStore((s) => s.clear)

  // Start Again and "start again" typed: empty thread, no filters, same region (it is in the path).
  const startAgain = () => {
    clearThread()
    setSearchParams(withFilters(searchParams, DEFAULT_FILTERS))
  }

  const ask = (text: string) => {
    const question = text.trim()
    if (!question || properties.length === 0) return
    const { reply, action } = runTurn(question, { regionSlug: slug, filters, properties, vocabulary })
    if (action.kind === 'reset') {
      startAgain()
      return
    }
    addExchange(question, reply)
    if (action.kind !== 'apply') return
    const params = withFilters(searchParams, action.filters)
    if (action.regionSlug === slug) setSearchParams(params)
    else navigate(regionPath(action.regionSlug, params))
  }

  // Used by the chips on the latest reply and by the zero-result recovery buttons alike.
  const removeChip = (messageId: number, key: UnderstoodKey) => {
    setSearchParams(withFilters(searchParams, removeUnderstoodChip(filters, key)))
    dropChip(messageId, key)
  }

  return { ask, removeChip, startAgain }
}
