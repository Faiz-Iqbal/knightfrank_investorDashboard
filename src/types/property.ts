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

/** 'on-application' means the brochure gives no price. */
export type PriceType = 'asking' | 'guide' | 'on-application'

/** Where a real listing was published. */
export interface PropertySource {
  document: string
  page: number
  section: string
}

// null always means "not stated", never zero. Real listings often leave figures out.
export interface Property {
  id: string
  name: string
  region: Region
  country: string
  /** Part of the country, e.g. "South East". */
  area: string | null
  city: string
  coordinates: { lat: number; lng: number }
  assetClass: AssetClass
  subType: string
  sizeSqm: number | null
  /** Size detail that is not a floor area, e.g. "193 beds". */
  sizeNote: string | null
  /** Annual, in local currency. Check incomeBasis: real listings may quote rent before costs. */
  netIncome: number | null
  /** netIncome in USD at the fixed rates, so income compares fairly across currencies. */
  netIncomeUSD: number | null
  /** What the income figure is, e.g. "Passing rent". */
  incomeBasis: string | null
  /** Net initial yield in percent, e.g. 6.6. */
  yieldPct: number | null
  /** Local currency. */
  askingPrice: number | null
  currency: Currency
  /** Used for filtering and sorting so currencies compare fairly. */
  askingPriceUSD: number | null
  priceType: PriceType
  tenure: Tenure
  tenureNote: string | null
  /** Only for leasehold, and null when the term is not stated. */
  leaseYearsRemaining: number | null
  occupancyPct: number | null
  waultYears: number | null
  tenants: string | null
  vacant: boolean
  summary: string
  highlights: string[]
  images: PropertyImage[]
  /** Always fictional, even on real listings. */
  advisor: Advisor
  confidential: boolean
  /** false for real brochure listings. */
  isSampleData: boolean
  source: PropertySource | null
  /** Data-quality remarks for us. Kept in the source file only, so always empty in shipped data. */
  sourceNotes: string[]
}
