import { Link } from 'react-router'
import { categoryLabel } from '../lib/categories'
import { cn } from '../lib/cn'
import { formatDay } from '../lib/dates'
import type { Decision } from '../lib/types'
import { Highlight } from './Highlight'
import { Ref } from './Ref'
import { StatusBadge } from './StatusBadge'

interface DecisionRowProps {
  decision: Decision
  query?: string
  /** Show the one-line summary under the title. */
  showSummary?: boolean
  /** Rendered as a static row (used in the landing page preview). */
  asStatic?: boolean
  /** Drop the category column (used in narrow panels). */
  compact?: boolean
  className?: string
}

export function DecisionRow({ decision, query = '', showSummary = true, asStatic, compact, className }: DecisionRowProps) {
  const superseded = decision.status === 'superseded'
  const content = (
    <>
      <Ref value={decision.ref} className="hidden pt-px md:block" />
      <div className="min-w-0">
        <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-3 *:whitespace-nowrap md:hidden">
          <Ref value={decision.ref} />
          <span aria-hidden>·</span>
          <span>{categoryLabel(decision.category)}</span>
          <span aria-hidden>·</span>
          <time dateTime={decision.decidedOn}>{formatDay(decision.decidedOn)}</time>
        </div>
        <p
          className={cn(
            'text-[15px] font-medium leading-snug tracking-[-0.005em]',
            superseded ? 'text-ink-2' : 'text-ink',
            !asStatic && 'group-hover:text-moss-800',
          )}
        >
          <Highlight text={decision.title} query={query} />
        </p>
        {showSummary && (
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-3 md:line-clamp-1">
            <Highlight text={decision.summary} query={query} />
          </p>
        )}
      </div>
      {!compact && <span className="hidden pt-px text-[13px] text-ink-2 md:block">{categoryLabel(decision.category)}</span>}
      <time dateTime={decision.decidedOn} className="hidden pt-px text-[13px] tabular-nums text-ink-2 md:block">
        {formatDay(decision.decidedOn)}
      </time>
      <div className="flex justify-start md:justify-end">
        <StatusBadge status={decision.status} />
      </div>
    </>
  )

  const classes = cn(
    'grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 px-4 py-3.5 md:px-5',
    compact
      ? 'md:grid-cols-[4.25rem_minmax(0,1fr)_6.5rem_6.75rem]'
      : 'md:grid-cols-[4.25rem_minmax(0,1fr)_7.5rem_6.5rem_6.75rem]',
    className,
  )

  if (asStatic) return <div className={classes}>{content}</div>
  return (
    <Link
      to={`/app/decisions/${decision.id}`}
      className={cn(classes, 'group transition-colors hover:bg-[#fbf9f4] focus-visible:-outline-offset-2')}
    >
      {content}
    </Link>
  )
}
