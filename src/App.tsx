import { useEffect, useRef, useState } from 'react'
import { loadCompanies, type Company } from './data/loadCompanies'
import { searchCompanies } from './search/searchCompanies'
import ResultCard from './components/ResultCard'
import DataOverview from './components/DataOverview'
import CopyButton from './components/CopyButton'
import { comparisonSummary } from './search/compare'
import CompareTable from './components/CompareTable'
import { filterResults, readSearch, writeSearch } from './search/filters'

const fromLink = readSearch(window.location.search)

const examples = [
  ['Exact name', 'Chandika Textiles'],
  ['Old name', 'Everline Foods Pvt Ltd'],
  ['Company number', 'U15732RJ1988PTC160280'],
  ['With typos', 'Chandka Textles'],
]

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [message, setMessage] = useState('Loading companies...')
  const [query, setQuery] = useState(fromLink.query)
  const [state, setState] = useState(fromLink.state)
  const [status, setStatus] = useState(fromLink.status)
  const [limit, setLimit] = useState(20)
  const [picked, setPicked] = useState<string[]>([])
  const input = useRef<HTMLInputElement>(null)
  const drawer = useRef<HTMLDialogElement>(null)

  // "/" jumps to the search box, Esc clears it
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (drawer.current?.open) return
      if (e.key === '/' && document.activeElement !== input.current) {
        e.preventDefault()
        input.current?.focus()
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        setQuery('')
        setLimit(20)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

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
  const chosen = picked.flatMap((n) => companies.filter((c) => c.company_number === n))
  const closest = results.length > 0 && all.every((r) => r.score <= 2 && r.reason.startsWith('Close'))
  const searched = query.trim() !== '' && companies.length > 0

  // A new search or filter starts again from the first 20 results
  function startAgain() {
    setLimit(20)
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

  const select = (label: string, value: string, set: (v: string) => void, options: string[]) => (
    <select aria-label={label} value={value} onChange={(e) => {
      startAgain()
      set(e.target.value)
    }}>
      <option value="">{label}: all</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  )

  const comparison = chosen.length === 2
    ? <CompareTable companies={chosen} />
    : <p>Select {2 - chosen.length} more to compare.</p>

  return (
    <>
      <header className="top">
        <div className="wrap">
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M5 28V5h15v8M9 10h6M9 16h4" />
            <circle cx="21" cy="20" r="6" />
            <path d="m26 25 4 4" />
          </svg>
          <strong>COMPANY FINDER</strong>
          <a href={import.meta.env.BASE_URL + 'companies.csv'} download>Download CSV</a>
        </div>
      </header>

      <main className="wrap">
        <div className="intro">
          <div>
            <h1>Company Finder</h1>
            <p>Find the right company, not just a similar name</p>
          </div>
          <span role="status">{message}</span>
        </div>

        <section className="panel" aria-label="Search and filters">
          <input ref={input} type="search" aria-label="Search companies" aria-keyshortcuts="/"
            placeholder="Name, old name or company number (press /)" value={query} maxLength={100}
            onChange={(e) => search(e.target.value)} />
          <div className="row">
            {select('State', state, setState, states)}
            {select('Status', status, setStatus, statuses)}
            {(state || status) && <button className="quiet" onClick={clearFilters}>↻ Reset filters</button>}
            {query && <button className="quiet" onClick={() => search('')}>✕ Clear search</button>}
            {searched && <CopyButton key={window.location.search} text={window.location.href} label="Share this search" />}
          </div>
          {!query && (
            <div className="row examples">
            <span className="try">Try searching:</span>
            {examples.map(([kind, text]) => (
              <button className="chip" key={text} title={kind} onClick={() => search(text)}>{text}</button>
            ))}
            </div>
          )}
        </section>

        <div className="layout">
          <section>
            {!searched && companies.length > 0 && (
              <div className="empty">
                <h2>Start with a search</h2>
                <p>Search above, or try one of the examples.</p>
                <DataOverview companies={companies} />
              </div>
            )}
            {searched && (
              <h2 className="heading" role="status">
                {results.length} {results.length === 1 ? 'match' : 'matches'} for “{query.trim()}”
              </h2>
            )}
            {searched && closest && <p className="banner">Showing closest matches for “{query.trim()}”.</p>}
            {searched && results.length === 0 && all.length > 0 && (
              <div className="empty">
                <p>
                  No matches in {[state, status].filter(Boolean).join(' and ')}, but {all.length}{' '}
                  {all.length === 1 ? 'match exists' : 'matches exist'} without filters.
                </p>
                <button onClick={clearFilters}>Reset filters to view</button>
              </div>
            )}
            {searched && all.length === 0 && (
              <p className="empty">No company found. Check the spelling, try fewer words or use the company number.</p>
            )}
            <ul>
              {results.slice(0, limit).map(({ company, reason }) => (
                <ResultCard key={company.company_number} company={company} reason={reason}
                  query={query} companies={companies} picked={picked} onPick={pick} />
              ))}
            </ul>
            {results.length > limit && <button onClick={() => setLimit(limit + 20)}>Show more</button>}
          </section>

          <aside aria-label="Comparison">
            <h2>Comparison desk</h2>
            {comparison}
            {chosen.length > 0 && <button className="quiet" onClick={() => setPicked([])}>Clear selection</button>}
          </aside>
        </div>
      </main>

      {chosen.length > 0 && (
        <div className="bar" role="region" aria-label="Selected companies">
          <p>
            <strong>{chosen.length} selected:</strong>{' '}
            {chosen.map((c) => `${c.name} (${c.state})`).join(' + ')}
          </p>
          <button className="quiet" onClick={() => setPicked([])}>Clear</button>
          {chosen.length === 2 && <CopyButton key={picked.join()} text={comparisonSummary(chosen)} label="Copy summary" />}
          <button className="phone" onClick={() => drawer.current?.showModal()}>Compare ({chosen.length} selected)</button>
        </div>
      )}
      <dialog ref={drawer} aria-label="Comparison">
        <button className="quiet" onClick={() => drawer.current?.close()}>Close</button>
        {comparison}
      </dialog>
    </>
  )
}
