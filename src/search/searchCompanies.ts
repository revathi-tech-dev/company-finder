import type { Company } from '../data/loadCompanies'

export type Result = { company: Company; reason: string; score: number }

function clean(text: string) {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bpvt\b/g, 'private')
    .replace(/\bltd\b/g, 'limited')
    .trim()
}

const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '')

// Counts the typing mistakes needed to turn one word into another
function mistakes(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      // two letters swapped counts as one mistake
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      }
    }
  }
  return d[a.length][b.length]
}

export function isCloseWord(typed: string, word: string) {
  const allowed = typed.length <= 3 ? 0 : typed.length <= 7 ? 1 : 2
  return Math.abs(typed.length - word.length) <= allowed && mistakes(typed, word) <= allowed
}

// Every typed word must be close to some word in the name
function isClose(query: string, name: string) {
  const words = name.split(' ')
  return query.split(' ').every((q) => words.some((w) => isCloseWord(q, w)))
}

// "blue peak" should find "Bluepeak"
function sameWithoutSpaces(query: string, name: string) {
  const joined = query.replace(/ /g, '')
  return joined.length >= 5 && name.replace(/ /g, '').includes(joined)
}

function hasAllWords(query: string, name: string) {
  const words = name.split(' ')
  return query.split(' ').every((q) => words.includes(q))
}

export function searchCompanies(companies: Company[], query: string): Result[] {
  const q = clean(query)
  const number = compact(query)
  if (!q) return []

  const results: Result[] = []
  for (const company of companies) {
    const id = compact(company.company_number)
    const name = clean(company.name)
    const old = clean(company.old_name || '')

    let score = 0
    let reason = ''
    if (id === number) [score, reason] = [11, 'Exact company number']
    else if (name === q) [score, reason] = [10, 'Exact name']
    else if (old === q) [score, reason] = [9, 'Matched old name']
    else if (name.includes(q)) [score, reason] = [8, 'Part of name']
    else if (old.includes(q)) [score, reason] = [7, 'Part of old name']
    else if (sameWithoutSpaces(q, name)) [score, reason] = [6, 'Name matches ignoring spaces']
    else if (sameWithoutSpaces(q, old)) [score, reason] = [5, 'Old name matches ignoring spaces']
    else if (hasAllWords(q, name)) [score, reason] = [4, 'All words found in name']
    else if (hasAllWords(q, old)) [score, reason] = [3, 'All words found in old name']
    else if (isClose(q, name)) [score, reason] = [2, 'Close spelling']
    else if (old && isClose(q, old)) [score, reason] = [1, 'Close to old name']

    // Part of a company number is a real match. A wrong number is never guessed
    if (!score && number.length >= 6 && /\d/.test(number) && id.includes(number))
      [score, reason] = [2.5, 'Part of company number']

    if (score) results.push({ company, reason, score })
  }
  return results.sort((a, b) => b.score - a.score)
}