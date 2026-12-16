import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ArrowDown, ArrowRight, HardDrive, History, LayoutGrid, ListFilter, Search } from 'lucide-react'
import { Ref } from '../components/Ref'
import { StatusBadge } from '../components/StatusBadge'
import { cn } from '../lib/cn'
import { daysAgo } from '../lib/dates'
import type { Decision } from '../lib/types'
import { SectionLabel, SectionTitle, container } from './shared'

function Cell({
  icon: Icon,
  title,
  children,
  visual,
  className,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
  visual?: ReactNode
  className?: string
}) {
  return (
    <li className={cn('flex flex-col bg-surface p-6 sm:p-8', className)}>
      <Icon className="size-[18px] text-ink-3" strokeWidth={1.75} aria-hidden />
      <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-2">{children}</p>
      {visual && (
        <div aria-hidden className="mt-7 flex flex-1 items-end">
          {visual}
        </div>
      )}
    </li>
  )
}

function MiniEntry({ decision }: { decision: Decision }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-md border border-line bg-paper/60 px-3.5 py-3">
      <div className="flex items-center justify-between gap-2">
        <Ref value={decision.ref} />
        <StatusBadge status={decision.status} />
      </div>
      <p className={cn('text-[13.5px] font-medium leading-snug', decision.status === 'superseded' ? 'text-ink-3' : 'text-ink')}>
        {decision.title}
      </p>
    </div>
  )
}

export function Features({ decisions, before, after }: { decisions: Decision[]; before: Decision; after: Decision }) {
  const active = decisions.filter((d) => d.status === 'active').length
  const since = daysAgo(30)
  const recent = decisions.filter((d) => d.decidedOn >= since).length
  return (
    <section id="features" tabIndex={-1} aria-labelledby="features-title" className="border-t border-line bg-surface/60">
      <div className={cn(container, 'py-20 sm:py-28')}>
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
          <div>
            <SectionLabel>Features</SectionLabel>
            <SectionTitle id="features-title" className="mt-5">
              Small on purpose.
            </SectionTitle>
          </div>
          <p className="max-w-md text-[17px] leading-relaxed text-ink-2 lg:justify-self-end">
            A decision log only works if people actually use it. So it does a handful of things, quickly, and leaves out
            everything else.
          </p>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          <Cell
            icon={History}
            title="Supersede, don’t delete"
            className="md:col-span-2"
            visual={
              <div className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-3">
                <MiniEntry decision={before} />
                <span className="flex items-center justify-center gap-1.5 text-xs text-ink-3">
                  <span className="sm:hidden">replaced by</span>
                  <ArrowDown className="size-3.5 sm:hidden" />
                  <ArrowRight className="hidden size-3.5 sm:block" />
                </span>
                <MiniEntry decision={after} />
              </div>
            }
          >
            When a decision changes, log the new one and mark the old one superseded. The original reasoning stays
            readable, linked to what replaced it, so you can see how you got here.
          </Cell>

          <Cell
            icon={Search}
            title="Find it in seconds"
            visual={
              <div className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-[13px]">
                <span className="flex items-center gap-2 text-ink">
                  <Search className="size-3.5 text-ink-3" />
                  pricing
                  <span className="ml-auto text-xs text-ink-3">2 results</span>
                </span>
              </div>
            }
          >
            Search titles, reasoning and references like DL-011. Press <span className="kbd">/</span> from anywhere in the
            list.
          </Cell>

          <Cell
            icon={ListFilter}
            title="Filter by status and category"
            visual={
              <div className="flex flex-wrap gap-1.5 text-[12px]">
                {['Active', 'Engineering', 'Go-to-market'].map((t, i) => (
                  <span
                    key={t}
                    className={cn(
                      'rounded-[5px] border px-2 py-1',
                      i === 0 ? 'border-moss-200 bg-moss-50 text-moss-700' : 'border-line-strong bg-surface text-ink-2',
                    )}
                  >
                    {t}
                  </span>
                ))}
              </div>
            }
          >
            Narrow the log to what still holds, or to one part of the business. Filters live in the URL, so a filtered view
            can be shared.
          </Cell>

          <Cell
            icon={LayoutGrid}
            title="An honest overview"
            visual={
              <dl className="grid w-full grid-cols-3 divide-x divide-line rounded-md border border-line bg-surface text-center">
                {[
                  ['Active', active],
                  ['Superseded', decisions.length - active],
                  ['Last 30 days', recent],
                ].map(([label, value]) => (
                  <div key={label} className="px-2 py-2.5">
                    <dd className="text-lg font-semibold tabular-nums text-ink">{value}</dd>
                    <dt className="text-[11px] text-ink-3">{label}</dt>
                  </div>
                ))}
              </dl>
            }
          >
            How many decisions still hold, what was replaced recently and where most decisions are being made.
          </Cell>

          <Cell icon={HardDrive} title="No account, no setup">
            The demo runs entirely in your browser and saves to local storage. Nothing is sent anywhere, and you can reset it
            to the sample data at any time.
          </Cell>
        </ul>
      </div>
    </section>
  )
}
