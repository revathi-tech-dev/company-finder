import type { Company } from '../data/loadCompanies'

function count(companies: Company[], field: 'status' | 'state') {
  const totals = new Map<string, number>()
  for (const c of companies) totals.set(c[field], (totals.get(c[field]) ?? 0) + 1)
  return [...totals].sort((a, b) => b[1] - a[1])
}

export default function DataOverview({ companies }: { companies: Company[] }) {
  const withOldName = companies.filter((c) => c.old_name).length
  return (
    <details>
      <summary>About this data</summary>
      <p>
        {companies.length} made-up companies. {withOldName} list an old name and{' '}
        {companies.length - withOldName} do not. The file passed the checks for required fields and
        duplicate company numbers.
      </p>
      {(['status', 'state'] as const).map((field) => (
        <p key={field}>
          <strong>By {field}:</strong>{' '}
          {count(companies, field).map(([name, n]) => `${name} ${n}`).join(', ')}
        </p>
      ))}
    </details>
  )
}
