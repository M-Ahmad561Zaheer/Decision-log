import { cn } from '../lib/cn'
import { formatRef } from '../lib/categories'

/** Monospace decision reference, e.g. DL-007. */
export function Ref({ value, className }: { value: number; className?: string }) {
  return <span className={cn('font-mono text-xs tabular-nums tracking-tight text-ink-3', className)}>{formatRef(value)}</span>
}
