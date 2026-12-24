// The rules for the compare list, kept pure so they are unit-tested without the store or a browser.
// The list holds property ids, oldest first, so a new property never moves the columns already there.
import { removeId, sanitiseIds } from '@/lib/favourites'

/** The most properties that can be compared at once. */
export const COMPARE_LIMIT = 3

export function isCompareFull(ids: string[]): boolean {
  return ids.length >= COMPARE_LIMIT
}

/** Puts the id last. A repeat, or any id when the list is full, changes nothing: no older one is pushed out. */
export function addToCompare(ids: string[], id: string): string[] {
  return ids.includes(id) || isCompareFull(ids) ? ids : [...ids, id]
}

/** Removing always works, so a full list can be changed. */
export function toggleCompare(ids: string[], id: string): string[] {
  return ids.includes(id) ? removeId(ids, id) : addToCompare(ids, id)
}

/** Whatever came out of localStorage, as a clean list within the limit. Cleaned first, so junk does not use up a place. */
export function sanitiseCompareIds(value: unknown): string[] {
  return sanitiseIds(value).slice(0, COMPARE_LIMIT)
}
