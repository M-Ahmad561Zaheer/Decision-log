import { ArrowRight } from 'lucide-react'
import { ButtonLink } from '../components/ui/Button'
import { cn } from '../lib/cn'
import type { Decision } from '../lib/types'
import { ProductPreview } from './ProductPreview'
import { container, scrollToSection } from './shared'

export function Hero({ decisions }: { decisions: Decision[] }) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* Faint ledger rules: the page itself is a log. Faded out top and bottom. */}
      <div
        aria-hidden
        className="ledger-rules pointer-events-none absolute inset-x-0 top-0 h-[640px] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_55%,transparent)]"
      />

      <div className={cn(container, 'relative pb-16 pt-14 sm:pt-20 lg:pb-24 lg:pt-28')}>
        <div className="max-w-[54rem]">
          <p className="flex flex-col gap-x-3 gap-y-1.5 font-mono text-xs text-ink-3 sm:flex-row sm:items-center">
            <span className="inline-flex items-center gap-1.5 text-moss-700">
              <span aria-hidden className="size-1.5 rounded-full bg-moss-500" />
              Decision Log
            </span>
            <span aria-hidden className="hidden h-3 w-px bg-line-strong sm:block" />
            <span>For founders, product managers and engineering teams</span>
          </p>

          <h1
            id="hero-title"
            tabIndex={-1}
            className="mt-6 font-serif text-[46px] font-normal leading-[1.02] tracking-[-0.03em] text-ink sm:text-[68px] lg:text-[88px]"
          >
            Every important decision has a story.{' '}
            <em className="whitespace-nowrap italic text-moss-700">Don’t lose it.</em>
          </h1>

          <p className="mt-7 max-w-[36rem] text-[17px] leading-relaxed text-ink-2 sm:text-lg">
            Decision Log is a shared record of what your team decided, why, and whether it still holds. When someone asks
            “why do we do it this way?” months from now, the answer takes seconds to find, not an afternoon of scrolling
            through old threads.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <ButtonLink to="/app" variant="primary" size="lg">
              Try the demo
              <ArrowRight aria-hidden />
            </ButtonLink>
            <a
              href="#how-it-works"
              onClick={(e) => scrollToSection(e, 'how-it-works')}
              className="inline-flex h-11 items-center justify-center rounded-md px-3 text-[15px] font-medium text-ink-2 underline decoration-line-strong underline-offset-[6px] transition-colors hover:text-ink hover:decoration-ink-3"
            >
              See how an entry works
            </a>
          </div>
          <p className="mt-4 text-[13px] text-ink-3">No sign-up. Opens with sample data and saves to your browser.</p>
        </div>
      </div>

      <div className={cn(container, 'relative pb-20 lg:pb-28')}>
        <ProductPreview decisions={decisions} />
      </div>
    </section>
  )
}
