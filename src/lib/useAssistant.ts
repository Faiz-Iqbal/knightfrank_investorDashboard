import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { runTurn } from '@/lib/assistantTurn'
import { regionPath, withFilters } from '@/lib/dashboardUrl'
import { createDelayedTurn } from '@/lib/delayedTurn'
import { DEFAULT_FILTERS, type PropertyFilters } from '@/lib/filters'
import { parseQuery } from '@/lib/queryParser'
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
 *
 * Each question waits through a short thinking pause. The reply is worked out when the pause ends,
 * against the screen as it is then, so a click made during the pause is never undone by a late reply.
 */
export function useAssistant({ slug, filters, properties }: Options) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const vocabulary = useMemo(() => buildVocabulary(properties), [properties])
  const addExchange = useAssistantStore((s) => s.addExchange)
  const dropChip = useAssistantStore((s) => s.removeChip)
  const clearThread = useAssistantStore((s) => s.clear)
  const setPending = useAssistantStore((s) => s.setPending)
  // One timer for the life of the dashboard. Lazy, so it is created once, not on every render.
  const [turn] = useState(() => createDelayedTurn())

  // A timer callback only sees the values from when it was created. This ref always holds the
  // latest render's values, so the reply uses what is on screen when it lands.
  const latest = useRef({ slug, filters, properties, vocabulary, searchParams, setSearchParams, navigate })
  useEffect(() => {
    latest.current = { slug, filters, properties, vocabulary, searchParams, setSearchParams, navigate }
  })

  // Leaving the dashboard cancels a pending reply, so nothing lands on another page or on return.
  useEffect(
    () => () => {
      turn.cancel()
      setPending(null)
    },
    [turn, setPending],
  )

  // Start Again and "start again" typed: cancel any pending reply, empty thread, no filters, same region.
  const startAgain = () => {
    turn.cancel()
    clearThread()
    const now = latest.current
    now.setSearchParams(withFilters(now.searchParams, DEFAULT_FILTERS))
  }

  // Runs when the pause ends. The reply and the URL change in the same step, so cards and reply agree.
  const commit = (question: string) => {
    const now = latest.current
    const { reply, action } = runTurn(question, {
      regionSlug: now.slug,
      filters: now.filters,
      properties: now.properties,
      vocabulary: now.vocabulary,
    })
    if (action.kind === 'reset') {
      startAgain()
      return
    }
    addExchange(question, reply)
    if (action.kind !== 'apply') return
    const params = withFilters(now.searchParams, action.filters)
    if (action.regionSlug === now.slug) now.setSearchParams(params)
    else now.navigate(regionPath(action.regionSlug, params))
  }

  /** Returns false when the question was not taken (empty, still loading, or a reply is pending). */
  const ask = (text: string): boolean => {
    const question = text.trim()
    if (!question || properties.length === 0) return false
    // Checked before the busy guard: a reset has no reply to wait for, and it cancels a pending one.
    if (parseQuery(question).intent === 'reset') {
      startAgain()
      return true
    }
    if (!turn.start(() => commit(question))) return false
    setPending(question)
    return true
  }

  // Used by the chips on the latest reply and by the zero-result recovery buttons alike.
  const removeChip = (messageId: number, key: UnderstoodKey) => {
    setSearchParams(withFilters(searchParams, removeUnderstoodChip(filters, key)))
    dropChip(messageId, key)
  }

  return { ask, removeChip, startAgain }
}
