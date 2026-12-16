import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'
import { ArrowLeft, LayoutGrid, Menu, Plus, RotateCcw, ScrollText, X } from 'lucide-react'
import { LogoMark } from '../components/Logo'
import { Button, ButtonLink } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { useToast } from '../components/ui/Toast'
import { CATEGORIES } from '../lib/categories'
import { cn } from '../lib/cn'
import { useShortcut } from '../lib/useShortcut'
import { useDecisions } from '../store/DecisionsProvider'

function navItemClasses(active: boolean) {
  return cn(
    'group flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors',
    active ? 'bg-surface font-medium text-ink shadow-raised ring-1 ring-line' : 'text-ink-2 hover:bg-sunken hover:text-ink',
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { decisions } = useDecisions()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const [resetOpen, setResetOpen] = useState(false)
  const { restoreSamples, clearAll } = useDecisions()
  const toast = useToast()
  const navigate = useNavigate()

  const onList = pathname === '/app/decisions'
  const activeCategory = onList ? params.get('category') : null

  const counts = new Map<string, number>()
  for (const d of decisions) counts.set(d.category, (counts.get(d.category) ?? 0) + 1)

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-2">
        <span
          aria-hidden
          className="grid size-7 place-items-center rounded-md bg-moss-700 text-[13px] font-semibold text-white"
        >
          T
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-ink">Tidepool</p>
          <p className="text-xs text-ink-3">Demo workspace</p>
        </div>
      </div>

      <ButtonLink to="/app/decisions/new" variant="primary" size="md" className="mt-5 w-full" onClick={onNavigate}>
        <Plus aria-hidden />
        New decision
        <span className="ml-auto hidden font-mono text-[11px] text-white/60 lg:inline" aria-hidden>
          N
        </span>
      </ButtonLink>

      <nav aria-label="Workspace" className="mt-5 flex flex-col gap-0.5">
        <NavLink to="/app" end className={({ isActive }) => navItemClasses(isActive)} onClick={onNavigate}>
          <LayoutGrid className="size-4 text-ink-3" aria-hidden />
          Overview
        </NavLink>
        <NavLink
          to="/app/decisions"
          end
          className={() => navItemClasses(onList && !activeCategory)}
          aria-current={onList && !activeCategory ? 'page' : undefined}
          onClick={onNavigate}
        >
          <ScrollText className="size-4 text-ink-3" aria-hidden />
          All decisions
          <span className="ml-auto font-mono text-xs tabular-nums text-ink-3">{decisions.length}</span>
        </NavLink>
      </nav>

      <nav aria-labelledby="sidebar-categories" className="mt-6">
        <h2 id="sidebar-categories" className="px-2 text-xs font-medium text-ink-3">
          Categories
        </h2>
        <ul className="mt-1.5 flex flex-col gap-0.5">
          {CATEGORIES.map((c) => {
            const active = activeCategory === c.id
            return (
              <li key={c.id}>
                <Link
                  to={`/app/decisions?category=${c.id}`}
                  className={navItemClasses(active)}
                  aria-current={active ? 'page' : undefined}
                  onClick={onNavigate}
                >
                  <span aria-hidden className={cn('ml-1 mr-0.5 size-1.5 rounded-[2px]', active ? 'bg-moss-500' : 'bg-line-strong')} />
                  {c.label}
                  <span className="ml-auto font-mono text-xs tabular-nums text-ink-3">{counts.get(c.id) ?? 0}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-0.5 border-t border-line pt-3">
        <button type="button" className={navItemClasses(false)} onClick={() => setResetOpen(true)}>
          <RotateCcw className="size-4 text-ink-3" aria-hidden />
          Reset demo data
        </button>
        <Link to="/" className={navItemClasses(false)}>
          <ArrowLeft className="size-4 text-ink-3" aria-hidden />
          Back to website
        </Link>
        <p className="px-2 pt-2 text-xs leading-relaxed text-ink-3">Everything is saved in this browser only.</p>
      </div>

      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset demo data"
        description="Choose how to reset this browser’s log. This replaces every decision currently saved here and can’t be undone."
        footer={
          <>
            <Button data-autofocus variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                clearAll()
                setResetOpen(false)
                onNavigate?.()
                navigate('/app')
                toast('Log cleared')
              }}
            >
              Start with an empty log
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                restoreSamples()
                setResetOpen(false)
                onNavigate?.()
                navigate('/app')
                toast('Sample decisions restored')
              }}
            >
              Restore sample decisions
            </Button>
          </>
        }
      />
    </div>
  )
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label="Navigation"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      className="m-0 h-dvh max-h-none w-[min(20rem,calc(100%-3rem))] max-w-none border-r border-line bg-paper p-0 text-ink open:animate-fade-in"
    >
      {open && (
        <div className="flex h-full flex-col px-3 pb-4 pt-3">
          <div className="mb-4 flex items-center justify-between px-1">
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold" onClick={onClose}>
              <LogoMark className="size-5" />
              Decision Log
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="rounded-md p-1.5 text-ink-3 hover:bg-sunken hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <div className="min-h-0 flex-1">
            <SidebarContent onNavigate={onClose} />
          </div>
        </div>
      )}
    </dialog>
  )
}

export function AppLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const firstRender = useRef(true)

  // Move focus to the new page on navigation so keyboard and screen reader users
  // start at the top of the content instead of the link they just activated.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  const goNew = useCallback(() => navigate('/app/decisions/new'), [navigate])
  useShortcut('n', goNew)

  return (
    <div className="min-h-dvh bg-paper">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          mainRef.current?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:text-paper"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-[#f1eee8] lg:block">
        <div className="flex h-full flex-col px-3 pb-4 pt-4">
          <Link to="/" className="mb-6 inline-flex items-center gap-2 self-start rounded-md px-2 text-sm font-semibold">
            <LogoMark className="size-5" />
            Decision Log
          </Link>
          <div className="min-h-0 flex-1">
            <SidebarContent />
          </div>
        </div>
      </aside>

      {/* Mobile / tablet header */}
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-sm lg:hidden">
        <div className="flex h-14 items-center gap-1 px-3 sm:px-5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            aria-expanded={drawerOpen}
            className="-ml-1 rounded-md p-2 text-ink-2 hover:bg-sunken hover:text-ink"
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <nav aria-label="Primary" className="ml-1 flex items-center gap-1">
            <NavLink
              to="/app"
              end
              className={({ isActive }) =>
                cn('rounded-md px-2.5 py-1.5 text-sm', isActive ? 'bg-sunken font-medium text-ink' : 'text-ink-2 hover:text-ink')
              }
            >
              Overview
            </NavLink>
            <NavLink
              to="/app/decisions"
              end
              className={({ isActive }) =>
                cn('rounded-md px-2.5 py-1.5 text-sm', isActive ? 'bg-sunken font-medium text-ink' : 'text-ink-2 hover:text-ink')
              }
            >
              Decisions
            </NavLink>
          </nav>
          <ButtonLink to="/app/decisions/new" variant="primary" size="sm" className="ml-auto" aria-label="New decision">
            <Plus aria-hidden />
            <span className="hidden sm:inline">New decision</span>
          </ButtonLink>
        </div>
      </header>
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <main id="main" ref={mainRef} tabIndex={-1} className="outline-none lg:pl-64">
        <div className="mx-auto w-full max-w-[1120px] px-4 pb-20 pt-6 sm:px-6 sm:pt-8 lg:px-10 lg:pt-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
