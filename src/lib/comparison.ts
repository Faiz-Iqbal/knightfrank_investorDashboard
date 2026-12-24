// The Compare page as data: sections, rows and cells, with the text, tags and bars worked out here.
// Pure, so every rule is unit-tested; the page only draws it. A null figure was never stated, so it
// shows "Not stated" and is never ranked.
import { NOT_STATED } from '@/lib/compareTable'
import { formatPricePerSqm, formatYears } from '@/lib/format'
import { keyMetrics, leaseMetrics, type MetricKey } from '@/lib/propertyDetail'
import { regionLabel } from '@/lib/regionLabel'
import type { Advisor, Property } from '@/types/property'

export interface Bar {
  /** Length from 0 to 1: this figure divided by the largest stated figure in the row. */
  share: number
  /** True for the tagged cell only. */
  lead: boolean
}

export interface FigureCell {
  value: string
  /** Muted lines under the value, such as the income basis or the local price. */
  notes: string[]
  /** "Highest", "Lowest", "Longest" or "Largest": a fact, never advice. */
  tag: string | null
  bar: Bar | null
}

interface RowBase {
  key: string
  label: string
  labelNote?: string
}

/** One cell per property, in the same order as the columns. */
export type ComparisonRow =
  | (RowBase & { kind: 'figures'; cells: FigureCell[] })
  | (RowBase & { kind: 'highlights'; cells: string[][] })
  | (RowBase & { kind: 'advisor'; cells: Advisor[] })

export interface ComparisonSection {
  title: string
  rows: ComparisonRow[]
}

interface Text {
  value: string
  notes: string[]
}

interface Ranking {
  tag: 'Highest' | 'Lowest' | 'Longest' | 'Largest'
  /** The number behind each cell, null when there is nothing to rank. */
  figure: (p: Property) => number | null
  bar?: boolean
}

const plain = (value: string): Text => ({ value, notes: [] })

// The property page's own wording, so the two pages can never disagree.
function metricText(p: Property, key: MetricKey): Text {
  const cell = [...keyMetrics(p), ...leaseMetrics(p)].find((m) => m.key === key)
  return cell ? { value: cell.value, notes: cell.notes } : plain(NOT_STATED)
}

const statedPrice = (p: Property) => (p.priceType === 'on-application' ? null : p.askingPriceUSD)

function pricePerSqm(p: Property): number | null {
  const price = statedPrice(p)
  return price === null || p.sizeSqm === null ? null : price / p.sizeSqm
}

function pricePerSqmText(p: Property): Text {
  const value = pricePerSqm(p)
  return plain(value === null ? NOT_STATED : formatPricePerSqm(value))
}

/** Whole numbers only: 45 is not found in "145 years", nor 104 in "104,200 pa". */
function mentions(note: string, n: number): boolean {
  return (note.match(/\d[\d,]*(\.\d+)?/g) ?? []).some((found) => Number(found.replaceAll(',', '')) === n)
}

function tenureText(p: Property): Text {
  const { value, notes } = metricText(p, 'tenure')
  const years = p.leaseYearsRemaining
  // A brochure note often gives the term already, so it is not said twice.
  if (years === null || notes.some((note) => mentions(note, years))) return { value, notes }
  return { value, notes: [`${formatYears(years)} remaining`, ...notes] }
}

function figureRow(
  properties: Property[],
  row: RowBase,
  text: (p: Property) => Text,
  ranking?: Ranking,
): ComparisonRow {
  const texts = properties.map(text)
  const figures = properties.map((p) => ranking?.figure(p) ?? null)
  const stated = figures.filter((n) => n !== null)
  // One figure on its own cannot be the highest of anything.
  if (!ranking || stated.length < 2) {
    return { ...row, kind: 'figures', cells: texts.map((t) => ({ ...t, tag: null, bar: null })) }
  }

  const largest = Math.max(...stated)
  const lead = figures.indexOf(ranking.tag === 'Lowest' ? Math.min(...stated) : largest)
  // Ties are judged on the shown text: 8.12 and 8.14 both read "8.1%", so tagging one would look wrong.
  const tied = texts.some((t, i) => i !== lead && t.value === texts[lead].value)

  const cells = texts.map((t, i) => {
    const isLead = i === lead && !tied
    const figure = figures[i]
    return {
      ...t,
      tag: isLead ? ranking.tag : null,
      bar: ranking.bar && figure !== null ? { share: figure / largest, lead: isLead } : null,
    }
  })
  return { ...row, kind: 'figures', cells }
}

