import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { parseCompanies } from '../src/data/loadCompanies'
import { comparisonSummary } from '../src/search/compare'
import { searchCompanies } from '../src/search/searchCompanies'

const companies = parseCompanies(readFileSync('public/companies.csv', 'utf8'))
const first = companies[0]
const found = (q: string) => searchCompanies(companies, q).map((r) => r.company.company_number)

test('the typo example finds Chandika Textiles', () =>
  expect(searchCompanies(companies, 'Chandka Textles')[0].company.name).toContain('Chandika Textiles'))

test('finds part of a company number', () =>
  expect(found(first.company_number.slice(-6))).toContain(first.company_number))

test('summary lists both companies as plain text', () => {
  const text = comparisonSummary(companies.slice(0, 2))
  for (const c of companies.slice(0, 2)) expect(text).toContain(c.company_number)
})
