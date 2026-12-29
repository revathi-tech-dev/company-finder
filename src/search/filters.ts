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