/** Passing rent is before costs, so ranking it against a net income would mislead. */
function sameIncomeBasis(properties: Property[]): boolean {
  const bases = properties.filter((p) => p.netIncomeUSD !== null).map((p) => p.incomeBasis)
  return new Set(bases).size <= 1
}

/** Everything a cell says, as one string. The tag is left out: it follows from the figures. */
function cellTexts(row: ComparisonRow): string[] {
  switch (row.kind) {
    case 'highlights':
      return row.cells.map((highlights) => highlights.join('\n'))
    case 'advisor':
      return row.cells.map((advisor) => `${advisor.name}\n${advisor.phone}`)
    case 'figures':
      return row.cells.map((cell) => [cell.value, ...cell.notes].join('\n'))
  }
}

export interface Differences {
  sections: ComparisonSection[]
  /** How many rows were left out because every property says the same. */
  hidden: number
}

/** Only the rows where the properties differ. A section with nothing left goes, heading and all. */
export function differencesOnly(sections: ComparisonSection[]): Differences {
  const differs = (row: ComparisonRow) => new Set(cellTexts(row)).size > 1
  const count = (list: ComparisonSection[]) => list.reduce((n, s) => n + s.rows.length, 0)
  const kept = sections
    .map((s) => ({ ...s, rows: s.rows.filter(differs) }))
    .filter((s) => s.rows.length > 0)
  return { sections: kept, hidden: count(sections) - count(kept) }
}

export function buildComparison(properties: Property[]): ComparisonSection[] {
  const row = (base: RowBase, text: (p: Property) => Text, ranking?: Ranking) =>
    figureRow(properties, base, text, ranking)
  const metric = (key: MetricKey) => (p: Property) => metricText(p, key)

  return [
    {
      title: 'Returns',
      rows: [
        row({ key: 'yield', label: 'Yield' }, metric('yield'), { tag: 'Highest', figure: (p) => p.yieldPct, bar: true }),
        row(
          { key: 'income', label: 'Net Income', labelNote: 'Per year' },
          metric('income'),
          sameIncomeBasis(properties) ? { tag: 'Highest', figure: (p) => p.netIncomeUSD, bar: true } : undefined,
        ),
        row({ key: 'price', label: 'Asking Price' }, metric('price'), { tag: 'Lowest', figure: statedPrice, bar: true }),
        row({ key: 'price-per-sqm', label: 'Price Per sqm' }, pricePerSqmText, { tag: 'Lowest', figure: pricePerSqm }),
      ],
    },
    {
      title: 'Income Security',
      rows: [
        row(
          { key: 'wault', label: 'Average Lease Length Remaining' },
          // The property page's note under this figure is this row's label.
          (p) => plain(metricText(p, 'wault').value),
          { tag: 'Longest', figure: (p) => p.waultYears, bar: true },
        ),
        row({ key: 'occupancy', label: 'Occupancy' }, metric('occupancy'), { tag: 'Highest', figure: (p) => p.occupancyPct }),
        row({ key: 'tenure', label: 'Tenure' }, tenureText),
      ],
    },
    {
      title: 'The Property',
      rows: [
        row({ key: 'size', label: 'Size' }, metric('size'), { tag: 'Largest', figure: (p) => p.sizeSqm, bar: true }),
        row({ key: 'type', label: 'Type' }, (p) => plain(p.subType)),
        row({ key: 'region', label: 'Region' }, (p) => plain(regionLabel(p.region))),
        { key: 'highlights', label: 'Highlights', kind: 'highlights', cells: properties.map((p) => p.highlights) },
        { key: 'advisor', label: 'Advisor', kind: 'advisor', cells: properties.map((p) => p.advisor) },
      ],
    },
  ]
}
