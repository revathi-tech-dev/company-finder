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

export async function loadCompanies(): Promise<Company[]> {
  const response = await fetch(import.meta.env.BASE_URL + 'companies.csv')
  if (!response.ok) throw new Error('Could not load the company list')
  const text = await response.text()
    const result = Papa.parse<Company>(text, { header: true, skipEmptyLines: true })
  if (!result.meta.fields?.includes('company_number')) {
    throw new Error('This is not the company list')
  }
  return result.data
}