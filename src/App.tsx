import { useEffect, useState } from 'react'
import { loadCompanies, type Company } from './data/loadCompanies'
import { searchCompanies } from './search/searchCompanies'

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [message, setMessage] = useState('Loading companies...')
  const [query, setQuery] = useState('')

  useEffect(() => {
    loadCompanies()
      .then((data) => {
        setCompanies(data)
        setMessage(`${data.length} companies loaded`)
      })
      .catch(() => setMessage('Could not load companies. Please refresh.'))
  }, [])

  const results = searchCompanies(companies, query)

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
      {query && <p>{results.length} matches (showing up to 20)</p>}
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