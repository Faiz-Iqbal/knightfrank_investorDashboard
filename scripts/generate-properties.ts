// Builds src/data/properties.json. Run with: npm run data:generate
// UK records are real brochure listings, loaded unedited from scripts/data/uk-properties.json.
// Every other region is FICTIONAL: its price is calculated here from income and yield so the
// numbers always agree with each other. Advisors are fictional on every record.
import { readFileSync, writeFileSync } from 'node:fs'
import type { Advisor, AssetClass, Currency, Property, PropertyImage, Region, Tenure } from '../src/types/property.ts'

const fx = JSON.parse(readFileSync(new URL('../src/data/fx-rates.json', import.meta.url), 'utf8')) as {
  usdPerUnit: Record<Currency, number>
}

// The source file is complete except for the advisor and netIncomeUSD, which are added below.
type UkSourceRecord = Omit<Property, 'advisor' | 'netIncomeUSD'> & { advisor: null }

const ukSource = JSON.parse(
  readFileSync(new URL('./data/uk-properties.json', import.meta.url), 'utf8'),
) as UkSourceRecord[]

const IND: AssetClass = 'Industrial, Logistics & Data Centres'

const adv = (name: string, phone: string): Advisor => ({
  name,
  title: 'Partner, Capital Markets',
  phone,
  email: `${name.toLowerCase().replace(/[^a-z ]/g, '').replace(/\s+/g, '.')}@example.com`,
})

const ADVISORS: Record<Region, Advisor[]> = {
  Asia: [adv('Mei Lin Tan', '+65 6555 0141'), adv('Hiroshi Aoki', '+81 3 5555 0142')],
  Australia: [adv('Olivia Hart', '+61 2 5550 0187'), adv('Daniel Pryce', '+61 3 5550 0143')],
  Europe: [adv('Katarzyna Nowak', '+48 22 555 0176'), adv('Lukas Brandt', '+49 40 5550 0194')],
  UK: [adv('Eleanor Whitfield', '+44 20 7946 0101'), adv('James Carrow', '+44 161 496 0102')],
  USA: [adv('Marcus Ellery', '+1 212 555 0136'), adv('Priya Raman', '+1 312 555 0128')],
  Africa: [adv('Thabo Mokoena', '+27 11 555 0119'), adv('Amina Diallo', '+212 522 555 011')],
  'Middle East': [adv('Omar Al Farsi', '+971 4 555 0123'), adv('Layla Haddad', '+971 2 555 0147')],
  'Rest of the World': [adv('Rafael Duarte', '+55 11 5550 0152'), adv('Sophie Tremblay', '+1 416 555 0168')],
}

const CODES: Record<Region, string> = {
  Asia: 'as', Australia: 'au', Europe: 'eu', UK: 'uk', USA: 'us',
  Africa: 'af', 'Middle East': 'me', 'Rest of the World': 'rw',
}

interface Row {
  name: string
  region: Region
  country: string
  city: string
  lat: number
  lng: number
  assetClass: AssetClass
  subType: string
  sizeSqm: number
  netIncome: number // annual, local currency
  yieldPct: number
  currency: Currency
  tenure?: Tenure
  lease?: number // years remaining, leasehold only
  occ: number
  wault: number | null
  summary: string
  highlights: [string, string]
  confidential?: boolean
}

