import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { NotebookPen, Plus, Search, SearchX, X } from 'lucide-react'
import { DecisionRow } from '../components/DecisionRow'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { Button, ButtonLink } from '../components/ui/Button'
import { SelectInput, controlClasses } from '../components/ui/Field'
import { useToast } from '../components/ui/Toast'
import { CATEGORIES, categoryLabel, formatRef, isCategory, isStatus } from '../lib/categories'
import { cn } from '../lib/cn'
import { formatMonth } from '../lib/dates'
import { usePageTitle } from '../lib/usePageTitle'
import { useShortcut } from '../lib/useShortcut'
import type { Decision, DecisionStatus } from '../lib/types'
import { useDecisions } from '../store/DecisionsProvider'

type StatusFilter = DecisionStatus | 'all'

function matches(decision: Decision, query: string): boolean {
  if (!query) return true
  const haystack = [decision.title, decision.summary, decision.rationale, formatRef(decision.ref), categoryLabel(decision.category)]
    .join('\n')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term))
}

export function DecisionsList() {
  const { decisions, restoreSamples } = useDecisions()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const searchRef = useRef<HTMLInputElement>(null)

  const urlQuery = params.get('q') ?? ''
  // The input keeps its own state: URL updates land asynchronously (router
  // navigations run in a transition), and binding the input straight to the URL
  // drops keystrokes when typing quickly. The URL still mirrors the query so
  // filtered views survive refresh and can be shared.
  const [query, setQuery] = useState(urlQuery)
  const pushedQuery = useRef<string | null>(null)
  useEffect(() => {
    if (pushedQuery.current !== null) {
      if (urlQuery === pushedQuery.current) pushedQuery.current = null
      return
    }
    setQuery(urlQuery) // changed from elsewhere, e.g. a sidebar link
  }, [urlQuery])
  const rawStatus = params.get('status')
  const status: StatusFilter = isStatus(rawStatus) ? rawStatus : 'all'
  const rawCategory = params.get('category')
  const category = isCategory(rawCategory) ? rawCategory : 'all'

  usePageTitle(category !== 'all' ? `${categoryLabel(category)} decisions` : 'Decisions')

  const focusSearch = useCallback(() => searchRef.current?.focus(), [])
  useShortcut('/', focusSearch)

  const setParam = (key: string, value: string | null) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value === null || value === '' || value === 'all') next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )
  }

  const updateQuery = (value: string) => {
    setQuery(value)
    pushedQuery.current = value
    setParam('q', value)
  }

  const clearFilters = () => {
    setQuery('')
    pushedQuery.current = ''
    setParams(new URLSearchParams(), { replace: true })
    searchRef.current?.focus()
  }

  // Counts for the status control reflect the search and category, but not the status itself.
  const base = useMemo(
    () => decisions.filter((d) => (category === 'all' || d.category === category) && matches(d, query.trim())),
    [decisions, category, query],
  )
  const filtered = useMemo(
    () =>
      base
        .filter((d) => status === 'all' || d.status === status)
        .sort((a, b) => b.decidedOn.localeCompare(a.decidedOn) || b.ref - a.ref),
    [base, status],
  )

  const groups = useMemo(() => {
    const out: { month: string; items: Decision[] }[] = []
    for (const d of filtered) {
      const month = formatMonth(d.decidedOn)
      const last = out[out.length - 1]
      if (last && last.month === month) last.items.push(d)
      else out.push({ month, items: [d] })
    }
    return out
  }, [filtered])

  const hasFilters = query.trim() !== '' || status !== 'all' || category !== 'all'
  const statusOptions: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: base.length },
    { value: 'active', label: 'Active', count: base.filter((d) => d.status === 'active').length },
    { value: 'superseded', label: 'Superseded', count: base.filter((d) => d.status === 'superseded').length },
  ]

  return (
    <div>
      <PageHeader
        title={category !== 'all' ? `${categoryLabel(category)} decisions` : 'Decisions'}
        description={
          decisions.length === 0
            ? 'Nothing logged yet.'
            : `${decisions.length} ${decisions.length === 1 ? 'decision' : 'decisions'} logged, newest first.`
        }
        actions={
          <ButtonLink to="/app/decisions/new" variant="primary" className="max-lg:hidden">
            <Plus aria-hidden />
            New decision
          </ButtonLink>
        }
      />

      {decisions.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-line-strong bg-surface/60">
          <EmptyState
            icon={NotebookPen}
            title="No decisions yet"
            actions={
              <>
                <ButtonLink to="/app/decisions/new" variant="primary">
                  <Plus aria-hidden />
                  Log a decision
                </ButtonLink>
                <Button
                  variant="secondary"
                  onClick={() => {
                    restoreSamples()
                    toast('Sample decisions restored')
                  }}
                >
                  Load sample decisions
                </Button>
              </>
            }
          >
            Every entry answers four questions: what was decided, why, when, and whether it still holds.
          </EmptyState>
        </div>
      ) : (
        <>
          <div role="search" className="mt-7 flex flex-col gap-3 md:flex-row md:items-center" aria-label="Filter decisions">
            <div className="relative md:max-w-sm md:flex-1">
              <label htmlFor="decision-search" className="sr-only">
                Search decisions
              </label>
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
              <input
                id="decision-search"
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => updateQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) {
                    e.preventDefault()
                    updateQuery('')
                  }
                }}
                placeholder="Search titles, reasons, DL-012…"
                autoComplete="off"
                className={cn(controlClasses, 'h-10 pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden')}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    updateQuery('')
                    searchRef.current?.focus()
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-3 hover:bg-sunken hover:text-ink"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              ) : (
                <span className="kbd pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 md:inline-flex" aria-hidden>
                  /
                </span>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center md:ml-auto">
              <fieldset className="flex h-10 rounded-md border border-line-strong bg-sunken/60 p-0.5">
                <legend className="sr-only">Status</legend>
                {statusOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={cn(
                      'relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[5px] px-3 text-[13px] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-moss-600',
                      status === opt.value ? 'bg-surface font-medium text-ink shadow-raised' : 'text-ink-2 hover:text-ink',
                    )}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={opt.value}
                      checked={status === opt.value}
                      onChange={() => setParam('status', opt.value)}
                      className="sr-only"
                    />
                    {opt.label}
                    <span className="font-mono text-[11px] tabular-nums text-ink-3">{opt.count}</span>
                  </label>
                ))}
              </fieldset>

              <div className="sm:w-48">
                <label htmlFor="category-filter" className="sr-only">
                  Category
                </label>
                <SelectInput id="category-filter" value={category} onChange={(e) => setParam('category', e.target.value)}>
                  <option value="all">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </SelectInput>
              </div>
            </div>
          </div>

          <div className="mt-4 flex min-h-6 items-center justify-between gap-3 text-[13px] text-ink-3">
            <p aria-live="polite">
              {hasFilters
                ? `Showing ${filtered.length} of ${decisions.length} ${decisions.length === 1 ? 'decision' : 'decisions'}`
                : `${filtered.length} ${filtered.length === 1 ? 'decision' : 'decisions'}`}
            </p>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="rounded font-medium text-moss-700 hover:text-moss-800">
                Clear filters
              </button>
            )}
          </div>

          <div className="mt-2 overflow-hidden rounded-lg border border-line bg-surface">
            {filtered.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No decisions match"
                actions={
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear filters
                  </Button>
                }
              >
                {query.trim() ? (
                  <>
                    Nothing matches “{query.trim()}”
                    {category !== 'all' && ` in ${categoryLabel(category)}`}
                    {status !== 'all' && ` with status ${status}`}. Try fewer words, or search for a reference like DL-004.
                  </>
                ) : (
                  'No decisions have this combination of status and category yet.'
                )}
              </EmptyState>
            ) : (
              <>
                <div
                  aria-hidden
                  className="hidden grid-cols-[4.25rem_minmax(0,1fr)_7.5rem_6.5rem_6.75rem] gap-x-4 border-b border-line bg-[#faf8f3] px-5 py-2 text-xs font-medium text-ink-3 md:grid"
                >
                  <span>Ref</span>
                  <span>Decision</span>
                  <span>Category</span>
                  <span>Decided</span>
                  <span className="text-right">Status</span>
                </div>
                {groups.map((group) => (
                  <section key={group.month} aria-label={group.month}>
                    <h2 className="border-b border-line bg-[#faf8f3] px-4 py-1.5 text-xs font-medium text-ink-2 md:px-5">
                      {group.month}
                    </h2>
                    <ul className="divide-y divide-line">
                      {group.items.map((d) => (
                        <li key={d.id}>
                          <DecisionRow decision={d} query={query.trim()} />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
