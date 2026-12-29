import type { Company } from '../data/loadCompanies'

const rows: [string, (c: Company) => string][] = [
  ['Name', (c) => c.name],
  ['Old name', (c) => c.old_name || 'None'],
  ['Company number', (c) => c.company_number],
  ['State', (c) => c.state],
  ['Status', (c) => c.status],
  ['Incorporated', (c) => c.incorporated],
  ['Paid-up capital', (c) => `₹${Number(c.paid_up_capital_inr).toLocaleString('en-IN')}`],
]

// Fields are rows and companies are columns, so two fit on a phone
export default function CompareTable({ companies }: { companies: Company[] }) {
  return (
    <div className="table" tabIndex={0} role="region" aria-label="Company comparison">
      <table>
        <tbody>
          {rows.map(([label, value]) => {
            const differs = new Set(companies.map(value)).size > 1
            return (
              <tr key={label}>
                <th scope="row">{label}</th>
                {companies.map((c) => (
                  <td key={c.company_number}>{differs ? <mark>{value(c)}</mark> : value(c)}</td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
