# Company Finder: all code

Not included: public/companies.csv (data), package-lock.json, images and unused starter files.

## package.json

~~~~
{
  "name": "company-finder",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "test": "vitest run",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "papaparse": "^5.7.2",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/node": "^26.6.12",
    "@types/papaparse": "^5.5.3",
    "@types/react": "^19.3.4",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.3.1",
    "eslint": "^10.17.0",
    "eslint-plugin-react-hooks": "^7.1.1",
    "eslint-plugin-react-refresh": "^0.5.8",
    "globals": "^17.15.0",
    "typescript": "~6.0.3",
    "typescript-eslint": "^8.76.0",
    "vite": "^8.4.5",
    "vitest": "^5.1.2"
  }
}

~~~~

## index.html

~~~~
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Company Finder</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>

~~~~

## vite.config.ts

~~~~
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
})

~~~~

## eslint.config.js

~~~~
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
])

~~~~

## tsconfig.app.json

~~~~
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023", "DOM"],
    "module": "esnext",
    "types": ["vite/client"],
    "allowArbitraryExtensions": true,
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}

~~~~

## tsconfig.json

~~~~
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}

~~~~

## tsconfig.node.json

~~~~
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "es2023",
    "lib": ["ES2023"],
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["vite.config.ts"]
}

~~~~

## .gitignore

~~~~
# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor directories and files
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

~~~~

## src/main.tsx

~~~~
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

~~~~

## src/App.tsx

~~~~
import { useEffect, useState } from 'react'
import { loadCompanies, type Company } from './data/loadCompanies'
import { searchCompanies } from './search/searchCompanies'
import ResultCard from './components/ResultCard'
import CompareTable from './components/CompareTable'
import { filterResults, readSearch, writeSearch } from './search/filters'

const fromLink = readSearch(window.location.search)

const examples = ['Chandika Textiles', 'bluepaek foods', 'U15732RJ1988PTC160280']

// Brings the comparison into view when the second company is picked
const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest' })

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [message, setMessage] = useState('Loading companies...')
  const [query, setQuery] = useState(fromLink.query)
  const [state, setState] = useState(fromLink.state)
  const [status, setStatus] = useState(fromLink.status)
  const [limit, setLimit] = useState(20)
  const [copied, setCopied] = useState('')
  const [picked, setPicked] = useState<string[]>([])

  useEffect(() => {
    loadCompanies()
      .then((data) => {
        setCompanies(data)
        // Ignore a state or status in a shared link that does not exist
        setState((s) => (data.some((c) => c.state === s) ? s : ''))
        setStatus((s) => (data.some((c) => c.status === s) ? s : ''))
        setMessage(`${data.length} companies loaded`)
      })
      .catch(() => setMessage('Could not load companies. Please refresh.'))
  }, [])

  // Keep the page link in step with the search, so it can be shared
  useEffect(() => {
    const link = writeSearch({ query, state, status })
    window.history.replaceState(null, '', link || window.location.pathname)
  }, [query, state, status])

  const states = [...new Set(companies.map((c) => c.state))].sort()
  const statuses = [...new Set(companies.map((c) => c.status))].sort()

  const all = searchCompanies(companies, query)
  const results = filterResults(all, state, status)
  const chosen = companies.filter((c) => picked.includes(c.company_number))
  const searched = query.trim() !== '' && companies.length > 0

  // A new search or filter starts again from the first 20 results
  function startAgain() {
    setLimit(20)
    setCopied('')
  }

  function search(text: string) {
    startAgain()
    setQuery(text)
  }

  function clearFilters() {
    startAgain()
    setState('')
    setStatus('')
  }

  function pick(number: string) {
    setPicked((p) => (p.includes(number) ? p.filter((n) => n !== number) : [...p, number]))
  }

  function copyLink() {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => setCopied('Link copied'))
      .catch(() => setCopied('Copy the link from the address bar'))
  }

  return (
    <main>
      <h1>Company Finder</h1>
      <p>{message}</p>
      <input
        aria-label="Search companies"
        placeholder="Name, old name or company number"
        value={query}
        maxLength={100}
        onChange={(e) => search(e.target.value)}
      />
      <div className="row">
        {query && <button onClick={() => search('')}>✕ Clear search</button>}
        {!query && <span>Try:</span>}
        {!query && examples.map((x) => <button key={x} onClick={() => search(x)}>{x}</button>)}
      </div>
      <div className="row">
        <select aria-label="State" value={state} onChange={(e) => {
          startAgain()
          setState(e.target.value)
        }}>
          <option value="">All states</option>
          {states.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={(e) => {
          startAgain()
          setStatus(e.target.value)
        }}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        {(state || status) && <button onClick={clearFilters}>Clear filters</button>}
        {searched && <button onClick={copyLink}>Share this search</button>}
        <span role="status">{copied}</span>
      </div>

      {chosen.length > 0 && (
        <section className="compare" aria-label="Selected companies">
          <p role="status">
            {chosen.length === 2 ? 'Comparing two companies' : `${chosen[0].name} selected. Select one more.`}
          </p>
          {chosen.length === 2 && (
            <div ref={reveal}>
              <CompareTable companies={chosen} />
            </div>
          )}
          <button onClick={() => setPicked([])}>Close comparison</button>
        </section>
      )}

      {searched && <p role="status">{results.length} matches</p>}

      {searched && results.length === 0 && all.length > 0 && (
        <p>
          {all.length} matches are hidden by your filters.{' '}
          <button onClick={clearFilters}>Show them</button>
        </p>
      )}
      {searched && all.length === 0 && (
        <p>No company found. Check the spelling, try fewer words or use the company number.</p>
      )}

      <ul>
        {results.slice(0, limit).map(({ company, reason }) => (
          <ResultCard
            key={company.company_number}
            company={company}
            reason={reason}
            companies={companies}
            picked={picked}
            onPick={pick}
          />
        ))}
      </ul>
      {results.length > limit && <button onClick={() => setLimit(limit + 20)}>Show more</button>}
    </main>
  )
}
~~~~

