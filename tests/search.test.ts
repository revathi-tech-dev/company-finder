import { readFileSync } from 'node:fs'
import Papa from 'papaparse'
import { expect, test } from 'vitest'
import type { Company } from '../src/data/loadCompanies'
import { searchCompanies } from '../src/search/searchCompanies'
import { findLookAlikes } from '../src/search/findLookAlikes'

const csv = readFileSync('public/companies.csv', 'utf8')
const companies = Papa.parse<Company>(csv, { header: true, skipEmptyLines: true }).data
const search = (q: string) => searchCompanies(companies, q)

test('loads all companies', () => expect(companies.length).toBe(600))

test('understands Pvt Ltd', () => expect(search('bluepeak foods pvt ltd').length).toBe(3))

test('forgives a spelling mistake', () => expect(search('bluepaek foods').length).toBe(3))

test('finds a company number first', () => {
  const number = 'U73435TN2002PTC129729'
  expect(search(number)[0].company.company_number).toBe(number)
})

test('finds a company by its old name', () => {
  const target = companies.find((c) => c.old_name)!
  const found = search(target.old_name).map((r) => r.company.company_number)
  expect(found).toContain(target.company_number)
})

test('returns nothing for nonsense', () => expect(search('zzzz').length).toBe(0))

test('returns nothing for empty input', () => expect(search('   ').length).toBe(0))
test('ignores an extra space', () => expect(search('blue peak foods').length).toBe(3))

test('does not call a missing word a spelling mistake', () =>
  expect(search('bluepeak foods limited')[0].reason).toBe('All words found in name'))
test('warns about look-alike names', () => {
  const company = companies.find((c) => c.name === 'Chandika Textiles Private Limited')!
  const names = findLookAlikes(company, companies).map((c) => c.name)
  expect(names).toContain('Chandika Textiles India Private Limited')
})