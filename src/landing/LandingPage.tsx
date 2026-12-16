import { useMemo } from 'react'
import { createSeedDecisions } from '../data/seed'
import { usePageTitle } from '../lib/usePageTitle'
import { Anatomy } from './Anatomy'
import { Features } from './Features'
import { FinalCta } from './FinalCta'
import { Footer } from './Footer'
import { Hero } from './Hero'
import { Nav } from './Nav'
import { Problem } from './Problem'

export function LandingPage() {
  usePageTitle('')
  // The marketing page always shows the pristine sample log, not whatever a visitor
  // has done to their own copy in the demo.
  const decisions = useMemo(() => createSeedDecisions(), [])
  const byTitle = (fragment: string) => decisions.find((d) => d.title.includes(fragment))!
  const flyio = byTitle('Fly.io')
  const heroku = byTitle('Heroku for')
  const seatPricing = byTitle('per practitioner seat')
  const flatPricing = byTitle('flat per-clinic')

  return (
    <div className="min-h-dvh bg-paper">
      <a
        href="#hero-title"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('hero-title')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero decisions={decisions} />
        <Problem />
        <Anatomy decision={flyio} replaced={heroku} />
        <Features decisions={decisions} before={seatPricing} after={flatPricing} />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}
