// Yields are stored as percent numbers, e.g. 6.6. Always one decimal place.
export function formatYield(pct: number): string {
  return `${pct.toFixed(1)}%`
}

// Currencies whose symbol is one character in en-US (US$ and A$ style symbols are two or more, so
// those currencies show their code instead and can never be confused with each other).
const UNITS = [
  { divisor: 1_000_000_000, suffix: 'bn' },
  { divisor: 1_000_000, suffix: 'm' },
  { divisor: 1_000, suffix: 'k' },
] as const

function currencyPrefix(currency: string): string {
  const symbol = new Intl.NumberFormat('en-US', { style: 'currency', currency })
    .formatToParts(0)
    .find((part) => part.type === 'currency')?.value
  return symbol && symbol.length === 1 ? symbol : `${currency} `
}

/** Compact money: 114000000 EUR is "€114m", 2825000 GBP is "£2.83m", 500000000 AED is "AED 500m". */
export function formatMoney(value: number, currency: string): string {
  return compact(value, currencyPrefix(currency))
}

/** For the converted figures: "USD 13.6m". A code, not "$", which investors read as several dollars. */
export function formatUSD(value: number): string {
  return compact(value, 'USD ')
}

// The one place the rounding lives, so local and USD figures can never round differently.
function compact(value: number, prefix: string): string {
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(value)
  // Round on integers (two decimals) so 2.825 becomes 2.83, not 2.82 as floating point would give.
  // Thousands are whole numbers ("£633k"); millions and billions keep up to two decimals.
  const scaled = (divisor: number, suffix: string) =>
    suffix === 'k' ? Math.round(abs / divisor) : Math.round(abs / (divisor / 100)) / 100
  const trim = (n: number) => String(n)

  for (let i = 0; i < UNITS.length; i++) {
    const { divisor, suffix } = UNITS[i]
    if (abs < divisor) continue
    const n = scaled(divisor, suffix)
    // 999,500 rounds up to 1000k: show it as the next unit instead.
    if (n >= 1000 && i > 0) {
      const next = UNITS[i - 1]
      return `${sign}${prefix}${trim(scaled(next.divisor, next.suffix))}${next.suffix}`
    }
    return `${sign}${prefix}${trim(n)}${suffix}`
  }
  return `${sign}${prefix}${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(abs)}`
}

/** "2.5 years", "10 years": at most one decimal place. */
export function formatYears(n: number): string {
  return `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 }).format(n)} years`
}

/** "24 December 2026": the month in words, so it reads the same in every country. */
export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

/** "USD 1,735": a price per sqm is small, so it is a whole number, never compacted to "USD 2k". */
export function formatPricePerSqm(usd: number): string {
  return `USD ${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(usd)}`
}

/** "58,000 sqm": lowercase unit, a space, thousands separator. */
export function formatSize(sqm: number): string {
  return `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 }).format(sqm)} sqm`
}
