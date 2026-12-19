// Converts a typed amount ("€50m") to USD millions, the unit of the filters and the URL.
// Uses the same fixed rates and rounding as the data generator, so €150m typed here matches
// a €150m record exactly instead of missing it by a rounding error.
import fx from '@/data/fx-rates.json'
import type { Currency } from '@/types/property'

const RATES = fx.usdPerUnit as Record<Currency, number>

export const CURRENCIES = Object.keys(RATES) as Currency[]

export function isCurrency(code: string): code is Currency {
  return code in RATES
}

/** Whole US dollars, rounded like askingPriceUSD in scripts/generate-properties.ts. */
export function toUSD(amount: number, currency: Currency): number {
  return Math.round(amount * RATES[currency])
}

/** USD millions, e.g. AED 500,000,000 gives 136.15. */
export function toUSDMillions(amount: number, currency: Currency): number {
  return toUSD(amount, currency) / 1_000_000
}
