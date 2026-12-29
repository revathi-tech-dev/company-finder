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
          <div className="table">
            <table>
              <thead>
                <tr><th>Name</th><th>Number</th><th>State</th><th>Status</th><th>Incorporated</th></tr>
              </thead>
              <tbody>
                {[c, ...lookAlikes].map((o) => (
                  <tr key={o.company_number}>
                    <td>{o.name}{o === c && ' (this card)'}</td>
                    <td>{o.company_number}</td>
                    <td>{o.state}</td>
                    <td>{o.status}</td>
                    <td>{o.incorporated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </li>
  )
}