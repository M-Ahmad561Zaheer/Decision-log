import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Ref } from '../components/Ref'
import { StatusBadge } from '../components/StatusBadge'
import { categoryLabel } from '../lib/categories'
import { cn } from '../lib/cn'
import { formatDay, toDayString } from '../lib/dates'
import type { Decision } from '../lib/types'
import { SectionLabel, SectionTitle, container } from './shared'

function Marker({ n, className }: { n: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-[5px] border border-moss-500 bg-surface font-mono text-[11px] font-medium text-moss-700',
        className,
      )}
    >
      {n}
    </span>
  )
}

function Annotated({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="relative pl-10 sm:pl-12">
      <Marker n={n} className="absolute left-0 top-0 sm:left-1" />
      {children}
    </div>
  )
}

const NOTES = [
  {
    title: 'What was decided',
    body: 'A title that states the decision itself, plus a few plain sentences on its scope. No templates to fill in, no essay required.',
  },
  {
    title: 'Why',
    body: 'The context, constraints and trade-offs. It’s the first thing people forget, so it’s a required field, not an afterthought.',
  },
  {
    title: 'When',
    body: 'The date it was decided, kept separate from when it was logged and last edited, so late entries don’t rewrite history.',
  },
  {
    title: 'Whether it still holds',
    body: 'Active or superseded. A superseded entry stays in the log and links to whatever replaced it, so the trail is never broken.',
  },
]

export function Anatomy({ decision, replaced }: { decision: Decision; replaced?: Decision }) {
  return (
    <section id="how-it-works" tabIndex={-1} aria-labelledby="anatomy-title" className="border-t border-line">
      <div className={cn(container, 'py-20 sm:py-28')}>
        <div className="max-w-2xl">
          <SectionLabel>How it works</SectionLabel>
          <SectionTitle id="anatomy-title" className="mt-5">
            One entry. Four questions, answered every time.
          </SectionTitle>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-2">
            Every decision in the log has the same shape. Anyone on the team, including the person who joins next year,
            can read one in under a minute.
          </p>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          {/* The entry */}
          <div className="rounded-xl border border-line-strong/80 bg-surface p-5 shadow-[0_1px_2px_rgb(27_26_23/0.05),0_20px_48px_-28px_rgb(27_26_23/0.25)] sm:p-8">
            <div className="flex flex-col gap-7">
              <Annotated n={1}>
                <div className="flex items-center gap-2.5 text-[13px] text-ink-2">
                  <Ref value={decision.ref} className="text-[13px]" />
                  <span aria-hidden className="text-ink-3">·</span>
                  {categoryLabel(decision.category)}
                </div>
                <h3 className="mt-2 font-serif text-[26px] font-medium leading-[1.15] tracking-[-0.015em] sm:text-[30px]">
                  {decision.title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink">{decision.summary}</p>
              </Annotated>

              <Annotated n={2}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">Why</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink">{decision.rationale}</p>
              </Annotated>

              <div className="border-t border-line" />

              <Annotated n={3}>
                <dl className="grid grid-cols-2 gap-4 text-[13px]">
                  <div>
                    <dt className="text-ink-3">Decided</dt>
                    <dd className="mt-0.5 font-medium text-ink">{formatDay(decision.decidedOn)}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-3">Last updated</dt>
                    <dd className="mt-0.5 font-medium text-ink">{formatDay(toDayString(new Date(decision.updatedAt)))}</dd>
                  </div>
                </dl>
              </Annotated>

              <Annotated n={4}>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-[13px] text-ink-3">
                    Status <StatusBadge status={decision.status} />
                  </div>
                  {replaced && (
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-md border border-line bg-paper/70 px-3 py-2.5 text-[13px]">
                      <span className="text-ink-3">Supersedes</span>
                      <Ref value={replaced.ref} />
                      <span className="font-medium text-ink-2 line-through decoration-ink-3/40">{replaced.title}</span>
                      <StatusBadge status="superseded" className="sm:ml-auto" />
                    </div>
                  )}
                </div>
              </Annotated>
            </div>
          </div>

          {/* The notes */}
          <ol className="flex flex-col divide-y divide-line self-center border-y border-line">
            {NOTES.map((note, i) => (
              <li key={note.title} className="flex gap-4 py-5">
                <Marker n={i + 1} className="mt-0.5" />
                <div>
                  <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-ink">{note.title}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{note.body}</p>
                </div>
              </li>
            ))}
            <li className="py-5">
              <p className="flex items-center gap-2 text-[13px] text-ink-3">
                <ArrowRight className="size-3.5" aria-hidden />
                That’s the whole format. It’s meant to be quick to write and quick to read.
              </p>
            </li>
          </ol>
        </div>
      </div>
    </section>
  )
}
