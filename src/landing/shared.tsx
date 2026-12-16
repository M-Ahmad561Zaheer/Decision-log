import type { MouseEvent, ReactNode } from 'react'
import { cn } from '../lib/cn'

export const container = 'mx-auto w-full max-w-[1160px] px-5 sm:px-8'

/**
 * In-page navigation. The app uses HashRouter, so a plain href="#features" would be
 * read as a route. Scroll and move focus to the section instead.
 */
export function scrollToSection(event: MouseEvent, id: string) {
  event.preventDefault()
  const target = document.getElementById(id)
  if (!target) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  target.focus({ preventScroll: true })
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-ink-3', className)}>
      <span aria-hidden className="h-px w-6 bg-ink-3/50" />
      {children}
    </p>
  )
}

export function SectionTitle({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <h2
      id={id}
      className={cn(
        'font-serif text-[34px] font-normal leading-[1.08] tracking-[-0.02em] text-ink sm:text-[44px] lg:text-[52px]',
        className,
      )}
    >
      {children}
    </h2>
  )
}
