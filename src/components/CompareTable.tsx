import { useState } from 'react'
import type { Company } from '../data/loadCompanies'
import { compareCompanies } from '../search/compare'

// Fields are rows and companies are columns, so two fit on a phone
export default function CompareTable({ companies }: { companies: Company[] }) {
  const [onlyDifferences, setOnlyDifferences] = useState(false)
  const rows = compareCompanies(companies)
  const different = rows.filter((r) => r.differs).length

  return (
    <>
      <p>
        <strong>{different} fields differ, {rows.length - different} match.</strong> Confirm the
        company number before choosing.
      </p>
      <label>
        <input type="checkbox" checked={onlyDifferences} onChange={(e) => setOnlyDifferences(e.target.checked)} />{' '}
        Show differences only
      </label>
      <div className="table" tabIndex={0} role="region" aria-label="Company comparison">
        <table>
          <tbody>
            {rows.filter((r) => r.differs || !onlyDifferences).map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {r.values.map((v, i) => (
                  <td key={companies[i].company_number}>{r.differs ? <mark>{v}</mark> : v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
