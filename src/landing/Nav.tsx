import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Logo } from '../components/Logo'
import { ButtonLink } from '../components/ui/Button'
import { cn } from '../lib/cn'
import { container, scrollToSection } from './shared'

const LINKS = [
  { id: 'problem', label: 'Why it matters' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'features', label: 'Features' },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-colors duration-200',
        scrolled ? 'border-line bg-paper/90 backdrop-blur-md' : 'border-transparent bg-paper',
      )}
    >
      <div className={cn(container, 'flex h-16 items-center gap-8')}>
        <Link to="/" className="rounded-md" aria-label="Decision Log home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={(e) => scrollToSection(e, link.id)}
                  className="rounded-md px-3 py-2 text-sm text-ink-2 transition-colors hover:text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ButtonLink to="/app" variant="primary" size="md">
            Try demo
            <ArrowRight aria-hidden />
          </ButtonLink>
        </div>
      </div>
    </header>
  )
}
