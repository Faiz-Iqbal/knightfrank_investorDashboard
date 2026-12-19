/**
 * THE ASSISTANT SEAM. parseQuery(text, context) is the only function the assistant UI calls to
 * understand a question. Today it is rule-based: it reads known words and numbers and never invents
 * anything. A real LLM could replace the body of this one function (send the text, get back the same
 * ParsedQuery shape) without touching the UI or filters.ts.
 *
 * The output is the same PropertyFilters object the filter rail produces, so the dashboard filters
 * through the URL exactly as if the user had used the rail. No filtering happens here.
 *
 * How it works: each step below finds the phrases it knows, records what they mean and blanks them out
 * of a working copy of the text. Whatever is left must be a known filler word ("show", "me", "assets"),
 * otherwise the parser says so (ok: false) instead of guessing.
 */
import { DEFAULT_FILTERS, type PropertyFilters, type SortKey } from '@/lib/filters'
import { COUNT_PATTERN, parseCount, readQuantities, type Money } from '@/lib/quantities'
import { buildUnderstoodChips, type UnderstoodChip } from '@/lib/understoodChips'
import { ASSET_CLASS_SYNONYMS, REGION_SYNONYMS, regionSlug, type Vocabulary } from '@/lib/vocabulary'
import type { AssetClass, Region, Tenure } from '@/types/property'

export type Intent = 'search' | 'compare' | 'reset'
/** replace: start from no filters. refine: add to the filters already on screen. */
export type Mode = 'replace' | 'refine'

export interface ParseContext {
  /** The region the dashboard is showing now. */
  regionSlug?: string
  /** The filters on screen now, from the URL. Used when the text refines them. */
  filters?: PropertyFilters
  /** Country, city and property names from the loaded data. See buildVocabulary. */
  vocabulary?: Vocabulary
}

/** What this sentence said on its own, before it was merged with the filters on screen. */
export interface QueryParts extends Partial<PropertyFilters> {
  regionSlug?: string
  priceMoney?: { min?: Money; max?: Money }
  incomeMoney?: Money
}

export interface ParsedQuery {
  /** false when nothing was understood or some words were not: the UI then leaves the cards alone. */
  ok: boolean
  intent: Intent
  mode: Mode
  /** Where the results belong: the region named in the text, else the current one. */
  regionSlug: string | undefined
  /** True when the text names a region other than the current one, so the UI should navigate. */
  regionChanged: boolean
  /** The complete filters to put in the URL (already merged when refining). */
  filters: PropertyFilters
  parts: QueryParts
  /** Chips for what this sentence was understood to mean. */
  understood: UnderstoodChip[]
  /** Words or numbers that were not understood, shown back to the user. */
  unrecognised: string[]
}

// Filler words that carry no filter. Generous on purpose, so ordinary phrasing never fails; any word
// that is not here and not understood makes the parser say so rather than ignore it.
const STOP_WORDS = new Set(
  (
    'show find list give tell me can could would will you please i im id ive want wanted need like looking look ' +
    'search searching for see view display get got do does have has having is are was be there here what whats ' +
    'which who where how all any some good best top great nice available current currently interesting ' +
    'asset assets investment investments opportunity opportunities property properties building buildings ' +
    'deal deals option options real estate commercial stock the a an in of with and or on at to from by into ' +
    'within across around near located based that those this it its us we our my your me them they ' +
    'only just also now then instead too plus but about so ok okay right hi hello thanks thank sort sorted ' +
    'order ordered rank ranked yield yields yielding net initial price priced prices pricing asking cost costing ' +
    'value valued worth size sized sqm sq m square metre metres meter meters rent rental income noi between ' +
    'above over more than greater higher least minimum min below under less lower up most no not maximum max ' +
    'beneath exceeding excess upwards starting cheaper excluding exclude excludes except without non avoid ' +
    'per cent percent annum annual pa year market markets sale buy buying invest investing acquire purchase ' +
    'compare comparison side versus vs freehold leasehold freeholds leaseholds region regions country ' +
    'countries city cities area'
  ).split(' '),
)

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// A phrase as a whole-word pattern: "middle east" also matches "middle  east".
const words = (body: string) => new RegExp(String.raw`(?<![a-z0-9])(?:${body})(?![a-z0-9])`, 'g')
const phrase = (p: string, plural = false) => escape(p).replace(/\s+/g, String.raw`\s+`) + (plural ? '(?:s|es)?' : '')

