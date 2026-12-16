import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../lib/cn'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  children?: ReactNode
  actions?: ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, children, actions, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-14 text-center sm:py-20', className)}>
      <div className="grid size-11 place-items-center rounded-lg border border-line bg-surface text-ink-3 shadow-raised">
        <Icon className="size-5" aria-hidden strokeWidth={1.75} />
      </div>
      <h2 className="mt-4 text-[15px] font-semibold text-ink">{title}</h2>
      {children && <div className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-2">{children}</div>}
      {actions && <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  )
}
