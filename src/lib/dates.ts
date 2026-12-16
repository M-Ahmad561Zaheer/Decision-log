/** Dates are stored as YYYY-MM-DD and always treated as local calendar days. */

export function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function toDayString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayString(): string {
  return toDayString(new Date())
}

export function daysAgo(n: number, from = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() - n)
  return toDayString(d)
}

export function isValidDay(day: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false
  const d = parseDay(day)
  return !Number.isNaN(d.getTime()) && toDayString(d) === day
}

const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })
const stampFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** 12 Nov 2026 (en-GB writes "Sept"; normalise to three letters) */
export function formatDay(day: string): string {
  return dayFormat.format(parseDay(day)).replace('Sept', 'Sep')
}

/** November 2026 */
export function formatMonth(day: string): string {
  return monthFormat.format(parseDay(day))
}

/** 12 Nov 2026, 14:05 */
export function formatStamp(iso: string): string {
  return stampFormat.format(new Date(iso)).replace('Sept', 'Sep')
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

/** "today", "3 days ago", "2 months ago" */
export function relativeDay(day: string, now = new Date()): string {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diffDays = Math.round((parseDay(day).getTime() - today.getTime()) / 86_400_000)
  const abs = Math.abs(diffDays)
  if (abs < 7) return relative.format(diffDays, 'day')
  if (abs < 30) return relative.format(Math.round(diffDays / 7), 'week')
  if (abs < 365) return relative.format(Math.round(diffDays / 30), 'month')
  return relative.format(Math.round(diffDays / 365), 'year')
}