const rows: Row[] = [
  // Asia (4)
  { name: 'Jurong Logistics Hub', region: 'Asia', country: 'Singapore', city: 'Singapore', lat: 1.3329, lng: 103.7436, assetClass: IND, subType: 'Logistics', sizeSqm: 46000, netIncome: 12_000_000, yieldPct: 5.4, currency: 'SGD', tenure: 'Leasehold', lease: 30, occ: 98, wault: 6.2, summary: 'Modern multi-tenant logistics hub close to the western port gateway.', highlights: ['Ramp-up access to every level', 'Tenants include regional 3PL operators'] },
  { name: 'Shibuya Terrace Offices', region: 'Asia', country: 'Japan', city: 'Tokyo', lat: 35.6595, lng: 139.7005, assetClass: 'Offices', subType: 'Grade A Office', sizeSqm: 14500, netIncome: 1_500_000_000, yieldPct: 4.2, currency: 'JPY', occ: 96, wault: 4.8, summary: 'Prime office building in a leading technology and creative district.', highlights: ['Five minutes from the main station', 'Seismic upgrade completed in 2022'] },
  { name: 'Navi Mumbai Data Campus', region: 'Asia', country: 'India', city: 'Mumbai', lat: 19.033, lng: 73.0297, assetClass: IND, subType: 'Data Centre', sizeSqm: 21000, netIncome: 1_000_000_000, yieldPct: 7.9, currency: 'INR', occ: 100, wault: 9.5, summary: 'Operational data centre campus let to two hyperscale tenants.', highlights: ['Dual power substations', 'Land available for phase two'] },
  { name: 'Sukhumvit Boutique Hotel', region: 'Asia', country: 'Thailand', city: 'Bangkok', lat: 13.7367, lng: 100.5601, assetClass: 'Hotels', subType: 'Boutique Hotel', sizeSqm: 9200, netIncome: 310_000_000, yieldPct: 6.5, currency: 'THB', occ: 81, wault: null, summary: 'Upper-upscale hotel with 210 rooms, operated under a long management agreement.', highlights: ['Walking distance to the metro', 'Rooftop bar and conference floor'] },

  // Australia (3)
  { name: 'Harbourside Offices', region: 'Australia', country: 'Australia', city: 'Sydney', lat: -33.8688, lng: 151.2093, assetClass: 'Offices', subType: 'Premium Office', sizeSqm: 18200, netIncome: 21_500_000, yieldPct: 4.8, currency: 'AUD', occ: 94, wault: 5.1, summary: 'Premium waterfront office tower with a strong government and finance tenant base.', highlights: ['Harbour views from level 6 upwards', '6 Star Green Star rating'] },
  { name: 'Tullamarine Logistics Estate', region: 'Australia', country: 'Australia', city: 'Melbourne', lat: -37.7, lng: 144.8667, assetClass: IND, subType: 'Logistics', sizeSqm: 72000, netIncome: 16_400_000, yieldPct: 7.2, currency: 'AUD', occ: 100, wault: 7.4, summary: 'Four-building estate next to the airport and the Calder Freeway.', highlights: ['Annual rent reviews at 3.5%', 'Rooftop solar on all buildings'] },
  { name: 'Fortitude Valley Retail Centre', region: 'Australia', country: 'Australia', city: 'Brisbane', lat: -27.4575, lng: 153.0355, assetClass: 'Retail', subType: 'Neighbourhood Centre', sizeSqm: 19800, netIncome: 9_200_000, yieldPct: 5.9, currency: 'AUD', occ: 97, wault: 4.3, summary: 'Supermarket-anchored centre in an established inner-city neighbourhood.', highlights: ['Major supermarket tenant to 2032', 'Growing residential catchment'] },

  // Europe (8)
  { name: 'Vistula Data Centre', region: 'Europe', country: 'Poland', city: 'Warsaw', lat: 52.2297, lng: 21.0122, assetClass: IND, subType: 'Data Centre', sizeSqm: 11000, netIncome: 8_200_000, yieldPct: 7.2, currency: 'EUR', occ: 100, wault: 8.6, summary: 'Purpose-built colocation facility let to a pan-European cloud provider.', highlights: ['Two independent power feeds', 'Expansion capacity of 6 MW'] },
  { name: 'Rhine Gateway Logistics Park', region: 'Europe', country: 'Netherlands', city: 'Venlo', lat: 51.3704, lng: 6.1724, assetClass: IND, subType: 'Logistics', sizeSqm: 58000, netIncome: 6_150_000, yieldPct: 6.6, currency: 'EUR', occ: 100, wault: 6.8, summary: 'Cross-border distribution park on the Dutch and German border.', highlights: ['Rail connection on site', 'Let to four international retailers'] },
  { name: 'Scheldt Port Distribution Centre', region: 'Europe', country: 'Belgium', city: 'Antwerp', lat: 51.2194, lng: 4.4025, assetClass: IND, subType: 'Logistics', sizeSqm: 49000, netIncome: 7_500_000, yieldPct: 8.1, currency: 'EUR', tenure: 'Leasehold', lease: 45, occ: 100, wault: 5.4, summary: 'Port-side distribution centre held on a long concession from the port authority.', highlights: ['Direct quay access', 'Index-linked rents'] },
  { name: 'Rhône Retail Park', region: 'Europe', country: 'France', city: 'Lyon', lat: 45.764, lng: 4.8357, assetClass: 'Retail', subType: 'Retail Park', sizeSqm: 24000, netIncome: 5_200_000, yieldPct: 6.2, currency: 'EUR', occ: 95, wault: 4.9, summary: 'Open-air retail park with food, homeware and leisure tenants.', highlights: ['Free parking for 1,100 cars', 'Low rents relative to the catchment'] },
  { name: 'Prado Boutique Hotel', region: 'Europe', country: 'Spain', city: 'Madrid', lat: 40.4138, lng: -3.6921, assetClass: 'Hotels', subType: 'Boutique Hotel', sizeSqm: 9800, netIncome: 6_400_000, yieldPct: 6.0, currency: 'EUR', occ: 84, wault: null, summary: 'Five-star hotel with 140 rooms in a restored nineteenth-century building.', highlights: ['Opposite the Prado Museum', 'Refurbished in 2023'] },
  { name: 'Navigli Offices', region: 'Europe', country: 'Italy', city: 'Milan', lat: 45.4524, lng: 9.1781, assetClass: 'Offices', subType: 'Grade A Office', sizeSqm: 15200, netIncome: 10_100_000, yieldPct: 5.6, currency: 'EUR', occ: 97, wault: 6.1, summary: 'Newly redeveloped office campus beside the canal district.', highlights: ['LEED Platinum certified', 'Fashion and design tenants'], confidential: true },
  { name: 'Alster Quarter', region: 'Europe', country: 'Germany', city: 'Hamburg', lat: 53.5511, lng: 9.9937, assetClass: 'Mixed Use', subType: 'Office and Retail', sizeSqm: 41000, netIncome: 9_800_000, yieldPct: 5.4, currency: 'EUR', tenure: 'Leasehold', lease: 112, occ: 93, wault: 5.7, summary: 'City-centre block combining offices, shops and residential on a long ground lease.', highlights: ['Pedestrian frontage on two streets', 'Ground lease runs to 2138'] },
  { name: 'Nordhavn Student Residences', region: 'Europe', country: 'Denmark', city: 'Copenhagen', lat: 55.7122, lng: 12.5993, assetClass: 'Other', subType: 'Student Housing', sizeSqm: 27500, netIncome: 6_100_000, yieldPct: 4.9, currency: 'EUR', occ: 99, wault: null, summary: 'Purpose-built student housing with 820 beds close to two universities.', highlights: ['Waiting list every autumn', 'Operated by a specialist manager'] },

  // USA (5)
  { name: 'Trinity Logistics Center', region: 'USA', country: 'United States', city: 'Dallas', lat: 32.7767, lng: -96.797, assetClass: IND, subType: 'Logistics', sizeSqm: 83000, netIncome: 14_500_000, yieldPct: 6.2, currency: 'USD', occ: 100, wault: 6.5, summary: 'Cross-dock distribution centre near the main interstate junction.', highlights: ['36-foot clear height', 'Investment-grade tenants'] },
  { name: 'Peachtree Offices', region: 'USA', country: 'United States', city: 'Atlanta', lat: 33.7756, lng: -84.3963, assetClass: 'Offices', subType: 'Office', sizeSqm: 31000, netIncome: 12_900_000, yieldPct: 8.6, currency: 'USD', occ: 82, wault: 3.8, summary: 'Midtown office tower with scope to lease up vacant floors.', highlights: ['Priced below replacement cost', 'Recent lobby and amenity upgrade'] },
  { name: 'Brickell Waterfront Hotel', region: 'USA', country: 'United States', city: 'Miami', lat: 25.7617, lng: -80.1918, assetClass: 'Hotels', subType: 'Full-Service Hotel', sizeSqm: 24000, netIncome: 11_200_000, yieldPct: 7.0, currency: 'USD', occ: 78, wault: null, summary: 'Full-service hotel with 330 rooms on Biscayne Bay.', highlights: ['Strong year-round leisure demand', 'Flagged by a global brand'] },
  { name: 'Fulton Market Exchange', region: 'USA', country: 'United States', city: 'Chicago', lat: 41.8869, lng: -87.6487, assetClass: 'Mixed Use', subType: 'Office and Retail', sizeSqm: 38000, netIncome: 15_000_000, yieldPct: 5.0, currency: 'USD', tenure: 'Leasehold', lease: 87, occ: 96, wault: 6.9, summary: 'Converted market building with offices, restaurants and a food hall.', highlights: ['Technology and media tenants', 'Ground lease with fixed escalations'] },
  { name: 'Camelback Retail Plaza', region: 'USA', country: 'United States', city: 'Phoenix', lat: 33.5092, lng: -112.0, assetClass: 'Retail', subType: 'Shopping Centre', sizeSqm: 22000, netIncome: 7_400_000, yieldPct: 5.8, currency: 'USD', occ: 96, wault: 5.5, summary: 'Grocery-anchored plaza in a high-income suburb.', highlights: ['Population growth above 2% a year', 'Long leases to national tenants'] },

  // Africa (3)
  { name: 'Sandton Gateway Offices', region: 'Africa', country: 'South Africa', city: 'Johannesburg', lat: -26.1076, lng: 28.0567, assetClass: 'Offices', subType: 'Premium Office', sizeSqm: 24000, netIncome: 168_000_000, yieldPct: 9.5, currency: 'ZAR', occ: 91, wault: 4.2, summary: 'Premium office building in the main business node, with backup power and water.', highlights: ['Rand-denominated rents with escalations', 'Next to the Gautrain station'] },
  { name: 'Westlands Retail Centre', region: 'Africa', country: 'Kenya', city: 'Nairobi', lat: -1.2676, lng: 36.8108, assetClass: 'Retail', subType: 'Shopping Centre', sizeSqm: 17500, netIncome: 640_000_000, yieldPct: 8.1, currency: 'KES', occ: 95, wault: 5.0, summary: 'Established shopping centre in one of the city\'s main commercial districts.', highlights: ['Rents partly linked to US dollars', 'Strong footfall from nearby offices'] },
  { name: 'Casablanca Logistics Park', region: 'Africa', country: 'Morocco', city: 'Casablanca', lat: 33.5731, lng: -7.5898, assetClass: IND, subType: 'Logistics', sizeSqm: 52000, netIncome: 78_000_000, yieldPct: 6.8, currency: 'MAD', occ: 100, wault: 7.0, summary: 'Modern distribution park serving the port and the industrial zone.', highlights: ['Ten minutes from Casablanca port', 'Let to global manufacturers'] },

  // Middle East (4)
  { name: 'Palm Crescent Beach Hotel', region: 'Middle East', country: 'United Arab Emirates', city: 'Dubai', lat: 25.1124, lng: 55.139, assetClass: 'Hotels', subType: 'Resort Hotel', sizeSqm: 31000, netIncome: 28_500_000, yieldPct: 6.4, currency: 'AED', occ: 82, wault: null, summary: 'Beachfront resort with 260 keys, run by an international operator.', highlights: ['Private beach and marina access', 'Freehold title for foreign investors'] },
  { name: 'Downtown Grand Hotel', region: 'Middle East', country: 'United Arab Emirates', city: 'Dubai', lat: 25.1972, lng: 55.2744, assetClass: 'Hotels', subType: 'Luxury Hotel', sizeSqm: 52000, netIncome: 41_600_000, yieldPct: 5.9, currency: 'AED', occ: 79, wault: null, summary: 'Luxury tower hotel of 480 rooms beside the city\'s main landmarks.', highlights: ['Averaged 80% occupancy for three years', 'Fifteen-year management contract'] },
  { name: 'Riyadh Logistics Hub', region: 'Middle East', country: 'Saudi Arabia', city: 'Riyadh', lat: 24.7136, lng: 46.6753, assetClass: IND, subType: 'Logistics', sizeSqm: 95000, netIncome: 52_000_000, yieldPct: 8.2, currency: 'SAR', occ: 100, wault: 9.0, summary: 'Large logistics complex in a special economic zone close to the dry port.', highlights: ['Long leases to retail and e-commerce', 'Customs-bonded space available'] },
  { name: 'Corniche Offices', region: 'Middle East', country: 'United Arab Emirates', city: 'Abu Dhabi', lat: 24.4539, lng: 54.3773, assetClass: 'Offices', subType: 'Grade A Office', sizeSqm: 18500, netIncome: 33_000_000, yieldPct: 7.1, currency: 'AED', occ: 93, wault: 3.7, summary: 'Waterfront office building with government-related tenants.', highlights: ['Sea views on the upper floors', 'Direct access to the new business district'] },

  // Rest of the World (3)
  { name: 'Cajamar Logistics Centre', region: 'Rest of the World', country: 'Brazil', city: 'São Paulo', lat: -23.3549, lng: -46.8791, assetClass: IND, subType: 'Logistics', sizeSqm: 78000, netIncome: 70_000_000, yieldPct: 9.1, currency: 'BRL', occ: 100, wault: 5.6, summary: 'Class-A distribution centre on the main highway north of the city.', highlights: ['Rents indexed to inflation', 'Large e-commerce tenants'] },
  { name: 'King West Offices', region: 'Rest of the World', country: 'Canada', city: 'Toronto', lat: 43.6444, lng: -79.4003, assetClass: 'Offices', subType: 'Grade A Office', sizeSqm: 16800, netIncome: 21_000_000, yieldPct: 5.5, currency: 'CAD', occ: 95, wault: 5.9, summary: 'Recently built office tower in a popular downtown neighbourhood.', highlights: ['LEED Gold certified', 'Technology and media tenants'] },
  { name: 'Polanco Business Hotel', region: 'Rest of the World', country: 'Mexico', city: 'Mexico City', lat: 19.4326, lng: -99.1962, assetClass: 'Hotels', subType: 'Business Hotel', sizeSqm: 14500, netIncome: 190_000_000, yieldPct: 7.3, currency: 'MXN', occ: 80, wault: null, summary: 'Business and leisure hotel with 280 rooms near the main embassy district.', highlights: ['Strong weekday corporate demand', 'Rooms renovated in 2024'] },

  // Added so every region has every asset class. Append only: ids count up per region in this order,
  // so a row inserted higher up would renumber existing records and break saved favourites.

  // Asia
  { name: 'Yodo Riverside Shopping Centre', region: 'Asia', country: 'Japan', city: 'Osaka', lat: 34.6937, lng: 135.5023, assetClass: 'Retail', subType: 'Shopping Centre', sizeSqm: 22000, netIncome: 820_000_000, yieldPct: 4.1, currency: 'JPY', occ: 97, wault: 5.2, summary: 'A multi-level shopping centre in central Osaka let to fashion, food and services tenants.', highlights: ['Direct access to a major rail interchange', 'Long-standing tenant base with staggered expiries'] },
  { name: 'Garden City Commons', region: 'Asia', country: 'India', city: 'Bengaluru', lat: 12.9716, lng: 77.5946, assetClass: 'Mixed Use', subType: 'Office and Retail', tenure: 'Leasehold', lease: 62, sizeSqm: 38000, netIncome: 560_000_000, yieldPct: 8.0, currency: 'INR', occ: 91, wault: 6.1, summary: 'A leasehold office and retail complex in an established technology corridor of Bengaluru.', highlights: ['Office floors let to technology occupiers', 'Ground-floor retail serving the surrounding workforce'] },
  { name: 'Doi Valley Senior Living', region: 'Asia', country: 'Thailand', city: 'Chiang Mai', lat: 18.7883, lng: 98.9853, assetClass: 'Other', subType: 'Senior Living', sizeSqm: 9500, netIncome: 64_000_000, yieldPct: 7.5, currency: 'THB', occ: 88, wault: null, summary: 'A purpose-built senior living community on the edge of Chiang Mai with on-site care facilities.', highlights: ['Operated under a long-term management agreement', 'Landscaped grounds with communal amenities'] },
  // Australia
  { name: 'Swan Reach Business Hotel', region: 'Australia', country: 'Australia', city: 'Perth', lat: -31.9505, lng: 115.8605, assetClass: 'Hotels', subType: 'Business Hotel', sizeSqm: 14200, netIncome: 11_900_000, yieldPct: 6.8, currency: 'AUD', occ: 78, wault: null, summary: 'A 280-room business hotel in the Perth central business district with conference facilities.', highlights: ['Corporate and conference demand from the resources sector', 'Recently refurbished guest rooms'] },
  { name: 'Parkland Square Mixed Use Centre', region: 'Australia', country: 'Australia', city: 'Adelaide', lat: -34.9285, lng: 138.6007, assetClass: 'Mixed Use', subType: 'Office and Retail', sizeSqm: 24000, netIncome: 14_700_000, yieldPct: 6.3, currency: 'AUD', occ: 94, wault: 5.6, summary: 'A city-centre block combining office floors with a ground-level retail arcade.', highlights: ['Diversified tenant mix across office and retail', 'Adjacent to public parkland and tram services'] },
  { name: 'Lakeshore Student Residences', region: 'Australia', country: 'Australia', city: 'Canberra', lat: -35.2809, lng: 149.1300, assetClass: 'Other', subType: 'Student Housing', tenure: 'Leasehold', lease: 78, sizeSqm: 11800, netIncome: 9_100_000, yieldPct: 5.6, currency: 'AUD', occ: 96, wault: null, summary: 'A leasehold purpose-built student residence close to a major university campus.', highlights: ['Walking distance to the main campus', 'Studio and cluster-flat accommodation'] },
  // Africa
  { name: 'Oakhurst Bay Hotel', region: 'Africa', country: 'South Africa', city: 'Cape Town', lat: -33.9249, lng: 18.4241, assetClass: 'Hotels', subType: 'Resort Hotel', sizeSqm: 16500, netIncome: 58_000_000, yieldPct: 8.6, currency: 'ZAR', occ: 72, wault: null, summary: 'A 220-room coastal hotel on the Cape Town seaboard serving leisure and conference guests.', highlights: ['Strong international leisure demand in the summer season', 'Sea-facing rooms and conference space'] },
  { name: 'Coral Bay Mixed-Use Centre', region: 'Africa', country: 'Kenya', city: 'Mombasa', lat: -4.0435, lng: 39.6682, assetClass: 'Mixed Use', subType: 'Retail and Residential', sizeSqm: 17000, netIncome: 300_000_000, yieldPct: 9.5, currency: 'KES', occ: 89, wault: 4.3, summary: 'A coastal mixed-use scheme combining a neighbourhood shopping centre with residential apartments.', highlights: ['Supermarket anchor with local and regional tenants', 'Apartments let on short-term leases'] },
  { name: 'Orchard Court Serviced Apartments', region: 'Africa', country: 'Morocco', city: 'Marrakech', lat: 31.6295, lng: -7.9811, assetClass: 'Other', subType: 'Serviced Apartments', tenure: 'Leasehold', lease: 45, sizeSqm: 7800, netIncome: 15_000_000, yieldPct: 7.9, currency: 'MAD', occ: 74, wault: null, summary: 'A leasehold serviced apartment complex around a central courtyard, serving tourists and extended-stay guests.', highlights: ['Operated by an independent management company', 'Pool and communal gardens'] },
  // Middle East
  { name: 'Creek Walk Shopping Centre', region: 'Middle East', country: 'United Arab Emirates', city: 'Sharjah', lat: 25.3463, lng: 55.4209, assetClass: 'Retail', subType: 'Shopping Centre', sizeSqm: 26000, netIncome: 23_500_000, yieldPct: 7.6, currency: 'AED', occ: 93, wault: 3.8, summary: 'A family-oriented shopping centre in Sharjah anchored by a hypermarket and a multiplex cinema.', highlights: ['Hypermarket and entertainment anchors', 'Catchment of dense residential districts'] },
  { name: 'Seafront Court Mixed Use', region: 'Middle East', country: 'Saudi Arabia', city: 'Jeddah', lat: 21.4858, lng: 39.1925, assetClass: 'Mixed Use', subType: 'Office and Retail', sizeSqm: 31000, netIncome: 20_000_000, yieldPct: 7.2, currency: 'SAR', occ: 90, wault: 4.6, confidential: true, summary: 'A seafront office and retail development in Jeddah with a podium of shops and upper-floor offices.', highlights: ['Office floors let to professional services firms', 'Podium retail with covered parking'] },
  { name: 'Gulf Bay Medical Centre', region: 'Middle East', country: 'Saudi Arabia', city: 'Dammam', lat: 26.4207, lng: 50.0888, assetClass: 'Other', subType: 'Medical Centre', sizeSqm: 12500, netIncome: 11_000_000, yieldPct: 8.1, currency: 'SAR', occ: 98, wault: 8.9, summary: 'A multi-storey outpatient medical centre in Dammam let to a healthcare operator on a long lease.', highlights: ['Single healthcare operator on a long lease', 'Purpose-built clinical floors with imaging suites'] },
  { name: 'Dubai Creek Residential', region: 'Middle East', country: 'United Arab Emirates', city: 'Dubai', lat: 25.265, lng: 55.322, assetClass: 'Mixed Use', subType: 'Residential and Commercial', sizeSqm: 24000, netIncome: 15_500_000, yieldPct: 6.6, currency: 'AED', occ: 92, wault: 1.5, summary: 'Eighteen-storey mixed-use building in Deira with apartments, shops and offices, completed in 2004.', highlights: ['Mainly large apartments on annual leases', 'Close to the Al Rigga and Baniyas Road corridor'] },
  // Rest of the World
  { name: 'Fraser Point Shopping Centre', region: 'Rest of the World', country: 'Canada', city: 'Vancouver', lat: 49.2827, lng: -123.1207, assetClass: 'Retail', subType: 'Neighbourhood Shopping Centre', sizeSqm: 18500, netIncome: 8_300_000, yieldPct: 5.6, currency: 'CAD', occ: 95, wault: 5.9, summary: 'A grocery-anchored neighbourhood shopping centre in the Vancouver metropolitan area.', highlights: ['Grocery anchor with a long remaining lease term', 'Established residential catchment'] },
  { name: 'Bayside Plaza Mixed Use', region: 'Rest of the World', country: 'Brazil', city: 'Rio de Janeiro', lat: -22.9068, lng: -43.1729, assetClass: 'Mixed Use', subType: 'Office and Retail', sizeSqm: 28000, netIncome: 36_000_000, yieldPct: 8.8, currency: 'BRL', occ: 90, wault: 4.7, summary: 'An office and retail complex in a central Rio de Janeiro district, close to metro services.', highlights: ['Mix of corporate office and street-level retail tenants', 'Short walk from a metro station'] },
  { name: 'Sierra Verde Self Storage', region: 'Rest of the World', country: 'Mexico', city: 'Monterrey', lat: 25.6866, lng: -100.3161, assetClass: 'Other', subType: 'Self Storage', sizeSqm: 14000, netIncome: 25_000_000, yieldPct: 8.3, currency: 'MXN', occ: 82, wault: null, summary: 'A modern self-storage facility on a main arterial road in the Monterrey metropolitan area.', highlights: ['Climate-controlled and standard units', 'Ample scope to increase occupancy'] },
  // USA
  { name: 'Foothill Meadow Senior Living', region: 'USA', country: 'United States', city: 'Denver', lat: 39.7392, lng: -104.9903, assetClass: 'Other', subType: 'Senior Living', sizeSqm: 11000, netIncome: 4_400_000, yieldPct: 6.6, currency: 'USD', occ: 90, wault: null, summary: 'A senior living community on the western side of Denver offering independent and assisted living.', highlights: ['Independent and assisted living units', 'Operated by a regional care provider'] },
]

