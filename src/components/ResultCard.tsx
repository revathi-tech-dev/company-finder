
import type { Company } from '../data/loadCompanies'
import { findLookAlikes } from '../search/findLookAlikes'
import CompareTable from './CompareTable'

type Props = {
  company: Company
  reason: string
  companies: Company[]
  picked: string[]
  onPick: (number: string) => void
}

export default function ResultCard({
  company: c,
  reason,
  companies,
  picked,
  onPick,
}: Props) {
  const selected = picked.includes(c.company_number)

  const lookAlikes = findLookAlikes(c, companies)

  const sameName = lookAlikes.filter(
    (o) => o.name.toLowerCase() === c.name.toLowerCase()
  )

  const similar = lookAlikes.filter(
    (o) => !sameName.includes(o)
  )

  const paidUpCapital = Number(c.paid_up_capital_inr)

  // Data quality checks based on the available dataset.
  const validCapital =
    c.paid_up_capital_inr.trim() !== '' &&
    Number.isFinite(Number(c.paid_up_capital_inr)) &&
    Number(c.paid_up_capital_inr) >= 0

  const dateParts = c.incorporated.split('-').map(Number)

  const validDate =
    dateParts.length === 3 &&
    dateParts.every(Number.isInteger) &&
    dateParts[0] >= 1000 &&
    dateParts[1] >= 1 &&
    dateParts[1] <= 12 &&
    dateParts[2] >= 1 &&
    dateParts[2] <= new Date(dateParts[0], dateParts[1], 0).getDate()

  const missingOptional: string[] = []

  if (!c.old_name?.trim()) {
    missingOptional.push('Former company name')
  }

  const dataIssues: string[] = []

  if (!validCapital) {
    dataIssues.push('Paid-up capital is missing or invalid')
  }

  if (!validDate) {
    dataIssues.push('Incorporation date is invalid')
  }

  const dataQuality = dataIssues.length > 0
    ? 'attention'
    : missingOptional.length > 0
      ? 'partial'
      : 'complete'


  // Highlight fields that differ between look-alike companies.
  function show(field: 'state' | 'status' | 'incorporated') {
    return lookAlikes.some((o) => o[field] !== c[field])
      ? <mark>{c[field]}</mark>
      : c[field]
  }

  return (
    <li className="company-card">

      {/* Company identity */}
      <div className="company-card-header">
        <h2>{c.name}</h2>

        <span className={c.status === 'Active' ? 'badge active' : 'badge'}>
          {show('status')}
        </span>
      </div>

      {/* Important registration identifier */}
      <div className="identity-number">
        <span className="identity-label">COMPANY REGISTRATION NUMBER</span>
        <strong>{c.company_number}</strong>
      </div>

      {/* Company information */}
      <div className="company-information">
        <p>
          <strong>State:</strong> {show('state')}
        </p>

        <p>
          <strong>Incorporated:</strong> {show('incorporated')}
        </p>

        {c.old_name && (
          <p>
            <strong>Former company name:</strong> {c.old_name}
          </p>
        )}
      </div>

      {/* Identity verification guidance */}
      <div className="identity-check">
        <h3>Identity check</h3>

        <p>
          <strong>Search match:</strong> {reason}
        </p>

        <p>
          <strong>Registration number:</strong> Use this number as an
          important identifier when distinguishing companies with similar names.
        </p>

        {sameName.length > 0 || similar.length > 0 ? (
          <p className="identity-alert">
            <strong>Attention:</strong> Other companies have identical or
            similar names. Compare their registration numbers and details
            before selecting a company.
          </p>
        ) : (
          <p className="identity-safe">
            No matching-name or similar-name companies were identified
            by the current look-alike check.
          </p>
        )}
      </div>


      {/* Detailed information */}

{/* Dataset quality indicator */}
<div className={`data-quality ${dataQuality}`}>
  <h3>Company data quality</h3>

  {dataQuality === 'complete' && (
    <p>
      ✓ All checked fields are available and appear valid.
    </p>
  )}

  {dataQuality === 'partial' && (
    <p>
      ✓ Checked required fields appear valid.
      Some optional information is not provided.
    </p>
  )}

  {dataQuality === 'attention' && (
    <p>
      ⚠ Some information needs attention.
    </p>
  )}

  {dataIssues.length > 0 && (
    <ul>
      {dataIssues.map((issue) => (
        <li key={issue}>{issue}</li>
      ))}
    </ul>
  )}

  {missingOptional.length > 0 && (
    <p>
      Optional information not provided: {missingOptional.join(', ')}
    </p>
  )}

  <small>
    This is an automated check of available dataset fields,
    not official company verification.
  </small>
</div>

      <details className="company-details">
        <summary>View complete company details</summary>

        <p>
          <strong>Paid-up capital:</strong>{' '}
          {Number.isFinite(paidUpCapital)
            ? `₹${paidUpCapital.toLocaleString('en-IN')}`
            : 'Not available'}
        </p>

        <p>
          <strong>Current name:</strong> {c.name}
        </p>

        {c.old_name && (
          <p>
            <strong>Previous name:</strong> {c.old_name}
          </p>
        )}
      </details>

      {/* Comparison action */}
      <button
        aria-pressed={selected}
        disabled={!selected && picked.length === 2}
        onClick={() => onPick(c.company_number)}
      >
        {selected ? '✓ Selected to compare' : 'Select to compare'}
      </button>

      {/* Match explanation */}
      <p className="reason">
        Why this result matched: {reason}
      </p>

      {/* Exact duplicate-name warning */}
      {sameName.length > 0 && (
        <div className="warning">
          <strong>⚠ Identical company name</strong>
          <p>
            {sameName.length} other{' '}
            {sameName.length === 1 ? 'company has' : 'companies have'} the
            same name. Check the registration number carefully.
          </p>
        </div>
      )}

      {/* Similar-name warning */}
      {similar.length > 0 && (
        <div className="warning">
          <strong>⚠ Similar company names found</strong>
          <p>
            {[
              ...new Set(similar.map((o) => o.name)),
            ].join(', ')}
          </p>
          <p>Compare company details before making your selection.</p>
        </div>
      )}

      {/* Look-alike comparison */}
      {lookAlikes.length > 0 && (
        <details className="lookalike-details">
          <summary>Compare with look-alike companies</summary>

          <CompareTable companies={[c, ...lookAlikes]} />
        </details>
      )}

    </li>
  )
}
