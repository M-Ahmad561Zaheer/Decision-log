import { ArrowRight, LayoutGrid, Plus, ScrollText, Search } from 'lucide-react'
import { DecisionRow } from '../components/DecisionRow'
import { Ref } from '../components/Ref'
import { StatusBadge } from '../components/StatusBadge'
import { CATEGORIES, categoryLabel } from '../lib/categories'
import { cn } from '../lib/cn'
import { formatDay } from '../lib/dates'
import type { Decision } from '../lib/types'

/**
 * A static rendering of the real app, built from the same components and sample
 * data as the demo, so the preview can never drift from the product.
 */
export function ProductPreview({ decisions }: { decisions: Decision[] }) {
  const newest = [...decisions].sort((a, b) => b.decidedOn.localeCompare(a.decidedOn)).slice(0, 6)
  const selected = newest.find((d) => decisions.some((o) => o.supersededBy === d.id)) ?? newest[0]
  const replaced = decisions.find((d) => d.supersededBy === selected.id)
  const counts = new Map<string, number>()
  for (const d of decisions) counts.set(d.category, (counts.get(d.category) ?? 0) + 1)
  const active = decisions.filter((d) => d.status === 'active').length

  return (
    <figure>
      <div
        role="img"
        aria-label={`Preview of the Decision Log app: a list of ${decisions.length} team decisions with their category, date and status, and one decision open showing what was decided, why, and which earlier decision it replaced.`}
        className="overflow-hidden rounded-xl border border-line-strong/80 bg-surface shadow-[0_1px_2px_rgb(27_26_23/0.05),0_24px_60px_-28px_rgb(27_26_23/0.28)]"
      >
        <div aria-hidden className="pointer-events-none flex select-none text-left">
          {/* Sidebar */}
          <div className="hidden w-48 shrink-0 flex-col border-r border-line bg-[#f1eee8] p-3 md:flex">
            <div className="flex items-center gap-2 px-1.5">
              <span className="grid size-6 place-items-center rounded bg-moss-700 text-[11px] font-semibold text-white">T</span>
              <span className="text-[13px] font-semibold">Tidepool</span>
            </div>
            <span className="mt-4 flex h-8 items-center gap-1.5 rounded-md bg-moss-700 px-2.5 text-[12px] font-medium text-white">
              <Plus className="size-3.5" /> New decision
            </span>
            <div className="mt-4 flex flex-col gap-0.5 text-[12px]">
              <span className="flex h-7 items-center gap-2 rounded px-1.5 text-ink-2">
                <LayoutGrid className="size-3.5 text-ink-3" /> Overview
              </span>
              <span className="flex h-7 items-center gap-2 rounded bg-surface px-1.5 font-medium shadow-raised ring-1 ring-line">
                <ScrollText className="size-3.5 text-ink-3" /> All decisions
                <span className="ml-auto font-mono text-[10px] text-ink-3">{decisions.length}</span>
              </span>
            </div>
            <p className="mt-5 px-1.5 text-[11px] text-ink-3">Categories</p>
            <div className="mt-1 flex flex-col gap-0.5 text-[12px] text-ink-2">
              {CATEGORIES.map((c) => (
                <span key={c.id} className="flex h-7 items-center gap-2 px-1.5">
                  <span className="ml-0.5 size-1.5 rounded-[2px] bg-line-strong" />
                  {c.label}
                  <span className="ml-auto font-mono text-[10px] text-ink-3">{counts.get(c.id) ?? 0}</span>
                </span>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="min-w-0 flex-1">
            <div className="flex items-end justify-between gap-4 px-4 pb-4 pt-5 md:px-5">
              <div>
                <p className="text-[17px] font-semibold tracking-[-0.01em]">Decisions</p>
                <p className="mt-0.5 text-[12px] text-ink-3">{decisions.length} logged, newest first</p>
              </div>
            </div>
            <div className="flex items-center gap-2 border-y border-line bg-[#faf8f3] px-4 py-2.5 md:px-5">
              <span className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-md border border-line-strong bg-surface px-2.5 text-[12px] text-ink-3 sm:max-w-56">
                <Search className="size-3.5 shrink-0" />
                <span className="truncate">Search titles, reasons…</span>
                <span className="kbd ml-auto">/</span>
              </span>
              <span className="ml-auto hidden h-8 items-center rounded-md border border-line-strong bg-sunken/60 p-0.5 text-[12px] sm:flex">
                <span className="flex h-full items-center gap-1 rounded-[5px] bg-surface px-2.5 font-medium shadow-raised">
                  All <span className="font-mono text-[10px] text-ink-3">{decisions.length}</span>
                </span>
                <span className="flex h-full items-center gap-1 px-2.5 text-ink-2">
                  Active <span className="font-mono text-[10px] text-ink-3">{active}</span>
                </span>
                <span className="flex h-full items-center gap-1 px-2.5 text-ink-2">
                  Superseded <span className="font-mono text-[10px] text-ink-3">{decisions.length - active}</span>
                </span>
              </span>
            </div>
            <ul className="divide-y divide-line">
              {newest.map((d) => (
                <li key={d.id} className={cn('relative', d.id === selected.id && 'bg-moss-50/70')}>
                  {d.id === selected.id && <span className="absolute inset-y-0 left-0 w-0.5 bg-moss-500" />}
                  <DecisionRow decision={d} asStatic compact showSummary={false} className="md:py-3" />
                </li>
              ))}
            </ul>
          </div>

          {/* Detail */}
          <div className="hidden w-[19rem] shrink-0 border-l border-line bg-surface p-5 xl:block">
            <div className="flex items-center gap-2">
              <Ref value={selected.ref} />
              <StatusBadge status={selected.status} />
              <span className="text-[12px] text-ink-2">{categoryLabel(selected.category)}</span>
            </div>
            <p className="mt-3 font-serif text-[22px] font-medium leading-[1.2] tracking-[-0.01em]">{selected.title}</p>
            <p className="mt-2 text-[12px] text-ink-3">Decided on {formatDay(selected.decidedOn)}</p>
            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-3">What we decided</p>
            <p className="mt-1.5 line-clamp-4 text-[12.5px] leading-relaxed text-ink">{selected.summary}</p>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-3">Why</p>
            <p className="mt-1.5 line-clamp-5 text-[12.5px] leading-relaxed text-ink">{selected.rationale}</p>
            {replaced && (
              <>
                <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-3">Supersedes</p>
                <span className="mt-1.5 flex items-start gap-2 rounded-md border border-line px-2.5 py-2">
                  <Ref value={replaced.ref} className="text-[11px]" />
                  <span className="text-[12px] font-medium leading-snug text-ink-2">{replaced.title}</span>
                  <ArrowRight className="ml-auto mt-0.5 size-3 shrink-0 text-ink-3" />
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-[13px] text-ink-3">
        The demo workspace: the log of Tidepool, a fictional four-person team building clinic scheduling software.
      </figcaption>
    </figure>
  )
}
