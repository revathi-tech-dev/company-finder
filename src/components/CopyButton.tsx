import { useState } from 'react'

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState('')
  function copy() {
    navigator.clipboard
      .writeText(text)
      .then(() => setDone('Copied!'))
      .catch(() => setDone('Copy failed'))
    setTimeout(() => setDone(''), 2000)
  }
  return (
    <button className="quiet" onClick={copy} aria-live="polite">
      {done || label}
    </button>
  )
}
