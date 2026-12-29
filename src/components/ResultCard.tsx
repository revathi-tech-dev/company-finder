import type { Company } from '../data/loadCompanies'
import { findLookAlikes, findOldNameConflicts } from '../search/findLookAlikes'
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

  const { nowUsedBy, formerlyUsedBy } = findOldNameConflicts(c, companies)
  const related = [...new Set([...lookAlikes, ...nowUsedBy, ...formerlyUsedBy])]
  const label = sameName.length
    ? 'Identical name found'
    : similar.length
      ? 'Similar name found'
      : related.length
        ? 'Old-name conflict'
        : 'No name conflict found'
  const names = (list: Company[]) => [...new Set(list.map((o) => o.name))].join(', ')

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
      <div className={related.length ? 'warning' : 'clear'}>
        <strong>{related.length ? '⚠ ' : '✓ '}{label}</strong>
        {sameName.length > 0 && <div>{sameName.length} other with this exact name.</div>}
        {similar.length > 0 && <div>Similar: {names(similar)}</div>}
        {nowUsedBy.length > 0 && <div>Its old name is now like: {names(nowUsedBy)}</div>}
        {formerlyUsedBy.length > 0 && <div>Its name is like the old name of: {names(formerlyUsedBy)}</div>}
        {related.length > 0 && <div>Check the company number, state and incorporation date.</div>}
      </div>
      {related.length > 0 && (
        <details>
          <summary>Compare with related companies</summary>
          <CompareTable companies={[c, ...related]} />
        </details>
      )}
    </li>
  )
}
