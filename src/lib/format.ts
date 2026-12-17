// Yields are stored as percent numbers, e.g. 6.6. Always one decimal place.
export function formatYield(pct: number): string {
  return `${pct.toFixed(1)}%`
}
