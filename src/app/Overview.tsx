import { Link } from 'react-router'
import { ArrowRight, NotebookPen, Plus } from 'lucide-react'
import { DecisionRow } from '../components/DecisionRow'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { Ref } from '../components/Ref'
import { Button, ButtonLink } from '../components/ui/Button'
import { useToast } from '../components/ui/Toast'
import { CATEGORIES } from '../lib/categories'
import { daysAgo, formatDay, relativeDay } from '../lib/dates'
import { usePageTitle } from '../lib/usePageTitle'
import type { Decision } from '../lib/types'
import { useDecisions } from '../store/DecisionsProvider'

function byNewest(a: Decision, b: Decision) {
  return b.decidedOn.localeCompare(a.decidedOn) || b.ref - a.ref
}

function Panel({ title, action, children, className }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  const id = `panel-${title.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <section aria-labelledby={id} className={`overflow-hidden rounded-lg border border-line bg-surface ${className ?? ''}`}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-5">
        <h2 id={id} className="text-sm font-semibold text-ink">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Overview() {
  usePageTitle('Overview')
  const { decisions, restoreSamples } = useDecisions()
  const toast = useToast()

  const total = decisions.length
  const active = decisions.filter((d) => d.status === 'active').length
  const superseded = total - active
  const since = daysAgo(30)
  const recentCount = decisions.filter((d) => d.decidedOn >= since).length
  const newest = [...decisions].sort(byNewest)
  const lastDecision = newest[0]

  const header = (
    <PageHeader
      eyebrow="Tidepool · Demo workspace"
      title="Overview"
      description={
        lastDecision
          ? `What your team has decided, and what still holds. Last decision logged ${relativeDay(lastDecision.decidedOn)}.`
          : 'What your team has decided, and what still holds.'
      }
      actions={
        <ButtonLink to="/app/decisions/new" variant="primary" className="max-lg:hidden">
          <Plus aria-hidden />
          New decision
        </ButtonLink>
      }
    />
  )

  if (total === 0) {
    return (
      <div>
        {header}
        <div className="mt-8 rounded-lg border border-dashed border-line-strong bg-surface/60">
          <EmptyState
            icon={NotebookPen}
            title="Your log is empty"
            actions={
              <>
                <ButtonLink to="/app/decisions/new" variant="primary">
                  <Plus aria-hidden />
                  Log your first decision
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
            Start with a decision your team made recently. A clear title and one honest paragraph about why is enough.
          </EmptyState>
        </div>
      </div>
    )
  }

  const stats = [
    { label: 'Decisions logged', value: total, note: 'All time' },
    { label: 'Active', value: active, note: `${Math.round((active / total) * 100)}% still hold` },
    { label: 'Superseded', value: superseded, note: superseded === 1 ? 'Replaced or reversed once' : 'Replaced or reversed' },
    { label: 'Last 30 days', value: recentCount, note: recentCount === 1 ? 'New decision' : 'New decisions' },
  ]

  const categoryRows = CATEGORIES.map((c) => {
    const inCat = decisions.filter((d) => d.category === c.id)
    return { ...c, total: inCat.length, active: inCat.filter((d) => d.status === 'active').length }
  })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total)
  const maxCategory = Math.max(...categoryRows.map((c) => c.total), 1)

  const recentlySuperseded = decisions
    .filter((d) => d.status === 'superseded')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3)
  const byId = new Map(decisions.map((d) => [d.id, d]))

  return (
    <div>
      {header}

      <dl className="mt-8 grid grid-cols-2 overflow-hidden rounded-lg border border-line bg-surface lg:grid-cols-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={[
              'px-4 py-4 md:px-5 md:py-5',
              i % 2 === 1 ? 'border-l border-line' : '',
              i >= 2 ? 'border-t border-line lg:border-t-0' : '',
              i === 2 ? 'lg:border-l' : '',
            ].join(' ')}
          >
            <dt className="text-[13px] text-ink-2">{s.label}</dt>
            <dd className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">{s.value}</dd>
            <dd className="mt-2 text-xs text-ink-3">{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Panel
          title="Recent decisions"
          className="lg:self-start"
          action={
            <Link to="/app/decisions" className="inline-flex items-center gap-1 rounded text-[13px] font-medium text-moss-700 hover:text-moss-800">
              View all
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          }
        >
          <ul className="divide-y divide-line">
            {newest.slice(0, 6).map((d) => (
              <li key={d.id}>
                <DecisionRow decision={d} showSummary={false} compact />
              </li>
            ))}
          </ul>
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="By category">
            <ul className="px-4 py-3 md:px-5">
              {categoryRows.map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/app/decisions?category=${c.id}`}
                    className="group -mx-2 block rounded-md px-2 py-2 hover:bg-[#fbf9f4]"
                    aria-label={`${c.label}: ${c.total} decisions, ${c.active} active`}
                  >
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className="text-ink group-hover:text-moss-800">{c.label}</span>
                      <span className="font-mono text-xs tabular-nums text-ink-3">
                        {c.active}/{c.total}
                      </span>
                    </div>
                    <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-sunken" aria-hidden>
                      <div className="flex h-full" style={{ width: `${(c.total / maxCategory) * 100}%` }}>
                        <span className="h-full bg-moss-500" style={{ width: `${(c.active / c.total) * 100}%` }} />
                        <span className="h-full bg-line-strong" style={{ width: `${((c.total - c.active) / c.total) * 100}%` }} />
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-xs text-ink-3 md:px-5">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-[2px] bg-moss-500" aria-hidden /> Active
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-[2px] bg-line-strong" aria-hidden /> Superseded
              </span>
            </p>
          </Panel>

          <Panel title="Recently superseded">
            {recentlySuperseded.length === 0 ? (
              <p className="px-4 py-5 text-[13px] leading-relaxed text-ink-3 md:px-5">
                Nothing has been superseded yet. When a decision is replaced, it shows up here with a link to what replaced it.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {recentlySuperseded.map((d) => {
                  const replacement = d.supersededBy ? byId.get(d.supersededBy) : undefined
                  return (
                    <li key={d.id} className="px-4 py-3.5 md:px-5">
                      <Link to={`/app/decisions/${d.id}`} className="block rounded text-[13px] font-medium leading-snug text-ink-2 hover:text-ink">
                        <Ref value={d.ref} className="mr-1.5" />
                        {d.title}
                      </Link>
                      <p className="mt-1 text-xs leading-relaxed text-ink-3">
                        {replacement ? (
                          <>
                            Replaced by{' '}
                            <Link to={`/app/decisions/${replacement.id}`} className="font-medium text-moss-700 underline decoration-moss-200 underline-offset-2 hover:decoration-moss-600">
                              {replacement.title}
                            </Link>
                          </>
                        ) : (
                          <>No replacement linked · decided {formatDay(d.decidedOn)}</>
                        )}
                      </p>
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}