// Photos for the fictional records, chosen by asset class and by the wording in the name; records may
// share a stock photo, but not within one region. Keyed by name so a swap is a one-line edit. The alt
// text names the photo type only.
const stock = (file: string, alt: string): PropertyImage => ({ src: `/images/properties/${file}.jpg`, alt })
const STOCK_PHOTOS: Record<string, PropertyImage> = {
  'Jurong Logistics Hub': stock('stock-logistics-01', 'Logistics warehouse exterior'),
  'Rhine Gateway Logistics Park': stock('stock-logistics-02', 'Logistics warehouse exterior'),
  'Tullamarine Logistics Estate': stock('stock-logistics-03', 'Logistics warehouse exterior'),
  'Riyadh Logistics Hub': stock('stock-logistics-04', 'Logistics warehouse exterior'),
  'Scheldt Port Distribution Centre': stock('stock-distribution-01', 'Distribution centre exterior'),
  'Trinity Logistics Center': stock('stock-distribution-02', 'Distribution centre exterior'),
  'Cajamar Logistics Centre': stock('stock-distribution-03', 'Distribution centre exterior'),
  'Casablanca Logistics Park': stock('stock-industrial-01', 'Industrial building exterior'),
  'Navi Mumbai Data Campus': stock('stock-data-centre-01', 'Data centre facility'),
  'Vistula Data Centre': stock('stock-server-01', 'Data centre facility'),
  'Harbourside Offices': stock('stock-office-tower-01', 'Office tower exterior'),
  'Peachtree Offices': stock('stock-office-tower-02', 'Office tower exterior'),
  'King West Offices': stock('stock-office-tower-03', 'Office tower exterior'),
  'Shibuya Terrace Offices': stock('stock-office-building-01', 'Office building exterior'),
  'Navigli Offices': stock('stock-office-building-02', 'Office building exterior'),
  'Sandton Gateway Offices': stock('stock-office-building-03', 'Office building exterior'),
  'Corniche Offices': stock('stock-commercial-tower-01', 'Commercial building exterior'),
  'Sukhumvit Boutique Hotel': stock('stock-hotel-01', 'Hotel building exterior'),
  'Prado Boutique Hotel': stock('stock-hotel-02', 'Hotel building exterior'),
  'Brickell Waterfront Hotel': stock('stock-hotel-03', 'Hotel building exterior'),
  'Downtown Grand Hotel': stock('stock-hotel-04', 'Hotel building exterior'),
  'Polanco Business Hotel': stock('stock-hotel-05', 'Hotel building exterior'),
  'Palm Crescent Beach Hotel': stock('stock-hotel-palm', 'Beachfront resort hotel'),
  'Rhône Retail Park': stock('stock-retail-megastore-01', 'Retail building exterior'),
  'Fortitude Valley Retail Centre': stock('stock-retail-megastore-02', 'Retail building exterior'),
  'Camelback Retail Plaza': stock('stock-retail-complex-01', 'Shopping centre exterior'),
  'Westlands Retail Centre': stock('stock-retail-mall-01', 'Shopping centre exterior'),
  'Alster Quarter': stock('stock-mixed-use-01', 'Mixed-use building exterior'),
  'Fulton Market Exchange': stock('stock-mixed-use-02', 'Mixed-use building exterior'),
  'Nordhavn Student Residences': stock('stock-residential-01', 'Residential building exterior'),
  'Yodo Riverside Shopping Centre': stock('stock-retail-complex-01', 'Shopping centre exterior'),
  'Creek Walk Shopping Centre': stock('stock-retail-mall-01', 'Shopping centre exterior'),
  'Fraser Point Shopping Centre': stock('stock-retail-megastore-02', 'Retail building exterior'),
  'Swan Reach Business Hotel': stock('stock-hotel-05', 'Hotel building exterior'),
  'Oakhurst Bay Hotel': stock('stock-hotel-03', 'Hotel building exterior'),
  'Garden City Commons': stock('stock-mixed-use-01', 'Mixed-use building exterior'),
  'Parkland Square Mixed Use Centre': stock('stock-mixed-use-02', 'Mixed-use building exterior'),
  'Coral Bay Mixed-Use Centre': stock('stock-mixed-use-01', 'Mixed-use building exterior'),
  'Seafront Court Mixed Use': stock('stock-mixed-use-02', 'Mixed-use building exterior'),
  'Bayside Plaza Mixed Use': stock('stock-mixed-use-01', 'Mixed-use building exterior'),
  'Doi Valley Senior Living': stock('stock-residential-01', 'Residential building exterior'),
  'Foothill Meadow Senior Living': stock('stock-residential-01', 'Residential building exterior'),
  'Lakeshore Student Residences': stock('stock-residential-01', 'Residential building exterior'),
  'Orchard Court Serviced Apartments': stock('stock-residential-01', 'Residential building exterior'),
  'Gulf Bay Medical Centre': stock('stock-office-building-01', 'Office building exterior'),
  'Sierra Verde Self Storage': stock('stock-industrial-01', 'Industrial building exterior'),
  'Dubai Creek Residential': stock('dubai-creek-residential', 'Mixed-use building exterior'),
}

