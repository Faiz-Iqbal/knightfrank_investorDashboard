// Answers questions and builds compare tables from the data. Pure: properties in, sentence out, so
// every figure is computed from real records and can be tested. Null means "not stated": it is
// skipped, never counted as zero, and the sentence says how many records a figure covers.
import { DEFAULT_FILTERS, applyFilters, getRegionProperties, type PropertyFilters, type SortKey } from '@/lib/filters'
import { formatMoney, formatSize, formatYears as years, formatYield } from '@/lib/format'
import type { Money } from '@/lib/quantities'
import type { ParsedQuery, Question, QuestionField } from '@/lib/queryParser'
import { regionLabel } from '@/lib/regionLabel'
import { regionName } from '@/lib/vocabulary'
import type { AssetClass, Currency, PriceType, Property, Tenure } from '@/types/property'

export interface AnswerContext {
  /** The region on screen. */
  regionSlug?: string
  /** The filters on screen, used when a question says "these". */
  filters?: PropertyFilters
}

/** Raw values, so the UI formats them and shows "Not stated" for nulls. */
export interface AnswerRow {
  id: string
  name: string
  city: string
  country: string
  yieldPct: number | null
  netIncome: number | null
  incomeBasis: string | null
  askingPrice: number | null
  priceType: PriceType
  currency: Currency
  sizeSqm: number | null
  tenure: Tenure
  /** Weighted average unexpired lease term, the table's lease length. */
  waultYears: number | null
  confidential: boolean
}

export interface Answer {
  text: string
  rows?: AnswerRow[]
  /** Several properties matched a name: the user picks one. */
  candidates?: { id: string; name: string }[]
  /** The one property the answer is about, so the UI can link to it. */
  propertyId?: string
}

// Describing a set of filters in words. Shared with the reply sentences in assistantReply.ts.

const CLASS_NOUNS: Record<AssetClass, [string, string]> = {
  'Industrial, Logistics & Data Centres': ['industrial and logistics asset', 'industrial and logistics assets'],
  Retail: ['retail asset', 'retail assets'],
  Offices: ['office', 'offices'],
  Hotels: ['hotel', 'hotels'],
  'Mixed Use': ['mixed-use asset', 'mixed-use assets'],
  Other: ['other asset', 'other assets'],
}

const num = (n: number) => new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 }).format(n)
const withArticle = (phrase: string) => `${/^[aeiou]/.test(phrase) ? 'an' : 'a'} ${phrase}`
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many)

/** "freehold income-producing offices", or "opportunities" when no class is chosen. */
export function describeNoun(f: PropertyFilters, count: number): string {
  const words: string[] = []
  if (f.tenure?.length === 1) words.push(f.tenure[0].toLowerCase())
  if (f.incomeProducing) words.push('income-producing')
  const nouns = f.assetClass && f.assetClass !== 'all' ? CLASS_NOUNS[f.assetClass] : ['opportunity', 'opportunities']
  words.push(count === 1 ? nouns[0] : nouns[1])
  return words.join(' ')
}

const WITH_THE = new Set(['UK', 'USA', 'Middle East', 'Rest of the World'])

/** "in Dubai", "in Scotland", "in the United Kingdom", or "across all regions". */
export function describePlace(regionSlug: string | undefined, f: PropertyFilters): string {
  if (f.city) return `in ${f.city}`
  if (f.country) return `in ${f.country}`
  const region = regionName(regionSlug)
  if (!region) return 'across all regions'
  const label = regionLabel(region)
  return WITH_THE.has(region) ? `in the ${label}` : `in ${label}`
}

function range(min: number | undefined, max: number | undefined, fmtMin: (n: number) => string, fmtMax: (n: number) => string) {
  if (min !== undefined && max !== undefined) return `${fmtMin(min)} to ${fmtMax(max)}`
  if (min !== undefined) return `${fmtMin(min)} and above`
  return `up to ${fmtMax(max as number)}`
}

