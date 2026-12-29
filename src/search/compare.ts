import type { Company } from '../data/loadCompanies'

const fields: [string, (c: Company) => string][] = [
  ['Name', (c) => c.name],
  ['Old name', (c) => c.old_name || 'None'],
  ['Company number', (c) => c.company_number],
  ['State', (c) => c.state],
  ['Status', (c) => c.status],
  ['Incorporated', (c) => c.incorporated],
  ['Paid-up capital', (c) => `₹${Number(c.paid_up_capital_inr).toLocaleString('en-IN')}`],
]

export function compareCompanies(companies: Company[]) {
  return fields.map(([label, value]) => {
    const values = companies.map(value)
    return { label, values, differs: new Set(values).size > 1 }
  })
}
