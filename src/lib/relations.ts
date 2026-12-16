import type { Decision } from './types'

/**
 * Rules for the "superseded by" link:
 *  - only a superseded decision can point at a replacement;
 *  - the replacement must exist and must not be the decision itself;
 *  - following the chain of replacements must never loop back.
 * `sanitizeRelations` enforces these after every change and on load, so a
 * deleted decision can never be referenced.
 */

/** Whether `candidateId` may be set as the replacement of `targetId`. */
export function canSupersede(decisions: Decision[], targetId: string, candidateId: string): boolean {
  if (candidateId === targetId) return false
  const byId = new Map(decisions.map((d) => [d.id, d]))
  let cursor = byId.get(candidateId)
  if (!cursor) return false
  const seen = new Set<string>()
  while (cursor) {
    if (cursor.id === targetId) return false
    if (seen.has(cursor.id)) break
    seen.add(cursor.id)
    cursor = cursor.supersededBy ? byId.get(cursor.supersededBy) : undefined
  }
  return true
}

/** Decisions that may replace `targetId` (or any decision, for a new one). */
export function replacementCandidates(decisions: Decision[], targetId: string | null): Decision[] {
  return decisions
    .filter((d) => (targetId ? canSupersede(decisions, targetId, d.id) : true))
    .sort((a, b) => b.decidedOn.localeCompare(a.decidedOn) || b.ref - a.ref)
}

/** Decisions that name `id` as their replacement. */
export function supersededByThis(decisions: Decision[], id: string): Decision[] {
  return decisions.filter((d) => d.supersededBy === id)
}

export function sanitizeRelations(decisions: Decision[]): Decision[] {
  const ids = new Set(decisions.map((d) => d.id))
  let next = decisions.map((d) => {
    if (d.supersededBy === null) return d
    const invalid = d.status !== 'superseded' || d.supersededBy === d.id || !ids.has(d.supersededBy)
    return invalid ? { ...d, supersededBy: null } : d
  })

  // Break any cycle by clearing the link on the decision where it closes.
  const byId = new Map(next.map((d) => [d.id, d]))
  for (const start of next) {
    const seen = new Set<string>()
    let cursor: Decision | undefined = start
    while (cursor?.supersededBy) {
      seen.add(cursor.id)
      const following = byId.get(cursor.supersededBy)
      if (following && seen.has(following.id)) {
        const broken: Decision = { ...cursor, supersededBy: null }
        byId.set(broken.id, broken)
        next = next.map((d) => (d.id === broken.id ? broken : d))
        break
      }
      cursor = following
    }
  }
  return next
}
