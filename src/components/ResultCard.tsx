import { useState } from 'react'
import type { Company } from '../data/loadCompanies'
import { findLookAlikes, findOldNameConflicts } from '../search/findLookAlikes'
import { isCloseWord } from '../search/searchCompanies'
import CompareTable from './CompareTable'
import CopyButton from './CopyButton'

type Props = {
  company: Company
  reason: string
  query: string
  companies: Company[]
  picked: string[]
  onPick: (number: string) => void
}

// Marks the words of a name that match what was typed
function highlight(text: string, query: string) {
  const typed = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  return text.split(' ').map((word, i) => {
    const w = word.toLowerCase()
    const hit = typed.some((t) => (t.length > 2 && w.includes(t)) || isCloseWord(t, w))
    return <span key={i}>{hit ? <mark>{word}</mark> : word} </span>
  })
}

export default function ResultCard({ company: c, reason, query, companies, picked, onPick }: Props) {
  const [open, setOpen] = useState(false)
  const selected = picked.includes(c.company_number)
  const alike = findLookAlikes(c, companies)
  const { nowUsedBy, formerlyUsedBy } = findOldNameConflicts(c, companies)
  const related = [...new Set([...alike, ...nowUsedBy, ...formerlyUsedBy])]
  const warning = alike.some((o) => o.name.toLowerCase() === c.name.toLowerCase())
    ? 'Other companies share this exact name'
    : alike.length
      ? 'Other companies have a very similar name'
      : related.length
        ? 'This name overlaps with another company’s old name'
        : ''
  const other = alike.find((o) => o.name.toLowerCase() === c.name.toLowerCase()) ?? related[0]
  const tag = nowUsedBy.length + formerlyUsedBy.length && !alike.length
    ? 'Old name overlap'
    : related.length === 1 ? '1 look-alike' : `${related.length} look-alikes`

  return (
    <li className={selected ? 'card selected' : 'card'}>
      <div className="title">
        <h3>{highlight(c.name, query)}</h3>
        {related.length > 0 && <span className="tag">⚠️ {tag}</span>}
      </div>
      {c.old_name && <p className="former">Formerly: {highlight(c.old_name, query)}</p>}
      <p className="meta">
        <span>CIN: <code>{c.company_number}</code></span>
        <span>State: <b>{c.state}</b></span>
        <span>Inc: <b>{c.incorporated}</b></span>
        <span className={`pill ${c.status.split(' ')[0].toLowerCase()}`}>{c.status}</span>
        <span>Paid-up: <b>₹{Number(c.paid_up_capital_inr).toLocaleString('en-IN')}</b></span>
      </p>
      {warning && (
        <p className="warning">
          ⚠️ {warning}. Check CIN and State. See {other.name} ({other.state}).
        </p>
      )}
      <div className="foot">
        <span className="reason">✓ Matched: {reason}</span>
        <CopyButton text={c.company_number} label="Copy CIN" />
        <button className={selected ? '' : 'quiet'} aria-pressed={selected}
          disabled={!selected && picked.length === 2} onClick={() => onPick(c.company_number)}>
          {selected ? '✓ Selected to compare' : 'Select to compare'}
        </button>
      </div>
      {related.length > 0 && (
        <details onToggle={(e) => setOpen(e.currentTarget.open)}>
          <summary>View related companies ({related.length})</summary>
          {open && <CompareTable companies={[c, ...related]} />}
        </details>
      )}
    </li>
  )
}
