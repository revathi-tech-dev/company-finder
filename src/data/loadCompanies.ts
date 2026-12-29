import Papa from 'papaparse'

export type Company = {
  company_number: string
  name: string
  old_name: string
  state: string
  incorporated: string
  status: string
  paid_up_capital_inr: string
}

const required = ['company_number', 'name', 'state', 'incorporated', 'status', 'paid_up_capital_inr'] as const

export function parseCompanies(text: string): Company[] {
  const { data, meta } = Papa.parse<Company>(text, { header: true, skipEmptyLines: true })
  if (![...required, 'old_name'].every((f) => meta.fields?.includes(f))) {
    throw new Error('This is not the company list')
  }
  if (!data.length || data.some((c) => required.some((f) => !c[f]?.trim()))) {
    throw new Error('The company list has incomplete rows')
  }
  if (new Set(data.map((c) => c.company_number)).size !== data.length) {
    throw new Error('The company list has duplicate company numbers')
  }
  return data
}

export async function loadCompanies(): Promise<Company[]> {
  const response = await fetch(import.meta.env.BASE_URL + 'companies.csv')
  if (!response.ok) throw new Error('Could not load the company list')
  return parseCompanies(await response.text())
}