## src/index.css

~~~~
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, sans-serif; line-height: 1.5; color: #13233a; background: #f5f7fa; }
main { max-width: 760px; margin: 0 auto; padding: 0 16px 32px; }
h1 { margin: 0 0 16px; padding: 18px 0; font-size: 1.6rem; color: white; background: #0b2545;
  box-shadow: 0 0 0 100vmax #0b2545; clip-path: inset(0 -100vmax); }
input, select, button { font: inherit; padding: 10px 12px; border: 1px solid #b8c4d0; border-radius: 8px; background: white; color: inherit; }
input { width: 100%; padding: 14px 16px; font-size: 1.1rem; }
.row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
button { cursor: pointer; background: #0f766e; border-color: #0f766e; color: white; }
:focus-visible { outline: 3px solid #0f766e; outline-offset: 2px; }
ul { list-style: none; padding: 0; }
li { background: white; border: 1px solid #dbe2ea; border-radius: 12px; padding: 16px; margin-bottom: 12px; overflow-wrap: anywhere; }
h2 { margin: 0; font-size: 1.1rem; }
li p { margin: 4px 0; }
.badge { display: inline-block; padding: 2px 10px; border-radius: 99px; font-size: .85rem; background: #e8edf3; }
.active { background: #dcfce7; color: #14532d; }
.reason { color: #0f766e; font-size: .9rem; }
.warning { margin-top: 8px; padding: 8px 12px; border-radius: 8px; background: #fff7ed; border: 1px solid #fdba74; }
mark { background: #fde68a; padding: 0 4px; border-radius: 4px; }
summary { cursor: pointer; margin: 8px 0; }
.table { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; font-size: .85rem; }
th, td { border: 1px solid #dbe2ea; padding: 6px 8px; text-align: left; vertical-align: top; min-width: 120px; overflow-wrap: anywhere; }
th { position: sticky; left: 0; background: #f5f7fa; min-width: 96px; width: 96px; }
button, select { min-height: 44px; }
button[aria-pressed='true'] { background: #0b2545; border-color: #0b2545; }
button:disabled { opacity: .5; cursor: default; }
.compare { background: white; border: 2px solid #0f766e; border-radius: 12px; padding: 12px; margin: 12px 0; }
.compare button { margin-top: 8px; }
.row select { max-width: 100%; }
@media (max-width: 520px) {
  th, td { min-width: 108px; padding: 5px 4px; font-size: .75rem; }
  th { min-width: 84px; width: 84px; }
  .compare { padding: 8px; }
}

~~~~

## src/components/CompareTable.tsx

~~~~
import type { Company } from '../data/loadCompanies'

const rows: [string, (c: Company) => string][] = [
  ['Name', (c) => c.name],
  ['Old name', (c) => c.old_name || 'None'],
  ['Company number', (c) => c.company_number],
  ['State', (c) => c.state],
  ['Status', (c) => c.status],
  ['Incorporated', (c) => c.incorporated],
  ['Paid-up capital', (c) => `₹${Number(c.paid_up_capital_inr).toLocaleString('en-IN')}`],
]

// Fields are rows and companies are columns, so two fit on a phone
export default function CompareTable({ companies }: { companies: Company[] }) {
  return (
    <div className="table" tabIndex={0} role="region" aria-label="Company comparison">
      <table>
        <tbody>
          {rows.map(([label, value]) => {
            const differs = new Set(companies.map(value)).size > 1
            return (
              <tr key={label}>
                <th scope="row">{label}</th>
                {companies.map((c) => (
                  <td key={c.company_number}>{differs ? <mark>{value(c)}</mark> : value(c)}</td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

~~~~

## src/components/ResultCard.tsx

~~~~
import type { Company } from '../data/loadCompanies'
import { findLookAlikes } from '../search/findLookAlikes'
import CompareTable from './CompareTable'

type Props = {
  company: Company
  reason: string
  companies: Company[]
  picked: string[]
  onPick: (number: string) => void
}

export default function ResultCard({ company: c, reason, companies, picked, onPick }: Props) {
  const selected = picked.includes(c.company_number)
  const lookAlikes = findLookAlikes(c, companies)
  const sameName = lookAlikes.filter((o) => o.name.toLowerCase() === c.name.toLowerCase())
  const similar = lookAlikes.filter((o) => !sameName.includes(o))

  // Highlight a value if any look-alike company has a different one
  function show(field: 'state' | 'status' | 'incorporated') {
    return lookAlikes.some((o) => o[field] !== c[field]) ? <mark>{c[field]}</mark> : c[field]
  }

  return (
    <li>
      <h2>{c.name}</h2>
      <p>
        <span className={c.status === 'Active' ? 'badge active' : 'badge'}>{show('status')}</span>
      </p>
      <p>Company number: <strong>{c.company_number}</strong></p>
      <p>State: {show('state')}</p>
      <p>Incorporated: {show('incorporated')}</p>
      {c.old_name && <p>Old name: {c.old_name}</p>}
      <details>
        <summary>View details</summary>
        <p>Paid-up capital: ₹{Number(c.paid_up_capital_inr).toLocaleString('en-IN')}</p>
      </details>
      <button
        aria-pressed={selected}
        disabled={!selected && picked.length === 2}
        onClick={() => onPick(c.company_number)}
      >
        {selected ? '✓ Selected to compare' : 'Select to compare'}
      </button>
      <p className="reason">Matched: {reason}</p>
      {sameName.length > 0 && (
        <div className="warning">
          ⚠ Same name, check carefully: {sameName.length} other{' '}
          {sameName.length === 1 ? 'company has' : 'companies have'} this name. Confirm the company number.
        </div>
      )}
      {similar.length > 0 && (
        <div className="warning">
          ⚠ Similar name, check carefully: {[...new Set(similar.map((o) => o.name))].join(', ')}
        </div>
      )}
      {lookAlikes.length > 0 && (
        <details>
          <summary>Compare with look-alikes</summary>
          <CompareTable companies={[c, ...lookAlikes]} />
        </details>
      )}
    </li>
  )
}

~~~~

## src/data/loadCompanies.ts

~~~~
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

~~~~

## src/search/filters.ts

~~~~
import type { Result } from './searchCompanies'

export type Search = { query: string; state: string; status: string }

export function readSearch(url: string): Search {
  const p = new URLSearchParams(url)
  return { query: (p.get('q') ?? '').slice(0, 100), state: p.get('state') ?? '', status: p.get('status') ?? '' }
}

export function writeSearch({ query, state, status }: Search) {
  const p = new URLSearchParams()
  if (query) p.set('q', query)
  if (state) p.set('state', state)
  if (status) p.set('status', status)
  return p.size ? `?${p}` : ''
}

export function filterResults(results: Result[], state: string, status: string) {
  return results.filter(
    ({ company: c }) => (!state || c.state === state) && (!status || c.status === status),
  )
}

~~~~

## src/search/findLookAlikes.ts

~~~~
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

~~~~

## src/search/searchCompanies.ts

~~~~
import type { Company } from '../data/loadCompanies'

export type Result = { company: Company; reason: string; score: number }

function clean(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bpvt\b/g, 'private')
    .replace(/\bltd\b/g, 'limited')
    .trim()
}

const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '')

// Counts the typing mistakes needed to turn one word into another
function mistakes(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      // two letters swapped counts as one mistake
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      }
    }
  }
  return d[a.length][b.length]
}

// Every typed word must be close to some word in the name
function isClose(query: string, name: string) {
  const words = name.split(' ')
  return query.split(' ').every((q) => {
    const allowed = q.length <= 3 ? 0 : q.length <= 7 ? 1 : 2
    return words.some((w) => mistakes(q, w) <= allowed)
  })
}

// "blue peak" should find "Bluepeak"
function sameWithoutSpaces(query: string, name: string) {
  const joined = query.replace(/ /g, '')
  return joined.length >= 5 && name.replace(/ /g, '').includes(joined)
}

function hasAllWords(query: string, name: string) {
  const words = name.split(' ')
  return query.split(' ').every((q) => words.includes(q))
}

export function searchCompanies(companies: Company[], query: string): Result[] {
  const q = clean(query)
  const number = compact(query)
  if (!q) return []

  const results: Result[] = []
  for (const company of companies) {
    const id = compact(company.company_number)
    const name = clean(company.name)
    const old = clean(company.old_name || '')

    let score = 0
    let reason = ''
    if (id === number) [score, reason] = [11, 'Exact company number']
    else if (name === q) [score, reason] = [10, 'Exact name']
    else if (old === q) [score, reason] = [9, 'Matched old name']
    else if (name.includes(q)) [score, reason] = [8, 'Part of name']
    else if (old.includes(q)) [score, reason] = [7, 'Part of old name']
    else if (sameWithoutSpaces(q, name)) [score, reason] = [6, 'Name matches ignoring spaces']
    else if (sameWithoutSpaces(q, old)) [score, reason] = [5, 'Old name matches ignoring spaces']
    else if (hasAllWords(q, name)) [score, reason] = [4, 'All words found in name']
    else if (hasAllWords(q, old)) [score, reason] = [3, 'All words found in old name']
    else if (isClose(q, name)) [score, reason] = [2, 'Close spelling']
    else if (old && isClose(q, old)) [score, reason] = [1, 'Close to old name']

    if (score) results.push({ company, reason, score })
  }
  return results.sort((a, b) => b.score - a.score)
}
~~~~

## tests/search.test.ts

~~~~
import { readFileSync } from 'node:fs'
import Papa from 'papaparse'
import { expect, test } from 'vitest'
import type { Company } from '../src/data/loadCompanies'
import { searchCompanies } from '../src/search/searchCompanies'
import { findLookAlikes } from '../src/search/findLookAlikes'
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

~~~~

## README.md

~~~~
# Company Finder

Helps CAs, lawyers and business owners find the right company among 600 made-up companies, without picking a look-alike by mistake.

- Live site: PASTE_YOUR_LINK
- Code: https://github.com/revathi-tech-dev/company-finder

## Built with
React, TypeScript, Vite, Papa Parse, plain CSS and Vitest.

## Features
- Search by current name, old name or full company number
- Handles spelling mistakes, extra spaces, punctuation and "Pvt Ltd"
- Says why each result matched
- State and status filters, with help when they hide every match
- Company details, shareable search link and "Show more"

## Avoiding the wrong company
Cards warn about identical names, and about names that differ only by "Private", "Limited" or "India", with differences highlighted.
Compare a card with all its look-alikes, or select any two companies to see them side by side.

## Screenshots
![Search results](docs/desktop.png)
![Comparison on a phone-sized screen](docs/compare-mobile.png)

## Run it
    npm install
    npm run dev
    npm test
    npm run build
    npm run lint

## Structure
    public/companies.csv   company data
    src/data/              loading and validating the CSV
    src/search/            search, filters, links, look-alikes
    src/components/        result card and comparison table
    tests/                 automated tests

## Tests
16 of 16 automated tests, the build and lint passed on 29 December 2026.
The tests cover search, filters, links and data checks, not the screen itself.

## What the AI got wrong
- The loader did not check the file. A missing CSV showed "17 companies loaded".
- A partial code edit broke the page. Replacing the whole file fixed it.
- "blue peak foods" found nothing, and similar names had no warning.
- The first comparison table was cut off on narrow screens.

## Limitations
- Partial company numbers are not supported.
- Very short searches return many results.
- Similar-name warnings appear on many of these records.

~~~~

## ai-chats/README.md

~~~~
# AI chats

Store the original ChatGPT and Claude exports here, unedited, one file per chat.
Name them in order, for example `01-chatgpt.md` or `02-claude.md`, and list any share links below.
Keep summaries and extra prompts in separate files that are clearly labelled.
Remove no messages. Check for passwords, codes and tokens before uploading.

## Share links

~~~~
