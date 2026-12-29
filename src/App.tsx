import { useEffect, useState } from 'react'
import { loadCompanies, type Company } from './data/loadCompanies'
import { searchCompanies } from './search/searchCompanies'
import ResultCard from './components/ResultCard'

const fromLink = new URLSearchParams(window.location.search)

const examples = ['Chandika Textiles', 'bluepaek foods', 'U15732RJ1988PTC160280']

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [message, setMessage] = useState('Loading companies...')
  const [query, setQuery] = useState((fromLink.get('q') ?? '').slice(0, 100))
  const [state, setState] = useState(fromLink.get('state') ?? '')
  const [status, setStatus] = useState(fromLink.get('status') ?? '')
  const [limit, setLimit] = useState(20)
  const [copied, setCopied] = useState('')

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
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (state) params.set('state', state)
    if (status) params.set('status', status)
    window.history.replaceState(null, '', params.size ? `?${params}` : window.location.pathname)
  }, [query, state, status])

  const states = [...new Set(companies.map((c) => c.state))].sort()
  const statuses = [...new Set(companies.map((c) => c.status))].sort()

  const all = searchCompanies(companies, query)
  const results = all.filter(
    ({ company: c }) => (!state || c.state === state) && (!status || c.status === status),
  )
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
      <div>
        {query && <button onClick={() => search('')}>✕ Clear search</button>}
        {!query && <span>Try:</span>}
        {!query && examples.map((x) => <button key={x} onClick={() => search(x)}>{x}</button>)}
      </div>
      <div>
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

      {searched && <p>{results.length} matches</p>}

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
          />
        ))}
      </ul>
      {results.length > limit && <button onClick={() => setLimit(limit + 20)}>Show more</button>}
    </main>
  )
}