export type DecisionStatus = 'active' | 'superseded'

export type CategoryId =
  | 'product'
  | 'engineering'
  | 'design'
  | 'go-to-market'
  | 'operations'
  | 'people'

export interface Decision {
  /** Stable, unique identifier. Never changes and is never reused. */
  id: string
  /** Human-friendly sequential reference, shown as DL-007. Never reused. */
  ref: number
  title: string
  category: CategoryId
  /** What was decided. */
  summary: string
  /** Why it was decided. */
  rationale: string
  /** Calendar date the decision was made, YYYY-MM-DD. */
  decidedOn: string
  status: DecisionStatus
  /** Id of the decision that replaced this one. Only set when superseded. */
  supersededBy: string | null
  /** ISO timestamps. */
  createdAt: string
  updatedAt: string
}

/** The fields a person edits in the form. */
export interface DecisionInput {
  title: string
  category: CategoryId
  summary: string
  rationale: string
  decidedOn: string
  status: DecisionStatus
  supersededBy: string | null
}