const counters: Record<string, number> = {}

const toUSD = (price: number, currency: Currency) => Math.round(price * fx.usdPerUnit[currency])

const fictional: Property[] = rows.map((r) => {
  const n = (counters[r.region] = (counters[r.region] ?? 0) + 1)
  const tenure: Tenure = r.tenure ?? 'Freehold'
  const askingPrice = Number((r.netIncome / (r.yieldPct / 100)).toPrecision(3))
  const advisors = ADVISORS[r.region]
  const photo = STOCK_PHOTOS[r.name]
  if (!photo) throw new Error(`No stock photo assigned to ${r.name}`)
  return {
    id: `${CODES[r.region]}-${String(n).padStart(3, '0')}`,
    name: r.name,
    region: r.region,
    country: r.country,
    area: null,
    city: r.city,
    coordinates: { lat: r.lat, lng: r.lng },
    assetClass: r.assetClass,
    subType: r.subType,
    sizeSqm: r.sizeSqm,
    sizeNote: null,
    netIncome: r.netIncome,
    netIncomeUSD: toUSD(r.netIncome, r.currency),
    incomeBasis: null,
    yieldPct: r.yieldPct,
    askingPrice,
    currency: r.currency,
    askingPriceUSD: toUSD(askingPrice, r.currency),
    priceType: 'asking',
    tenure,
    tenureNote: null,
    leaseYearsRemaining: tenure === 'Leasehold' ? (r.lease ?? null) : null,
    occupancyPct: r.occ,
    waultYears: r.wault,
    tenants: null,
    vacant: false,
    summary: r.summary,
    highlights: r.highlights,
    images: [photo],
    advisor: advisors[n % advisors.length],
    confidential: r.confidential ?? false,
    isSampleData: true,
    source: null,
    sourceNotes: [],
  }
})

const uk: Property[] = ukSource.map((r, i) => ({
  ...r,
  askingPriceUSD: r.askingPrice === null ? null : toUSD(r.askingPrice, r.currency),
  netIncomeUSD: r.netIncome === null ? null : toUSD(r.netIncome, r.currency),
  advisor: ADVISORS.UK[i % ADVISORS.UK.length],
  sourceNotes: [], // internal remarks stay in the source file, because visitors can read shipped data
}))

const properties = [...fictional, ...uk]

writeFileSync(new URL('../src/data/properties.json', import.meta.url), JSON.stringify(properties, null, 2) + '\n')
console.log(`Wrote ${properties.length} properties (${fictional.length} fictional, ${uk.length} real UK)`)
