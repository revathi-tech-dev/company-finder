import type { Company } from '../data/loadCompanies'

type Props = { company: Company; reason: string; companies: Company[] }

export default function ResultCard({ company: c, reason, companies }: Props) {
  const twins = companies.filter(
    (other) =>
      other.company_number !== c.company_number &&
      other.name.toLowerCase() === c.name.toLowerCase(),
  )

  // Highlight a value if any company with the same name has a different one
  function show(field: 'state' | 'status' | 'incorporated') {
    return twins.some((t) => t[field] !== c[field]) ? <mark>{c[field]}</mark> : c[field]
  }

  return (
    <li>
      <strong>{c.name}</strong> ({reason})
      <br />
      {c.company_number} | {show('state')} | {show('status')} | {show('incorporated')}
      {c.old_name && <div>Old name: {c.old_name}</div>}
      {twins.length > 0 && (
        <div>
          ⚠ Same name, check carefully: {twins.length} other{' '}
          {twins.length === 1 ? 'company has' : 'companies have'} this name. Confirm the company number.
        </div>
      )}
    </li>
  )
}