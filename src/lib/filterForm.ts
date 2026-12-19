// Turns what is typed in the filter rail into filter values, or into short error messages.
// Pure, so it can be tested without a browser.
import type { PropertyFilters } from '@/lib/filters'
import type { Tenure } from '@/types/property'

/** Everything in the rail as the user typed it. Boxes are strings; nothing is a number until Apply. */
export interface FilterDraft {
  minPrice: string
  maxPrice: string
  minYield: string
  maxYield: string
  minNetIncome: string
  minSize: string
  maxSize: string
  tenure: Tenure[]
}

export type FilterGroupKey = 'price' | 'yield' | 'income' | 'size'

export type RailValues = Pick<
  PropertyFilters,
  'minPrice' | 'maxPrice' | 'minYield' | 'maxYield' | 'minNetIncome' | 'minSize' | 'maxSize' | 'tenure'
>

export type ParseResult =
  | { ok: true; values: RailValues }
  | { ok: false; errors: Partial<Record<FilterGroupKey, string>> }

export const EMPTY_DRAFT: FilterDraft = {
  minPrice: '',
  maxPrice: '',
  minYield: '',
  maxYield: '',
  minNetIncome: '',
  minSize: '',
  maxSize: '',
  tenure: [],
}

const show = (n: number | undefined) => (n === undefined ? '' : String(n))

export function draftFromFilters(f: PropertyFilters): FilterDraft {
  return {
    minPrice: show(f.minPrice),
    maxPrice: show(f.maxPrice),
    minYield: show(f.minYield),
    maxYield: show(f.maxYield),
    minNetIncome: show(f.minNetIncome),
    minSize: show(f.minSize),
    maxSize: show(f.maxSize),
    tenure: f.tenure ?? [],
  }
}

// undefined = empty box, null = not a valid number. Commas are allowed as thousands separators.
function parseBox(raw: string): number | undefined | null {
  const text = raw.trim().replace(/,/g, '')
  if (text === '') return undefined
  if (!/^(\d+\.?\d*|\.\d+)$/.test(text)) return null
  return Number(text)
}

export function parseFilterDraft(draft: FilterDraft): ParseResult {
  const errors: Partial<Record<FilterGroupKey, string>> = {}
  const values: RailValues = {}

  // Checks one group's boxes; a bad box or min above max sets that group's message.
  const group = (key: FilterGroupKey, fields: { name: keyof RailValues; raw: string }[]) => {
    const parsed = fields.map((f) => parseBox(f.raw))
    if (parsed.some((n) => n === null)) {
      errors[key] = 'Enter a number'
      return
    }
    const [min, max] = parsed as (number | undefined)[]
    if (fields.length === 2 && min !== undefined && max !== undefined && min > max) {
      errors[key] = 'Minimum is above maximum'
      return
    }
    fields.forEach((f, i) => {
      const n = parsed[i] as number | undefined
      if (n !== undefined) (values as Record<string, number>)[f.name] = n
    })
  }

  group('price', [
    { name: 'minPrice', raw: draft.minPrice },
    { name: 'maxPrice', raw: draft.maxPrice },
  ])
  group('yield', [
    { name: 'minYield', raw: draft.minYield },
    { name: 'maxYield', raw: draft.maxYield },
  ])
  group('income', [{ name: 'minNetIncome', raw: draft.minNetIncome }])
  group('size', [
    { name: 'minSize', raw: draft.minSize },
    { name: 'maxSize', raw: draft.maxSize },
  ])

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  if (draft.tenure.length > 0) values.tenure = draft.tenure
  return { ok: true, values }
}
