import type { Company } from '../data/loadCompanies'

// The name without words that are easy to overlook
function baseName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(private|pvt|limited|ltd|india)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function findLookAlikes(company: Company, companies: Company[]) {
  const base = baseName(company.name)
  return companies.filter(
    (other) => other.company_number !== company.company_number && baseName(other.name) === base,
  )
}
