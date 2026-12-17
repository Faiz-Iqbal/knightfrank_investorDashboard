export type Region =
  | 'Asia'
  | 'Australia'
  | 'Europe'
  | 'UK'
  | 'USA'
  | 'Africa'
  | 'Middle East'
  | 'Rest of the World'

// "All" is a UI filter, not a data value.
export type AssetClass =
  | 'Industrial, Logistics & Data Centres'
  | 'Retail'
  | 'Offices'
  | 'Hotels'
  | 'Mixed Use'
  | 'Other'

export type Currency =
  | 'EUR' | 'GBP' | 'USD' | 'AUD' | 'SGD' | 'JPY' | 'INR' | 'THB'
  | 'AED' | 'SAR' | 'ZAR' | 'KES' | 'MAD' | 'BRL' | 'CAD' | 'MXN'

export type Tenure = 'Freehold' | 'Leasehold'

export interface Advisor {
  name: string
  title: string
  phone: string
  email: string
}

export interface PropertyImage {
  src: string
  alt: string
}

export interface Property {
  id: string
  name: string
  region: Region
  country: string
  city: string
  coordinates: { lat: number; lng: number }
  assetClass: AssetClass
  subType: string
  sizeSqm: number
  /** Annual, in local currency. */
  netIncome: number
  /** Net initial yield in percent, e.g. 6.6. */
  yieldPct: number
  /** Local currency. */
  askingPrice: number
  currency: Currency
  /** Used for filtering and sorting so currencies compare fairly. */
  askingPriceUSD: number
  tenure: Tenure
  /** Only for leasehold. */
  leaseYearsRemaining: number | null
  occupancyPct: number
  waultYears: number | null
  summary: string
  highlights: string[]
  images: PropertyImage[]
  advisor: Advisor
  confidential: boolean
  isSampleData: true
}
