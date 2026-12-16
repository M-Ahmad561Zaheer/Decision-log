import { Link } from 'react-router'
import { LogoMark } from '../components/Logo'
import { cn } from '../lib/cn'
import { container } from './shared'

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className={cn(container, 'flex flex-col gap-6 py-10 text-[13px] text-ink-3 sm:flex-row sm:items-center sm:justify-between')}>
        <div className="flex items-center gap-3">
          <LogoMark className="size-5" />
          <p>Decision Log. A product demo; your data stays in your browser.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex gap-5">
            <li>
              <Link to="/app" className="rounded hover:text-ink">
                Demo
              </Link>
            </li>
            <li>
              <Link to="/app/decisions" className="rounded hover:text-ink">
                All decisions
              </Link>
            </li>
            <li>
              <button
                type="button"
                className="rounded hover:text-ink"
                onClick={() => {
                  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
                  document.querySelector<HTMLElement>('#hero-title')?.focus({ preventScroll: true })
                }}
              >
                Back to top
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}
