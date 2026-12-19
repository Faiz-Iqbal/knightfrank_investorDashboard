// The text of each cell in the assistant's compare table. Pure, so the "Not stated" rule is tested:
// a null figure was never given in the brochure, so it must never be shown as zero.
import type { AnswerRow } from '@/lib/assistantAnswers'
import { formatMoney, formatSize, formatYears, formatYield } from '@/lib/format'

export const NOT_STATED = 'Not stated'

export interface CompareCell {
  value: string
  /** A muted second line, such as the income basis. */
  note?: string
}

export type CompareMetric = 'yield' | 'income' | 'price' | 'size' | 'tenure' | 'lease'

export const COMPARE_METRICS: readonly { key: CompareMetric; label: string; note?: string }[] = [
  { key: 'yield', label: 'Yield' },
  { key: 'income', label: 'Net Income' },
  { key: 'price', label: 'Asking Price' },
  { key: 'size', label: 'Size' },
  { key: 'tenure', label: 'Tenure' },
  // WAULT: the weighted average unexpired lease term, explained in plain words.
  { key: 'lease', label: 'Lease', note: 'Average lease length remaining' },
]

function priceCell(r: AnswerRow): CompareCell {
  if (r.priceType === 'on-application') return { value: 'On Application' }
  if (r.askingPrice === null) return { value: NOT_STATED }
  const value = formatMoney(r.askingPrice, r.currency)
  return r.priceType === 'guide' ? { value, note: 'Guide price' } : { value }
}

export function compareCell(r: AnswerRow, metric: CompareMetric): CompareCell {
  switch (metric) {
    case 'yield':
      return { value: r.yieldPct === null ? NOT_STATED : formatYield(r.yieldPct) }
    case 'income':
      if (r.netIncome === null) return { value: NOT_STATED }
      return r.incomeBasis ? { value: formatMoney(r.netIncome, r.currency), note: r.incomeBasis } : { value: formatMoney(r.netIncome, r.currency) }
    case 'price':
      return priceCell(r)
    case 'size':
      return { value: r.sizeSqm === null ? NOT_STATED : formatSize(r.sizeSqm) }
    case 'tenure':
      return { value: r.tenure }
    case 'lease':
      return { value: r.waultYears === null ? NOT_STATED : formatYears(r.waultYears) }
  }
}
