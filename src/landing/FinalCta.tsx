import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '../components/ui/Button'
import { cn } from '../lib/cn'
import { container } from './shared'

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="bg-ink text-paper">
      <div className={cn(container, 'grid gap-10 py-20 sm:py-24 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end')}>
        <div>
          <h2
            id="cta-title"
            className="max-w-3xl font-serif text-[38px] font-normal leading-[1.05] tracking-[-0.025em] sm:text-[56px] lg:text-[64px]"
          >
            Your team is making a decision right now.{' '}
            <em className="italic text-moss-200">Write this one down.</em>
          </h2>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-paper/70">
            Open the demo, read through a real-looking log, then add, edit and supersede decisions of your own.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
          <ButtonLink to="/app" variant="inverse" size="lg">
            Try the demo
            <ArrowRight aria-hidden />
          </ButtonLink>
          <ButtonLink
            to="/app/decisions/new"
            size="lg"
            variant="ghost"
            className="text-paper/80 ring-1 ring-paper/20 hover:bg-paper/10 hover:text-paper"
          >
            Log a decision
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