/**
 * " priced €50m to €150m, yielding 6% and above". Money is shown as typed when the sentence gave it,
 * otherwise in USD, the unit of the filters. Bounds are inclusive, so the words are too.
 */
export function describeConditions(f: PropertyFilters, money?: { min?: Money; max?: Money }): string {
  const out: string[] = []
  const usd = (n: number) => `USD ${num(n)}m`
  if (f.minPrice !== undefined || f.maxPrice !== undefined) {
    const lo = (n: number) => (money?.min ? formatMoney(money.min.amount, money.min.currency) : usd(n))
    const hi = (n: number) => (money?.max ? formatMoney(money.max.amount, money.max.currency) : usd(n))
    out.push(`priced ${range(f.minPrice, f.maxPrice, lo, hi)}`)
  }
  if (f.minYield !== undefined || f.maxYield !== undefined) {
    const pct = (n: number) => `${num(n)}%`
    out.push(`yielding ${range(f.minYield, f.maxYield, pct, pct)}`)
  }
  if (f.minNetIncome !== undefined) out.push(`with net income of ${usd(f.minNetIncome)} and above`)
  if (f.minSize !== undefined || f.maxSize !== undefined) {
    out.push(`of ${range(f.minSize, f.maxSize, (n) => num(n), (n) => num(n))} sqm`)
  }
  return out.length > 0 ? ` ${out.join(', ')}` : ''
}

export const SORT_PHRASES: Record<SortKey, string> = {
  'yield-desc': 'highest yield',
  'price-asc': 'lowest price',
  'price-desc': 'highest price',
  'income-desc': 'net income',
  'size-desc': 'size',
}

/** True when the filters narrow the set at all (sort and limit do not). */
export function hasFilters(f: PropertyFilters): boolean {
  return Object.entries(f).some(
    ([key, v]) =>
      key !== 'sort' && key !== 'limit' && v !== undefined && !(key === 'assetClass' && v === 'all') && !(Array.isArray(v) && v.length === 0),
  )
}

// The figures a question can ask about. Money ranks on USD so currencies compare fairly.
interface FieldInfo {
  label: string
  value: (p: Property) => number | null
  usd?: (p: Property) => number | null
  format: (n: number, currency: Currency) => string
  superlative: { desc: string; asc: string }
}

const FIELDS: Record<QuestionField, FieldInfo> = {
  yield: { label: 'yield', value: (p) => p.yieldPct, format: (n) => formatYield(n), superlative: { desc: 'highest yield', asc: 'lowest yield' } },
  price: {
    label: 'asking price',
    value: (p) => p.askingPrice,
    usd: (p) => p.askingPriceUSD,
    format: (n, c) => formatMoney(n, c),
    superlative: { desc: 'highest asking price', asc: 'lowest asking price' },
  },
  income: {
    label: 'net income',
    value: (p) => p.netIncome,
    usd: (p) => p.netIncomeUSD,
    format: (n, c) => formatMoney(n, c),
    superlative: { desc: 'highest net income', asc: 'lowest net income' },
  },
  size: { label: 'size', value: (p) => p.sizeSqm, format: (n) => formatSize(n), superlative: { desc: 'largest size', asc: 'smallest size' } },
  wault: {
    label: 'WAULT',
    value: (p) => p.waultYears,
    format: years,
    superlative: { desc: 'longest lease (WAULT)', asc: 'shortest lease (WAULT)' },
  },
  leaseTerm: {
    label: 'leasehold term',
    value: (p) => p.leaseYearsRemaining,
    format: years,
    superlative: { desc: 'longest leasehold term', asc: 'shortest leasehold term' },
  },
}

