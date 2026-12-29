import type { Company } from '../data/loadCompanies'
import { findLookAlikes } from '../search/findLookAlikes'

type Props = { company: Company; reason: string; companies: Company[] }

export default function ResultCard({ company: c, reason, companies }: Props) {
  const lookAlikes = findLookAlikes(c, companies)
  const sameName = lookAlikes.filter((o) => o.name.toLowerCase() === c.name.toLowerCase())
  const similar = lookAlikes.filter((o) => !sameName.includes(o))

  // Highlight a value if any look-alike company has a different one
  function show(field: 'state' | 'status' | 'incorporated') {
    return lookAlikes.some((o) => o[field] !== c[field]) ? <mark>{c[field]}</mark> : c[field]
  }

  return (
    <li>
      <strong>{c.name}</strong> ({reason})
      <br />
      {c.company_number} | {show('state')} | {show('status')} | {show('incorporated')}
      {c.old_name && <div>Old name: {c.old_name}</div>}
      {sameName.length > 0 && (
        <div>
          ⚠ Same name, check carefully: {sameName.length} other{' '}
          {sameName.length === 1 ? 'company has' : 'companies have'} this name. Confirm the company number.
        </div>
      )}
      {similar.length > 0 && (
        <div>
          ⚠ Similar name, check carefully: {[...new Set(similar.map((o) => o.name))].join(', ')}
        </div>
      )}
    </li>
  )
}