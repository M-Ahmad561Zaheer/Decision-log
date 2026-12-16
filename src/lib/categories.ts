import type { CategoryId, DecisionStatus } from './types'

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'product', label: 'Product' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'design', label: 'Design' },
  { id: 'go-to-market', label: 'Go-to-market' },
  { id: 'operations', label: 'Operations' },
  { id: 'people', label: 'People' },
]

const LABELS = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])) as Record<CategoryId, string>

export function categoryLabel(id: CategoryId): string {
  return LABELS[id] ?? id
}

export function isCategory(value: unknown): value is CategoryId {
  return typeof value === 'string' && value in LABELS
}

export const STATUS_LABELS: Record<DecisionStatus, string> = {
  active: 'Active',
  superseded: 'Superseded',
}

export function isStatus(value: unknown): value is DecisionStatus {
  return value === 'active' || value === 'superseded'
}

export function formatRef(ref: number): string {
  return `DL-${String(ref).padStart(3, '0')}`
}
