import { cn } from '../lib/cn'
import { STATUS_LABELS } from '../lib/categories'
import type { DecisionStatus } from '../lib/types'

export function StatusBadge({ status, className }: { status: DecisionStatus; className?: string }) {
  const active = status === 'active'
  return (
    <span
      className={cn(
        'inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-[5px] border px-1.5 text-xs font-medium leading-none',
        active ? 'border-moss-200 bg-moss-50 text-moss-700' : 'border-line bg-sunken/70 text-ink-3',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn('size-1.5 rounded-full', active ? 'bg-moss-500' : 'border border-ink-3/70 bg-transparent')}
      />
      {STATUS_LABELS[status]}
    </span>
  )
}