/** "A", "A and B", "A, B and C". */
export const listNames = (names: string[]) => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`)

export function toRow(p: Property): AnswerRow {
  return {
    id: p.id,
    name: p.name,
    city: p.city,
    country: p.country,
    yieldPct: p.yieldPct,
    netIncome: p.netIncome,
    incomeBasis: p.incomeBasis,
    askingPrice: p.askingPrice,
    priceType: p.priceType,
    currency: p.currency,
    sizeSqm: p.sizeSqm,
    tenure: p.tenure,
    waultYears: p.waultYears,
    confidential: p.confidential,
  }
}

/** Answers a compare or a question. Search sentences are written by buildReply in assistantReply.ts. */
export function answerQuestion(properties: Property[], parsed: ParsedQuery, context: AnswerContext = {}): Answer {
  if (parsed.intent === 'compare') return compareAnswer(properties, parsed)
  const q = parsed.question
  if (!q) return { text: 'That is not a question I can answer from the data.' }
  if (q.kind === 'about') return aboutAnswer(properties, q.name, q.ids)

  // Scope: the whole region (named, else current, else every region) unless the text said "these".
  const view = parsed.scope === 'view'
  const slug = view ? context.regionSlug : parsed.regionSlug
  const region = slug ? getRegionProperties(properties, slug) : properties
  const base = view ? applyFilters(region, context.filters ?? DEFAULT_FILTERS) : region
  const own: PropertyFilters = { ...parsed.filters, limit: undefined }
  const set = applyFilters(base, own)
  const subject = view
    ? `the ${describeNoun(own, 2)} shown${describeConditions(own, parsed.parts.priceMoney)}`
    : `${describeNoun(own, 2)} ${describePlace(slug, own)}${describeConditions(own, parsed.parts.priceMoney)}`

  if (q.kind === 'count') return countAnswer(set.length, base.length, own, slug, view, parsed)
  return figureAnswer(q, set, subject)
}

function countAnswer(n: number, baseCount: number, own: PropertyFilters, slug: string | undefined, view: boolean, parsed: ParsedQuery): Answer {
  const what = view
    ? `${describeNoun(own, n)} shown${describeConditions(own, parsed.parts.priceMoney)}`
    : `${describeNoun(own, n)} ${describePlace(slug, own)}${describeConditions(own, parsed.parts.priceMoney)}`
  // Name the region again only when the count itself is narrower than it ("offices in Scotland").
  const out = view
    ? `, out of ${baseCount} shown`
    : own.country || own.city
      ? `, out of ${baseCount} ${describePlace(slug, DEFAULT_FILTERS)}`
      : `, out of ${baseCount}`
  return { text: `There ${plural(n, 'is', 'are')} ${n} ${what}${hasFilters(own) ? out : ''}.` }
}

function figureAnswer(q: Exclude<Question, { kind: 'count' } | { kind: 'about' }>, set: Property[], subject: string): Answer {
  const info = FIELDS[q.field]
  const stated = set.filter((p) => info.value(p) !== null)
  const n = set.length
  const k = stated.length
  if (n === 0) return { text: `There are no ${subject.replace(/^the /, '')} to look at.` }
  if (k === 0) return { text: `None of the ${n} ${subject.replace(/^the /, '')} has a stated ${info.label}.` }
  const coverage = k < n ? `, across ${k} of ${n} with a stated ${info.label}` : ''

  if (q.kind === 'ranking') {
    const rankValue = (p: Property) => (info.usd ? info.usd(p) : info.value(p)) as number
    const ranked = [...stated].sort((a, b) => {
      const d = q.direction === 'desc' ? rankValue(b) - rankValue(a) : rankValue(a) - rankValue(b)
      return d !== 0 ? d : a.name.localeCompare(b.name, 'en')
    })
    const shown = (p: Property) => info.format(info.value(p) as number, p.currency)
    const superlative = info.superlative[q.direction]
    const note = k < n ? `, among the ${k} of ${n} with a stated ${info.label}` : ''
    if (q.count === 1) {
      const top = ranked[0]
      const ties = ranked.filter((p) => rankValue(p) === rankValue(top))
      if (ties.length > 1) {
        return { text: `${listNames(ties.map((p) => p.name))} share the ${superlative} of ${subject}, at ${shown(top)}${note}.`, rows: ties.map(toRow) }
      }
      return { text: `${top.name} has the ${superlative} of ${subject}, at ${shown(top)}${note}.`, propertyId: top.id }
    }
    const top = ranked.slice(0, q.count)
    const list = listNames(top.map((p) => `${p.name} (${shown(p)})`))
    return { text: `The ${top.length} with the ${superlative} of ${subject} are ${list}${note}.`, rows: top.map(toRow) }
  }

  // Average or total. Money stays in local currency when every record shares one, else USD.
  const currencies = new Set(stated.map((p) => p.currency))
  const local = !info.usd || currencies.size === 1
  const values = stated.map((p) => (local ? info.value(p) : (info.usd as (p: Property) => number | null)(p)) as number)
  const currency: Currency = local ? stated[0].currency : 'USD'
  const sum = values.reduce((a, b) => a + b, 0)
  const figure = info.format(q.kind === 'average' ? sum / k : sum, currency)
  return { text: `The ${q.kind} ${info.label} of ${subject} is ${figure}${coverage}.` }
}

function compareAnswer(properties: Property[], parsed: ParsedQuery): Answer {
  const f = parsed.filters
  const region = parsed.regionSlug ? getRegionProperties(properties, parsed.regionSlug) : properties
  const rows = applyFilters(region, f)
  const conditions = describeConditions(f, parsed.parts.priceMoney)
  const place = describePlace(parsed.regionSlug, f)
  if (rows.length === 0) return { text: `There is nothing to compare: no ${describeNoun(f, 2)} ${place}${conditions} match.` }
  if (rows.length === 1) {
    return {
      text: `Only 1 ${describeNoun(f, 1)} ${place}${conditions} matches, so there is nothing to compare it with.`,
      rows: rows.map(toRow),
    }
  }
  return {
    text: `Comparing the top ${rows.length} ${describeNoun(f, rows.length)} ${place}${conditions} by ${SORT_PHRASES[f.sort]}.`,
    rows: rows.map(toRow),
  }
}

function aboutAnswer(properties: Property[], name: string, ids: string[]): Answer {
  const matches = ids.map((id) => properties.find((p) => p.id === id)).filter((p): p is Property => p !== undefined)
  if (matches.length === 0) return { text: `I could not find a property called "${name}".` }
  if (matches.length > 1) {
    return {
      text: `I found ${matches.length} properties matching "${name}": ${listNames(matches.map((p) => p.name))}. Which one do you mean?`,
      candidates: matches.map((p) => ({ id: p.id, name: p.name })),
    }
  }
  const p = matches[0]
  const what = `${CLASS_NOUNS[p.assetClass][0]} in ${p.city}, ${p.country}`
  // A confidential record shows a limited view until access is requested, as on the detail page.
  if (p.confidential) return { text: `${p.name} is a confidential ${what}. Request access to see its figures.`, propertyId: p.id }
  const yieldText = p.yieldPct !== null ? `yielding ${formatYield(p.yieldPct)}` : 'yield not stated'
  const money = (n: number) => formatMoney(n, p.currency)
  const priceText =
    p.priceType === 'on-application' || p.askingPrice === null
      ? 'price on application'
      : `${p.priceType === 'guide' ? 'guide price' : 'asking'} ${money(p.askingPrice)}`
  const incomeText =
    p.netIncome !== null ? `net income ${money(p.netIncome)}${p.incomeBasis ? ` (${p.incomeBasis.toLowerCase()})` : ''}` : 'net income not stated'
  return { text: `${p.name} is ${withArticle(what)}: ${yieldText}, ${priceText}, ${incomeText}, ${p.tenure.toLowerCase()}.`, propertyId: p.id }
}