// Accents and curly apostrophes are normalised first so "São Paulo" and "I’m" match.
// Only A-Z is lowercased, so every position in the working copy lines up with the original text.
function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`]/g, "'")
}

const RESET = /^(?:please )?(?:start again|start over|begin again|reset|reset (?:the |all )?filters|clear|clear all|clear everything|clear (?:the |all )?filters|new search)(?: please)?$/
const RESET_PREFIX = /^\s*(?:start again|start over|reset|clear all|clear)(?![a-z])[\s,.:;-]*(?:with\s+|and\s+)?/
const REFINE_START = /^(?:and |but |ok |okay |so )?(?:only|just|also|now|then|plus|instead|what about|how about|make it|sort|order|rank|exclude|excluding|except|without|no|not|with|under|over|above|below|between|less|more|at least|at most|up to|from|cheaper|in|same)(?![a-z])/
const FRESH_START = /^(?:(?:hi|hello|ok|okay|please|so|right) )*(?:(?:can|could|would|will) you (?:please )?)?(?:show|find|list|search|give|get|display|see|compare|what|which|are there|is there|do you have|i want|i need|i'?d like|i would like|i'?m looking|i am looking|i'?m interested|looking for|interested in)(?![a-z])/

const SORT_PHRASES: readonly { body: string; sort: SortKey }[] = [
  { body: String.raw`highest\s+net\s+income|highest\s+income|most\s+income|biggest\s+(?:net\s+)?income|by\s+(?:net\s+)?income|highest\s+rent|by\s+rent`, sort: 'income-desc' },
  { body: String.raw`highest\s+yielding|highest\s+yields?|best\s+yielding|best\s+yields?|top\s+yielding|highest\s+returning|by\s+(?:highest\s+)?yields?`, sort: 'yield-desc' },
  { body: String.raw`most\s+expensive|priciest|highest\s+priced|highest\s+prices?|price\s+high\s+to\s+low|by\s+highest\s+price`, sort: 'price-desc' },
  { body: String.raw`cheapest|least\s+expensive|lowest\s+priced|lowest\s+prices?|price\s+low\s+to\s+high|by\s+(?:lowest\s+)?price`, sort: 'price-asc' },
  { body: String.raw`largest|biggest|by\s+size`, sort: 'size-desc' },
]

const QUANTITY_FIELDS = [
  'minPrice', 'maxPrice', 'minYield', 'maxYield', 'minNetIncome', 'minSize', 'maxSize', 'priceMoney', 'incomeMoney',
] as const

interface Found<T> {
  index: number
  value: T
  text: string
}

export function parseQuery(text: string, context: ParseContext = {}): ParsedQuery {
  const original = normalise(text)
  let rest = original.replace(/[A-Z]/g, (c) => c.toLowerCase()).replace(/(?<=[a-z])-(?=[a-z])/g, ' ')
  const plain = rest.replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim()

  const blank = (start: number, end: number) => {
    rest = rest.slice(0, start) + ' '.repeat(end - start) + rest.slice(end)
  }
  // Finds every match of a pattern in what is left, blanks them out and returns them.
  const take = (re: RegExp): RegExpMatchArray[] => {
    const matches = [...rest.matchAll(re)]
    for (const m of matches) blank(m.index ?? 0, (m.index ?? 0) + m[0].length)
    return matches
  }

  if (RESET.test(plain)) return resetResult(context)

  const parts: QueryParts = {}
  const unrecognised: string[] = []

  // 1. Mode. A leading "start again with ..." forces a fresh start.
  let mode: Mode | undefined
  const prefix = rest.match(RESET_PREFIX)
  if (prefix && prefix[0].trim() !== '') {
    blank(0, prefix[0].length)
    mode = 'replace'
  }
  if (!mode && REFINE_START.test(plain)) mode = 'refine'
  if (!mode && FRESH_START.test(plain)) mode = 'replace'

  // 2. Intent.
  const intent: Intent = take(words(String.raw`compare|comparison|side\s+by\s+side|versus|vs`)).length > 0 ? 'compare' : 'search'

  // 3. Tenure. "excluding leasehold" means freehold, and the other way round.
  const tenure = new Set<Tenure>()
  for (const m of take(words(String.raw`(?:excluding|exclude|excludes|except|not|no|without|non|avoid)\s+(freehold|leasehold)s?`))) {
    tenure.add(m[1] === 'leasehold' ? 'Freehold' : 'Leasehold')
  }
  for (const m of take(words('(freehold|leasehold)s?'))) tenure.add(m[1] === 'leasehold' ? 'Leasehold' : 'Freehold')
  if (tenure.size > 0) parts.tenure = (['Freehold', 'Leasehold'] as Tenure[]).filter((t) => tenure.has(t))

  // 4. Income-producing.
  if (take(words(String.raw`income\s+producing|income\s+generating|producing\s+income|generating\s+income`)).length > 0) {
    parts.incomeProducing = true
  }

  // 5. Ranking: "top 5", then a sort phrase, then a count just before it ("the three highest-yielding").
  // "top" and "best" on their own are filler, so "the best hotels" simply means hotels.
  for (const m of take(words(String.raw`(?:top|first|best)\s+(${COUNT_PATTERN})`))) parts.limit = parseCount(m[1])
  for (const { body, sort } of SORT_PHRASES) {
    const re = words(body)
    const m = re.exec(rest)
    if (!m || parts.sort) continue
    parts.sort = sort
    const before = rest.slice(0, m.index).match(new RegExp(String.raw`(?<![a-z0-9])(${COUNT_PATTERN})\s+$`))
    if (before && parts.limit === undefined) {
      parts.limit = parseCount(before[1])
      blank(m.index - before[0].length, m.index)
    }
    blank(m.index, m.index + m[0].length)
  }

  // 6. Places: regions, countries and cities. Longest phrase first, so "South Africa" is a country,
  // not "Africa", and "Mexico City" is a city, not "Mexico". A region wins a tie ("Australia").
  const regions: Found<Region>[] = []
  const countries: Found<{ name: string; region: Region }>[] = []
  const cities: Found<{ name: string; country: string; region: Region }>[] = []
  const vocab = context.vocabulary
  const candidates = [
    ...REGION_SYNONYMS.map((r) => ({ key: r.phrase, add: (i: number, t: string) => regions.push({ index: i, value: r.region, text: t }) })),
    ...(vocab?.countries ?? []).map((c) => ({ key: normalise(c.name).toLowerCase(), add: (i: number, t: string) => countries.push({ index: i, value: c, text: t }) })),
    ...(vocab?.cities ?? []).map((c) => ({ key: normalise(c.name).toLowerCase(), add: (i: number, t: string) => cities.push({ index: i, value: c, text: t }) })),
  ].sort((a, b) => b.key.length - a.key.length)
  for (const c of candidates) {
    for (const m of take(words(phrase(c.key)))) c.add(m.index ?? 0, m[0])
  }
  // "US" only counts in capitals: in lowercase it is the word "us".
  for (const m of original.matchAll(/(?<![A-Za-z])US(?![A-Za-z])/g)) {
    const i = m.index ?? 0
    if (rest.slice(i, i + 2).trim() === '') continue
    blank(i, i + 2)
    regions.push({ index: i, value: 'USA', text: 'US' })
  }
  resolvePlace(parts, unrecognised, regions, countries, cities)

  // 7. Asset class. Only one class can be filtered, so a second one is reported, not dropped silently.
  const classes: Found<AssetClass>[] = []
  for (const s of [...ASSET_CLASS_SYNONYMS].sort((a, b) => b.phrase.length - a.phrase.length)) {
    for (const m of take(words(phrase(s.phrase, true)))) classes.push({ index: m.index ?? 0, value: s.value, text: m[0] })
  }
  classes.sort((a, b) => a.index - b.index)
  const specific = classes.filter((c) => c.value !== 'Other')
  const chosen = specific[0] ?? classes[0]
  if (chosen) {
    parts.assetClass = chosen.value
    for (const c of specific) if (c.value !== chosen.value) unrecognised.push(c.text)
  }

  // 8. Numbers: prices, yields, incomes and sizes.
  const q = readQuantities(rest)
  for (const [start, end] of q.spans) blank(start, end)
  unrecognised.push(...q.unplaced)
  for (const key of QUANTITY_FIELDS) {
    if (q[key] !== undefined) Object.assign(parts, { [key]: q[key] })
  }

  // 9. Anything left that is not a filler word was not understood.
  for (const word of rest.split(/[^a-z0-9']+/)) {
    const w = word.replace(/'/g, '')
    if (w && !STOP_WORDS.has(w) && !unrecognised.includes(w)) unrecognised.push(w)
  }

  // 10. Mode for a sentence with no opening word: naming both what and where reads as a new request
  // ("hotels in Dubai"); anything shorter is a refinement of what is on screen ("Scotland").
  const where = parts.regionSlug !== undefined || parts.country !== undefined || parts.city !== undefined
  mode ??= parts.assetClass !== undefined && where ? 'replace' : 'refine'

  const understoodSomething = intent === 'compare' || Object.values(parts).some((v) => v !== undefined)
  const merged = merge(parts, mode, context, intent)
  return {
    ok: understoodSomething && unrecognised.length === 0,
    intent,
    mode,
    ...merged,
    parts,
    understood: buildUnderstoodChips(parts),
    unrecognised,
  }
}

function resetResult(context: ParseContext): ParsedQuery {
  return {
    ok: true,
    intent: 'reset',
    mode: 'replace',
    regionSlug: context.regionSlug,
    regionChanged: false,
    filters: { ...DEFAULT_FILTERS },
    parts: {},
    understood: [],
    unrecognised: [],
  }
}

// A named region wins. A country or city that is not inside it cannot be applied, so it is reported.
function resolvePlace(
  parts: QueryParts,
  unrecognised: string[],
  regions: Found<Region>[],
  countries: Found<{ name: string; region: Region }>[],
  cities: Found<{ name: string; country: string; region: Region }>[],
) {
  const byIndex = <T>(list: Found<T>[]) => [...list].sort((a, b) => a.index - b.index)
  const [region, ...otherRegions] = byIndex(regions).filter((r, i, all) => all.findIndex((x) => x.value === r.value) === i)
  const [country, ...otherCountries] = byIndex(countries)
  const [city, ...otherCities] = byIndex(cities)
  unrecognised.push(...otherRegions.map((r) => r.text), ...otherCountries.map((c) => c.text), ...otherCities.map((c) => c.text))

  const home = region?.value ?? country?.value.region ?? city?.value.region
  if (!home) return
  parts.regionSlug = regionSlug(home)
  if (country) {
    if (country.value.region === home) parts.country = country.value.name
    else unrecognised.push(country.text)
  }
  if (city) {
    const fits = city.value.region === home && (!parts.country || parts.country === city.value.country)
    if (fits) parts.city = city.value.name
    else unrecognised.push(city.text)
  }
}

const FILTER_FIELDS = [
  'country', 'city', 'assetClass', 'minPrice', 'maxPrice', 'minYield', 'maxYield', 'minNetIncome',
  'minSize', 'maxSize', 'tenure', 'incomeProducing', 'sort', 'limit',
] as const

function merge(parts: QueryParts, mode: Mode, context: ParseContext, intent: Intent) {
  const base: PropertyFilters = mode === 'refine' ? { ...DEFAULT_FILTERS, ...context.filters } : { ...DEFAULT_FILTERS }
  const regionChanged = parts.regionSlug !== undefined && parts.regionSlug !== context.regionSlug
  // A country or city from another region, or from another country, no longer applies.
  if (regionChanged || parts.country !== undefined) delete base.city
  if (regionChanged || (parts.city !== undefined && parts.country === undefined)) delete base.country

  const filters: PropertyFilters = { ...base }
  for (const key of FILTER_FIELDS) {
    if (parts[key] !== undefined) Object.assign(filters, { [key]: parts[key] })
  }
  // "Compare" with no number means the top three.
  if (intent === 'compare' && filters.limit === undefined) filters.limit = 3
  return { regionSlug: parts.regionSlug ?? context.regionSlug, regionChanged, filters }
}
