
import type { Company } from '../data/loadCompanies'

const rows: [string, (c: Company) => string][] = [
  ['Name', (c) => c.name],
  ['Old name', (c) => c.old_name || 'None'],
  ['Company number', (c) => c.company_number],
  ['State', (c) => c.state],
  ['Status', (c) => c.status],
  ['Incorporated', (c) => c.incorporated],
  [
    'Paid-up capital',
    (c) => {
      const amount = Number(c.paid_up_capital_inr)

      return Number.isFinite(amount)
        ? `₹${amount.toLocaleString('en-IN')}`
        : 'Not available'
    },
  ],
]

export default function CompareTable({
  companies,
}: {
  companies: Company[]
}) {
  if (companies.length === 0) {
    return <p>No companies available for comparison.</p>
  }

  // Identify matching and differing fields.
  const comparisons = rows.map(([label, getValue]) => {
    const values = companies.map(getValue)
    const uniqueValues = new Set(values)

    return {
      label,
      values,
      differs: uniqueValues.size > 1,
    }
  })

  const differentFields = comparisons.filter(
    (item) => item.differs
  )

  const matchingFields = comparisons.filter(
    (item) => !item.differs
  )

  return (
    <section className="smart-comparison">

      {/* Comparison overview */}
      <div className="comparison-summary">
        <h3>Comparison overview</h3>

        <p>
          Comparing <strong>{companies.length}</strong> companies.
        </p>

        <div className="comparison-stats">
          <div className="comparison-stat">
            <strong>{matchingFields.length}</strong>
            <span>Matching fields</span>
          </div>

          <div className="comparison-stat">
            <strong>{differentFields.length}</strong>
            <span>Different fields</span>
          </div>
        </div>

        {differentFields.length > 0 ? (
          <div className="comparison-differences">
            <strong>Important differences found</strong>

            <p>
              {differentFields.map((item) => item.label).join(', ')}
            </p>
          </div>
        ) : (
          <div className="comparison-match">
            All displayed fields match across these companies.
          </div>
        )}
      </div>

      {/* Detailed comparison */}
      <h3>Company-by-company comparison</h3>

      <p className="comparison-hint">
        Highlighted values indicate differences between companies.
        Scroll horizontally to view all companies.
      </p>

      <div
        className="table"
        tabIndex={0}
        role="region"
        aria-label="Company comparison table"
      >
        <table>
          <tbody>
            {comparisons.map((item) => (
              <tr key={item.label}>
                <th scope="row">{item.label}</th>

                {companies.map((company, index) => (
                  <td key={company.company_number}>
                    {item.differs ? (
                      <mark>{item.values[index]}</mark>
                    ) : (
                      item.values[index]
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Decision guidance */}
      <div className="comparison-guidance">
        <strong>Before selecting a company</strong>

        <p>
          Check the company registration number, current name,
          state and status carefully. Similar names do not mean
          the companies are the same.
        </p>

        <p>
          This comparison uses the available dataset and is
          intended to support manual verification.
        </p>
      </div>

    </section>
  )
}
