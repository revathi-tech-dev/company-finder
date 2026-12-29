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

type Index = { names: Map<string, Company[]>; oldNames: Map<string, Company[]> }
const cache = new WeakMap<Company[], Index>()

// Built once for each company list, then reused by every card
function indexOf(companies: Company[]) {
  let index = cache.get(companies)
  if (!index) {
    index = { names: new Map(), oldNames: new Map() }
    for (const c of companies) {
      for (const [map, name] of [[index.names, c.name], [index.oldNames, c.old_name]] as const) {
        const key = baseName(name || '')
        if (key) map.set(key, [...(map.get(key) ?? []), c])
      }
    }
    cache.set(companies, index)
  }
  return index
}

const others = (list: Company[] | undefined, c: Company) =>
  (list ?? []).filter((o) => o.company_number !== c.company_number)

export function findLookAlikes(company: Company, companies: Company[]) {
  return others(indexOf(companies).names.get(baseName(company.name)), company)
}

export function findOldNameConflicts(company: Company, companies: Company[]) {
  const { names, oldNames } = indexOf(companies)
  return {
    // other companies now using a name this one used to have
    nowUsedBy: others(names.get(baseName(company.old_name || '')), company),
    // other companies that used to have a name like this one
    formerlyUsedBy: others(oldNames.get(baseName(company.name)), company),
  }
}
