/**
 * The step in the entrance stagger for the card at this position. Cards arrive in batches of `cap`
 * (a page of results, then each Show More), so the step counts from 0 within each batch: the 12 cards
 * added by Show More start at once instead of waiting behind the ones already on screen.
 */
export function staggerIndex(index: number, cap: number): number {
  return index % cap
}
