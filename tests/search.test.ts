import { readFileSync } from 'node:fs'
import Papa from 'papaparse'
import { expect, test } from 'vitest'
import type { Company } from '../src/data/loadCompanies'
import { searchCompanies } from '../src/search/searchCompanies'
import { findLookAlikes, findOldNameConflicts } from '../src/search/findLookAlikes'
import { compareCompanies } from '../src/search/compare'
import { parseCompanies } from '../src/data/loadCompanies'
import { filterResults, readSearch, writeSearch } from '../src/search/filters'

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


const header = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr'
const row = 'N1,A Limited,,Kerala,2000-01-01,Active,100'

test('rejects a wrong or damaged company list', () => {
  expect(() => parseCompanies('<!doctype html>')).toThrow()
  expect(() => parseCompanies(`${header}\nN1,,,Kerala,2000-01-01,Active,100`)).toThrow('incomplete')
  expect(() => parseCompanies(`${header}\n${row}\n${row}`)).toThrow('duplicate')
  expect(parseCompanies(csv).length).toBe(600)
})

test('never guesses a company number', () => expect(search('U73435TN2002PTC129720').length).toBe(0))

test('ignores punctuation', () => expect(search('  Bluepeak,   Foods. ').length).toBe(3))

test('copes with very long input', () => expect(search('x'.repeat(100)).length).toBe(0))

test('filters by state and status', () => {
  const found = filterResults(search('bluepeak'), 'Rajasthan', 'Active')
  expect(found.length).toBeGreaterThan(0)
  expect(found.every((r) => r.company.state === 'Rajasthan' && r.company.status === 'Active')).toBe(true)
})

test('keeps a search in the link', () => {
  const s = { query: 'blue & peak', state: 'Tamil Nadu', status: 'Strike Off' }
  expect(readSearch(writeSearch(s))).toEqual(s)
  expect(readSearch('?q=' + 'a'.repeat(200)).query.length).toBe(100)
})


const byName = (name: string) => companies.find((c) => c.name === name)!

test('warns when an old name is now used by another company', () => {
  const c = byName('Manthan Logistics Private Limited')
  const { nowUsedBy } = findOldNameConflicts(c, companies)
  expect(nowUsedBy.length).toBeGreaterThan(0)
  expect(nowUsedBy.every((o) => o.name.startsWith('Harbourly Electricals'))).toBe(true)
})

test('does not invent a conflict', () => {
  const list = parseCompanies(`${header}\n${row}\nN2,B Limited,,Goa,2001-01-01,Active,5`)
  expect(findLookAlikes(list[0], list)).toEqual([])
  expect(findOldNameConflicts(list[0], list)).toEqual({ nowUsedBy: [], formerlyUsedBy: [] })
})

test('counts which compared fields differ', () => {
  const list = parseCompanies(`${header}\n${row}\nN2,A Limited,,Goa,2000-01-01,Active,100`)
  const differing = compareCompanies(list).filter((r) => r.differs).map((r) => r.label)
  expect(differing).toEqual(['Company number', 'State'])
})

test('finds a company by its old name', () => {
  const company = companies.find((c) => c.old_name)!
  expect(search(company.old_name).map((r) => r.company.company_number)).toContain(company.company_number)
})

test('returns nothing for blank, symbol-only or very long input', () => {
  for (const text of ['   ', '!!!', 'x'.repeat(1000)]) expect(search(text)).toHaveLength(0)
})
