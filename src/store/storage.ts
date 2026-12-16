import { createSeedDecisions } from '../data/seed'
import { isCategory, isStatus } from '../lib/categories'
import { isValidDay } from '../lib/dates'
import { sanitizeRelations } from '../lib/relations'
import type { Decision } from '../lib/types'

export const STORAGE_KEY = 'decision-log:v1'

export interface LogState {
  decisions: Decision[]
  /** Next human reference number. Only ever increases, so refs are never reused. */
  nextRef: number
}

interface Persisted extends LogState {
  version: 1
}

function isDecision(value: unknown): value is Decision {
  if (!value || typeof value !== 'object') return false
  const d = value as Record<string, unknown>
  return (
    typeof d.id === 'string' &&
    typeof d.ref === 'number' &&
    typeof d.title === 'string' &&
    isCategory(d.category) &&
    typeof d.summary === 'string' &&
    typeof d.rationale === 'string' &&
    typeof d.decidedOn === 'string' &&
    isValidDay(d.decidedOn) &&
    isStatus(d.status) &&
    (d.supersededBy === null || typeof d.supersededBy === 'string') &&
    typeof d.createdAt === 'string' &&
    typeof d.updatedAt === 'string'
  )
}

export function seedState(): LogState {
  const decisions = createSeedDecisions()
  return { decisions, nextRef: decisions.length + 1 }
}

/** Parse stored data defensively; anything unreadable falls back to sample data. */
export function parseState(raw: string | null): LogState | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<Persisted>
    if (parsed.version !== 1 || !Array.isArray(parsed.decisions)) return null
    const seen = new Set<string>()
    const decisions = parsed.decisions.filter((d): d is Decision => {
      if (!isDecision(d) || seen.has(d.id)) return false
      seen.add(d.id)
      return true
    })
    const maxRef = decisions.reduce((max, d) => Math.max(max, d.ref), 0)
    const nextRef = Math.max(typeof parsed.nextRef === 'number' ? parsed.nextRef : 1, maxRef + 1)
    return { decisions: sanitizeRelations(decisions), nextRef }
  } catch {
    return null
  }
}

export function loadState(): LogState {
  try {
    return parseState(window.localStorage.getItem(STORAGE_KEY)) ?? seedState()
  } catch {
    // localStorage can throw in some privacy modes; the demo still works in memory.
    return seedState()
  }
}

export function saveState(state: LogState): void {
  try {
    const payload: Persisted = { version: 1, ...state }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    /* storage full or unavailable: keep working in memory */
  }
}
