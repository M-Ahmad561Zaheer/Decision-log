import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react'
import { createId } from '../lib/id'
import { canSupersede, sanitizeRelations } from '../lib/relations'
import type { Decision, DecisionInput, DecisionStatus } from '../lib/types'
import { STORAGE_KEY, loadState, parseState, saveState, seedState, type LogState } from './storage'

type Action =
  | { type: 'create'; decision: Decision }
  | { type: 'update'; id: string; input: DecisionInput; at: string }
  | { type: 'remove'; id: string }
  | { type: 'set-status'; id: string; status: DecisionStatus; supersededBy: string | null; at: string }
  | { type: 'replace'; state: LogState }

function clean(input: DecisionInput): DecisionInput {
  return {
    ...input,
    title: input.title.trim(),
    summary: input.summary.trim(),
    rationale: input.rationale.trim(),
    supersededBy: input.status === 'superseded' ? input.supersededBy : null,
  }
}

function reducer(state: LogState, action: Action): LogState {
  switch (action.type) {
    case 'create':
      return {
        decisions: sanitizeRelations([...state.decisions, action.decision]),
        nextRef: Math.max(state.nextRef, action.decision.ref + 1),
      }
    case 'update': {
      const input = clean(action.input)
      if (input.supersededBy && !canSupersede(state.decisions, action.id, input.supersededBy)) {
        input.supersededBy = null
      }
      return {
        ...state,
        decisions: sanitizeRelations(
          state.decisions.map((d) => (d.id === action.id ? { ...d, ...input, updatedAt: action.at } : d)),
        ),
      }
    }
    case 'remove':
      // Removing a decision also clears any "superseded by" link that pointed at it.
      return { ...state, decisions: sanitizeRelations(state.decisions.filter((d) => d.id !== action.id)) }
    case 'set-status': {
      const link =
        action.status === 'superseded' && action.supersededBy && canSupersede(state.decisions, action.id, action.supersededBy)
          ? action.supersededBy
          : null
      return {
        ...state,
        decisions: sanitizeRelations(
          state.decisions.map((d) =>
            d.id === action.id ? { ...d, status: action.status, supersededBy: link, updatedAt: action.at } : d,
          ),
        ),
      }
    }
    case 'replace':
      return action.state
  }
}

interface DecisionsContextValue {
  decisions: Decision[]
  getById: (id: string) => Decision | undefined
  create: (input: DecisionInput) => Decision
  update: (id: string, input: DecisionInput) => void
  remove: (id: string) => void
  setStatus: (id: string, status: DecisionStatus, supersededBy?: string | null) => void
  restoreSamples: () => void
  clearAll: () => void
}

const DecisionsContext = createContext<DecisionsContextValue | null>(null)

export function DecisionsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)
  const stateRef = useRef(state)
  stateRef.current = state

  // Persist every change.
  const skipNextSave = useRef(false)
  useEffect(() => {
    if (skipNextSave.current) {
      skipNextSave.current = false
      return
    }
    saveState(state)
  }, [state])

  // Keep several open tabs in step.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY) return
      const next = parseState(event.newValue)
      if (next) {
        skipNextSave.current = true
        dispatch({ type: 'replace', state: next })
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const create = useCallback((input: DecisionInput) => {
    const now = new Date().toISOString()
    const cleaned = clean(input)
    const decision: Decision = {
      ...cleaned,
      id: createId(),
      ref: stateRef.current.nextRef,
      createdAt: now,
      updatedAt: now,
    }
    dispatch({ type: 'create', decision })
    return decision
  }, [])

  const update = useCallback((id: string, input: DecisionInput) => {
    dispatch({ type: 'update', id, input, at: new Date().toISOString() })
  }, [])

  const remove = useCallback((id: string) => dispatch({ type: 'remove', id }), [])

  const setStatus = useCallback((id: string, status: DecisionStatus, supersededBy: string | null = null) => {
    dispatch({ type: 'set-status', id, status, supersededBy, at: new Date().toISOString() })
  }, [])

  const restoreSamples = useCallback(() => {
    dispatch({ type: 'replace', state: seedState() })
  }, [])

  const clearAll = useCallback(() => {
    dispatch({ type: 'replace', state: { decisions: [], nextRef: stateRef.current.nextRef } })
  }, [])

  const value = useMemo<DecisionsContextValue>(() => {
    const byId = new Map(state.decisions.map((d) => [d.id, d]))
    return {
      decisions: state.decisions,
      getById: (id) => byId.get(id),
      create,
      update,
      remove,
      setStatus,
      restoreSamples,
      clearAll,
    }
  }, [state.decisions, create, update, remove, setStatus, restoreSamples, clearAll])

  return <DecisionsContext.Provider value={value}>{children}</DecisionsContext.Provider>
}

export function useDecisions(): DecisionsContextValue {
  const ctx = useContext(DecisionsContext)
  if (!ctx) throw new Error('useDecisions must be used inside <DecisionsProvider>')
  return ctx
}
