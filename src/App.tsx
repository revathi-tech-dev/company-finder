import { useEffect, useState } from 'react'
import { loadCompanies, type Company } from './data/loadCompanies'
import { searchCompanies } from './search/searchCompanies'
import ResultCard from './components/ResultCard'
import DataOverview from './components/DataOverview'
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
      <p className="intro">
        <strong>Find the right company, not just a similar name.</strong> Search, check the warnings,
        then confirm the company number.
      </p>
      <p role="status">{message}</p>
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

      {companies.length > 0 && <DataOverview companies={companies} />}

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