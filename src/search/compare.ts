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

export function comparisonSummary(companies: Company[]) {
  const blocks = companies.map((_, i) =>
    compareCompanies(companies).map((r) => `${r.label}: ${r.values[i]}`).join('\n'),
  )
  return `Company comparison\n\n${blocks.join('\n\n')}\n\nConfirm the company number before relying on this.`
}
