import { useEffect, useState } from 'react'
import { loadCompanies, type Company } from './data/loadCompanies'
import { searchCompanies } from './search/searchCompanies'

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [message, setMessage] = useState('Loading companies...')
  const [query, setQuery] = useState('')
  const [state, setState] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    loadCompanies()
      .then((data) => {
        setCompanies(data)
        setMessage(`${data.length} companies loaded`)
      })
      .catch(() => setMessage('Could not load companies. Please refresh.'))
  }, [])

  const states = [...new Set(companies.map((c) => c.state))].sort()
  const statuses = [...new Set(companies.map((c) => c.status))].sort()

  const all = searchCompanies(companies, query)
  const results = all.filter(
    ({ company: c }) => (!state || c.state === state) && (!status || c.status === status),
  )

  function clearFilters() {
    setState('')
    setStatus('')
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
        onChange={(e) => setQuery(e.target.value)}
      />
      <div>
        <select aria-label="State" value={state} onChange={(e) => setState(e.target.value)}>
          <option value="">All states</option>
          {states.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        {(state || status) && <button onClick={clearFilters}>Clear filters</button>}
      </div>

      {query && <p>{results.length} matches (showing up to 20)</p>}

      {query && results.length === 0 && all.length > 0 && (
        <p>
          {all.length} matches are hidden by your filters.{' '}
          <button onClick={clearFilters}>Show them</button>
        </p>
      )}
      {query && all.length === 0 && (
        <p>No company found. Check the spelling, try fewer words or use the company number.</p>
      )}

      <ul>
        {results.slice(0, 20).map(({ company: c, reason }) => (
          <li key={c.company_number}>
            <strong>{c.name}</strong> ({reason})
            <br />
            {c.company_number} | {c.state} | {c.status} | {c.incorporated}
            {c.old_name && <div>Old name: {c.old_name}</div>}
          </li>
        ))}
      </ul>
    </main>
  )
}