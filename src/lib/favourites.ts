// The rules for the saved list, kept pure so they are unit-tested without the store or a browser.
// The list holds property ids, newest first.
import type { Property } from '@/types/property'

/** Puts the id first. Saving an id that is already saved changes nothing (it keeps its place). */
export function addId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids : [id, ...ids]
}

export function removeId(ids: string[], id: string): string[] {
  return ids.filter((saved) => saved !== id)
}

export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? removeId(ids, id) : addId(ids, id)
}

/**
 * Whatever came out of localStorage, as a clean list: anyone can edit storage by hand, so anything
 * that is not a list of strings is dropped, and so are repeats (the first, newest, one is kept).
 */
export function sanitiseIds(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const strings = value.filter((id): id is string => typeof id === 'string' && id !== '')
  return [...new Set(strings)]
}

/**
 * The saved properties in saved order, from every region. An id that is no longer in the data is
 * skipped quietly: the list is the browser's memory, the data is the truth.
 */
export function savedProperties(ids: string[], properties: Property[]): Property[] {
  const byId = new Map(properties.map((p) => [p.id, p]))
  return ids.flatMap((id) => {
    const p = byId.get(id)
    return p ? [p] : []
  })
}
