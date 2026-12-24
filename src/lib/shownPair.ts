// Which two compared properties a phone shows, as ids: [first column, second column].
// Pure, so every case is unit-tested; the page only keeps the answer.

const COLUMNS = [0, 1]

/**
 * The pair to show for this compare list. A property that is still in the list keeps its column, and
 * a gap is filled by the first one not on screen. Shorter than two when the list is.
 * Returns the same array when nothing changed, so the page can tell.
 */
export function shownPair(ids: string[], pair: string[]): string[] {
  const kept = COLUMNS.map((column) => (ids.includes(pair[column]) ? pair[column] : null))
  const spare = ids.filter((id) => !kept.includes(id))
  const next = kept.map((id) => id ?? spare.shift()).filter((id) => id !== undefined)
  const same = next.length === pair.length && next.every((id, column) => id === pair[column])
  return same ? pair : next
}

/** Puts a property in one column. If it is already in the other column, the two swap. */
export function pickShown(pair: string[], column: number, id: string): string[] {
  return pair.map((shown, i) => {
    if (i === column) return id
    return shown === id ? pair[column] : shown
  })
}
