// The one place a region name becomes display text. The data value, the URL slug and the parser
// vocabulary stay "UK"; only what a person reads says "United Kingdom".
const LABELS: Record<string, string> = { UK: 'United Kingdom' }

export function regionLabel(region: string): string {
  return LABELS[region] ?? region
}
