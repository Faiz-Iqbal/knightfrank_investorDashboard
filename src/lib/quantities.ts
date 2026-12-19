// Finds the numbers in a question and decides what each one is: a price, a yield, a net income or
// a size, and whether it is a minimum, a maximum or both ends of a range. Works on lowercase text.
import { CURRENCIES, toUSDMillions } from '@/lib/currency'
import type { Currency } from '@/types/property'

export interface Money {
  amount: number
  currency: Currency
}

export interface QuantityResult {
  minPrice?: number
  maxPrice?: number
  minYield?: number
  maxYield?: number
  minNetIncome?: number
  minSize?: number
  maxSize?: number
  /** The money as typed, so a chip can show "AED 500m" beside the USD figure. */
  priceMoney?: { min?: Money; max?: Money }
  incomeMoney?: Money
  /** Character ranges this reader dealt with (placed or reported), so the parser can blank them out. */
  spans: [number, number][]
  /** Numbers we found but could not place, e.g. "2024" or "income under £1m". */
  unplaced: string[]
}

const COUNT_WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

/** Matches "3" or "three". Used for limits such as "the three highest-yielding". */
export const COUNT_PATTERN = String.raw`\d+|${COUNT_WORDS.join('|')}`

export function parseCount(word: string): number | undefined {
  const i = COUNT_WORDS.indexOf(word)
  if (i >= 0) return i + 1
  const n = Number(word)
  return Number.isInteger(n) && n >= 1 && n <= 100 ? n : undefined
}

const SYMBOLS: Record<string, Currency> = {
  'us$': 'USD',
  'a$': 'AUD',
  's$': 'SGD',
  'c$': 'CAD',
  'r$': 'BRL',
  $: 'USD',
  '€': 'EUR',
  '£': 'GBP',
  '¥': 'JPY',
}

// "dirham" is read as the UAE dirham, the one a Knight Frank Gulf investor would mean.
const CURRENCY_WORDS: Record<string, Currency> = {
  euro: 'EUR', euros: 'EUR', pound: 'GBP', pounds: 'GBP', sterling: 'GBP', dollar: 'USD', dollars: 'USD',
  dirham: 'AED', dirhams: 'AED', riyal: 'SAR', riyals: 'SAR', rand: 'ZAR', yen: 'JPY', rupee: 'INR',
  rupees: 'INR', baht: 'THB', peso: 'MXN', pesos: 'MXN', shilling: 'KES', shillings: 'KES',
}

const MULTIPLIERS: Record<string, number> = {
  k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, mm: 1e6, million: 1e6, millions: 1e6,
  b: 1e9, bn: 1e9, billion: 1e9, billions: 1e9,
}

const CODES = CURRENCIES.map((c) => c.toLowerCase()).join('|')
const WORDS = Object.keys(CURRENCY_WORDS).join('|')

// One amount: an optional currency in front, a number, an optional unit, an optional currency after.
const AMOUNT_RE = new RegExp(
  String.raw`(?:(?:(?<sym>us\$|a\$|s\$|c\$|r\$|[€£$¥])|(?<![a-z])(?<code>${CODES}))\s?)?` +
    String.raw`(?<num>\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)` +
    String.raw`(?:\s?(?<unit>%|per\s?cent(?![a-z])|percent(?![a-z])|sq\.?\s?m(?![a-z0-9])|sqm(?![a-z])|square\s+met(?:re|er)s?(?![a-z])|m2(?![0-9])|m²|thousand(?![a-z])|millions?(?![a-z])|billions?(?![a-z])|mn(?![a-z])|mm(?![a-z])|bn(?![a-z])|k(?![a-z])|m(?![a-z0-9])|b(?![a-z])))?` +
    String.raw`(?:\s?(?<word>(?:${WORDS}|${CODES}))(?![a-z]))?`,
  'g',
)

type Kind = 'money' | 'percent' | 'size' | 'bare'

interface Amount {
  start: number
  end: number
  text: string
  num: number
  multiplier: number | null
  currency: Currency | null
  kind: Kind
}

function findAmounts(text: string): Amount[] {
  const found: Amount[] = []
  for (const m of text.matchAll(AMOUNT_RE)) {
    const g = m.groups ?? {}
    const unit = g.unit?.replace(/\s+/g, ' ')
    const currency =
      (g.sym ? SYMBOLS[g.sym] : undefined) ??
      (g.code ? (g.code.toUpperCase() as Currency) : undefined) ??
      (g.word ? (CURRENCY_WORDS[g.word] ?? (g.word.toUpperCase() as Currency)) : undefined) ??
      null
    const multiplier = unit && unit in MULTIPLIERS ? MULTIPLIERS[unit] : null
    let kind: Kind = 'bare'
    if (unit && /^(%|per ?cent|percent)$/.test(unit)) kind = 'percent'
    else if (unit && /^(sq|sqm|square|m2|m²)/.test(unit)) kind = 'size'
    else if (multiplier !== null || currency !== null) kind = 'money'
    const start = m.index ?? 0
    found.push({ start, end: start + m[0].length, text: m[0].trim(), num: Number(g.num.replace(/,/g, '')), multiplier, currency, kind })
  }
  return found
}

