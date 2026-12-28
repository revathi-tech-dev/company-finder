import { useEffect, useState } from 'react'
import { loadCompanies, type Company } from './data/loadCompanies'

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [message, setMessage] = useState('Loading companies...')

  useEffect(() => {
    loadCompanies()
      .then((data) => {
        setCompanies(data)
        setMessage(`${data.length} companies loaded`)
      })
      .catch(() => setMessage('Could not load companies. Please refresh.'))
  }, [])

  return (
    <main>
      <h1>Company Finder</h1>
      <p>{message}</p>
      <ul>
        {companies.slice(0, 10).map((c) => (
          <li key={c.company_number}>{c.name} ({c.state})</li>
        ))}
      </ul>
    </main>
  )
}