const MIN_BEFORE = /(?<![a-z])(?:above|over|more than|greater than|higher than|at least|minimum|min|from|no less than|not less than|exceeding|in excess of|upwards of|starting at)$/
const MAX_BEFORE = /(?<![a-z])(?:below|under|less than|lower than|up to|at most|no more than|not more than|maximum|max|beneath|not exceeding|within|cheaper than)$/
const MIN_AFTER = /^\s*(?:\+|or (?:more|above|over|higher|greater)|and (?:above|over|up|upwards|higher)|plus|minimum|at least)(?![a-z])/
const MAX_AFTER = /^\s*(?:or (?:less|below|under|lower)|and (?:below|under|less|lower)|maximum|at most)(?![a-z])/
const INCOME_WORDS = /(?<![a-z])(?:net income|income|rent|rental|noi|earnings)(?![a-z])/
const YIELD_WORDS = /(?<![a-z])(?:yield|yields|yielding|niy|cap rate)(?![a-z])/

// The words just before a number, without fillers, so "at least a" still ends in "at least".
function windowBefore(text: string, from: number, to: number): string {
  return text
    .slice(Math.max(from, to - 40), to)
    .replace(/[^a-z' ]/g, ' ')
    .replace(/(?:\s+(?:of|a|an|the|yield|yields|yielding|priced|price|income|rent|net|is|are))+\s*$/g, '')
    .trim()
}

type Bound = 'min' | 'max' | 'range' | 'none'
type Field = 'price' | 'yield' | 'income' | 'size'

/** Gives a bare number the unit and currency of its partner in a range: "between 50 and 150m euros". */
function inherit(to: Amount, from: Amount) {
  if (to.kind === 'bare') to.kind = from.kind
  if (to.kind === 'money' && from.kind === 'money') {
    to.multiplier ??= from.multiplier
    to.currency ??= from.currency
  }
}

const toMoney = (a: Amount): Money => ({ amount: a.num * (a.multiplier ?? 1), currency: a.currency ?? 'USD' })

export function readQuantities(text: string): QuantityResult {
  const out: QuantityResult = { spans: [], unplaced: [] }
  const amounts = findAmounts(text)
  let prevEnd = 0

  for (let i = 0; i < amounts.length; i++) {
    const a = amounts[i]
    let b: Amount | undefined
    const before = windowBefore(text, prevEnd, a.start)
    const wide = text.slice(Math.max(prevEnd, a.start - 40), a.start)

    // A range: "X to Y", "X - Y", or "between X and Y".
    const next = amounts[i + 1]
    const joiner = next ? text.slice(a.end, next.start) : ''
    if (next && (/^\s*(?:-|–|to)\s*$/.test(joiner) || (/^\s*and\s*$/.test(joiner) && /between$/.test(before)))) {
      inherit(a, next)
      inherit(next, a)
      if (a.kind === next.kind) b = next
    }
    const last = b ?? a
    const after = text.slice(last.end)

    let bound: Bound = 'none'
    let span: [number, number] = [a.start, last.end]
    // The longer comparator wins, so "no more than" is a maximum even though it ends in "more than".
    const minBefore = before.match(MIN_BEFORE)?.[0].length ?? 0
    const maxBefore = before.match(MAX_BEFORE)?.[0].length ?? 0
    if (b) bound = 'range'
    else if (minBefore > maxBefore) bound = 'min'
    else if (maxBefore > 0) bound = 'max'
    const minAfter = after.match(MIN_AFTER)
    const maxAfter = after.match(MAX_AFTER)
    if (!b && minAfter) {
      bound = 'min'
      span = [a.start, last.end + minAfter[0].length]
    } else if (!b && maxAfter) {
      bound = 'max'
      span = [a.start, last.end + maxAfter[0].length]
    }

    let field: Field | undefined
    if (a.kind === 'percent') field = 'yield'
    else if (a.kind === 'size') field = 'size'
    else if (a.kind === 'money') field = INCOME_WORDS.test(wide) ? 'income' : 'price'
    else if (YIELD_WORDS.test(wide) && a.num <= 100) field = 'yield' // "yielding above 6.5"

    const placed = field !== undefined && place(out, field, bound, a, b)
    if (!placed) out.unplaced.push(text.slice(a.start, last.end).trim())
    out.spans.push(span)
    prevEnd = last.end
    if (b) i++
  }
  return out
}

// Defaults when no comparator is given: a yield or a size is a floor ("7% yield"), a price is a
// budget ("€50m logistics"), an income is a floor. Returns false for combinations we cannot filter.
function place(out: QuantityResult, field: Field, bound: Bound, a: Amount, b?: Amount): boolean {
  const value = (x: Amount) => (field === 'price' || field === 'income' ? toUSDMillions(toMoney(x).amount, toMoney(x).currency) : x.num)
  const lo = b ? (value(a) <= value(b) ? a : b) : a
  const hi = b ? (lo === a ? b : a) : a

  if (field === 'yield') {
    if (bound === 'range') [out.minYield, out.maxYield] = [value(lo), value(hi)]
    else if (bound === 'max') out.maxYield = value(a)
    else out.minYield = value(a)
    return true
  }
  if (field === 'size') {
    if (bound === 'range') [out.minSize, out.maxSize] = [value(lo), value(hi)]
    else if (bound === 'max') out.maxSize = value(a)
    else out.minSize = value(a)
    return true
  }
  if (field === 'income') {
    // The filters only have a minimum net income, so "income under £1m" is reported, not guessed.
    if (bound === 'max' || bound === 'range') return false
    out.minNetIncome = value(a)
    out.incomeMoney = toMoney(a)
    return true
  }
  if (bound === 'range') {
    out.minPrice = value(lo)
    out.maxPrice = value(hi)
    out.priceMoney = { min: toMoney(lo), max: toMoney(hi) }
  } else if (bound === 'min') {
    out.minPrice = value(a)
    out.priceMoney = { ...out.priceMoney, min: toMoney(a) }
  } else {
    out.maxPrice = value(a)
    out.priceMoney = { ...out.priceMoney, max: toMoney(a) }
  }
  return true
}
