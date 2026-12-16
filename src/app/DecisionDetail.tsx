import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, ArrowRight, CircleCheck, History, Pencil, Trash2 } from 'lucide-react'
import { Ref } from '../components/Ref'
import { StatusBadge } from '../components/StatusBadge'
import { Button, ButtonLink } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { Field, SelectInput } from '../components/ui/Field'
import { useToast } from '../components/ui/Toast'
import { categoryLabel, formatRef } from '../lib/categories'
import { formatDay, formatStamp, relativeDay } from '../lib/dates'
import { replacementCandidates, supersededByThis } from '../lib/relations'
import { usePageTitle } from '../lib/usePageTitle'
import type { Decision } from '../lib/types'
import { useDecisions } from '../store/DecisionsProvider'
import { NotFound } from './NotFound'

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 py-2.5 text-[13px] lg:grid-cols-1 lg:gap-1">
      <dt className="text-ink-3">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  )
}

function LinkedDecision({ decision }: { decision: Decision }) {
  return (
    <Link
      to={`/app/decisions/${decision.id}`}
      className="group flex items-start gap-2 rounded-md border border-line bg-surface px-3 py-2.5 transition-colors hover:border-line-strong hover:bg-white"
    >
      <Ref value={decision.ref} className="pt-0.5" />
      <span className="min-w-0 flex-1 text-[13px] font-medium leading-snug text-ink group-hover:text-moss-800">{decision.title}</span>
      <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-ink-3 group-hover:text-moss-700" aria-hidden />
    </Link>
  )
}

export function DecisionDetail() {
  const { id = '' } = useParams()
  const { decisions, getById, setStatus, remove } = useDecisions()
  const navigate = useNavigate()
  const toast = useToast()
  const decision = getById(id)

  const [supersedeOpen, setSupersedeOpen] = useState(false)
  const [replacementId, setReplacementId] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)

  usePageTitle(decision ? `${formatRef(decision.ref)} ${decision.title}` : 'Decision not found')

  if (!decision) {
    return (
      <NotFound
        title="Decision not found"
        message="It may have been deleted, or the link is from another browser. Decisions are saved per browser in this demo."
      />
    )
  }

  const replacement = decision.supersededBy ? getById(decision.supersededBy) : undefined
  const replaces = supersededByThis(decisions, decision.id)
  const candidates = replacementCandidates(decisions, decision.id)
  const superseded = decision.status === 'superseded'

  function openSupersede() {
    setReplacementId('')
    setSupersedeOpen(true)
  }

  function confirmSupersede() {
    setStatus(decision!.id, 'superseded', replacementId || null)
    setSupersedeOpen(false)
    toast(`${formatRef(decision!.ref)} marked as superseded`)
  }

  function reactivate() {
    setStatus(decision!.id, 'active')
    toast(`${formatRef(decision!.ref)} is active again`)
  }

  function confirmDelete() {
    const ref = formatRef(decision!.ref)
    remove(decision!.id)
    setDeleteOpen(false)
    navigate('/app/decisions', { replace: true })
    toast(`${ref} deleted`)
  }

  return (
    <article>
      <Link
        to="/app/decisions"
        className="inline-flex items-center gap-1.5 rounded text-[13px] text-ink-3 transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        All decisions
      </Link>

      <header className="mt-5 border-b border-line pb-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Ref value={decision.ref} className="text-[13px]" />
          <StatusBadge status={decision.status} />
          <Link
            to={`/app/decisions?category=${decision.category}`}
            className="rounded text-[13px] text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink hover:decoration-ink-3"
          >
            {categoryLabel(decision.category)}
          </Link>
        </div>
        <h1 className="mt-3 max-w-3xl font-serif text-[30px] font-medium leading-[1.15] tracking-[-0.015em] text-ink sm:text-[38px]">
          {decision.title}
        </h1>
        <p className="mt-3 text-sm text-ink-2">
          Decided on <time dateTime={decision.decidedOn}>{formatDay(decision.decidedOn)}</time>
          <span className="text-ink-3"> · {relativeDay(decision.decidedOn)}</span>
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <ButtonLink to={`/app/decisions/${decision.id}/edit`} variant="secondary">
            <Pencil aria-hidden />
            Edit
          </ButtonLink>
          {superseded ? (
            <Button variant="secondary" onClick={reactivate}>
              <CircleCheck aria-hidden />
              Mark as active
            </Button>
          ) : (
            <Button variant="secondary" onClick={openSupersede}>
              <History aria-hidden />
              Mark as superseded
            </Button>
          )}
          <Button variant="ghost" className="text-danger hover:bg-danger-50 hover:text-danger-700" onClick={() => setDeleteOpen(true)}>
            <Trash2 aria-hidden />
            Delete
          </Button>
        </div>
      </header>

      {superseded && (
        <div className="mt-7 rounded-lg border border-line bg-sunken/60 px-4 py-3.5 text-sm leading-relaxed text-ink-2 sm:px-5" role="note">
          <p className="font-medium text-ink">This decision no longer holds.</p>
          {replacement ? (
            <div className="mt-2.5">
              <p className="mb-2 text-[13px]">It was replaced by:</p>
              <LinkedDecision decision={replacement} />
            </div>
          ) : (
            <p className="mt-1 text-[13px]">
              It was reversed without a linked replacement. Keep it here so the reasoning isn’t lost.{' '}
              <Link to={`/app/decisions/${decision.id}/edit`} className="font-medium text-moss-700 underline decoration-moss-200 underline-offset-2 hover:decoration-moss-600">
                Link a replacement
              </Link>
            </p>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-14">
        <div className="max-w-[68ch]">
          <section aria-labelledby="what-heading">
            <h2 id="what-heading" className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-3">
              What we decided
            </h2>
            <p className="mt-3 whitespace-pre-line text-[16px] leading-[1.7] text-ink">{decision.summary}</p>
          </section>
          <section aria-labelledby="why-heading" className="mt-9 border-t border-line pt-8">
            <h2 id="why-heading" className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-3">
              Why
            </h2>
            <p className="mt-3 whitespace-pre-line text-[16px] leading-[1.7] text-ink">{decision.rationale}</p>
          </section>

          {replaces.length > 0 && (
            <section aria-labelledby="supersedes-heading" className="mt-9 border-t border-line pt-8">
              <h2 id="supersedes-heading" className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-3">
                Supersedes
              </h2>
              <ul className="mt-3 flex flex-col gap-2">
                {replaces.map((d) => (
                  <li key={d.id}>
                    <LinkedDecision decision={d} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside aria-label="Details" className="lg:border-l lg:border-line lg:pl-8">
          <dl className="divide-y divide-line border-y border-line lg:border-y-0">
            <MetaRow label="Reference">
              <span className="font-mono text-[13px]">{formatRef(decision.ref)}</span>
            </MetaRow>
            <MetaRow label="Status">
              <StatusBadge status={decision.status} />
            </MetaRow>
            <MetaRow label="Category">{categoryLabel(decision.category)}</MetaRow>
            <MetaRow label="Decided">{formatDay(decision.decidedOn)}</MetaRow>
            <MetaRow label="Logged">
              <time dateTime={decision.createdAt}>{formatStamp(decision.createdAt)}</time>
            </MetaRow>
            <MetaRow label="Last updated">
              <time dateTime={decision.updatedAt}>{formatStamp(decision.updatedAt)}</time>
            </MetaRow>
            <MetaRow label="ID">
              <span className="break-all font-mono text-[11px] leading-relaxed text-ink-3">{decision.id}</span>
            </MetaRow>
          </dl>
        </aside>
      </div>

      <Dialog
        open={supersedeOpen}
        onClose={() => setSupersedeOpen(false)}
        title={`Mark ${formatRef(decision.ref)} as superseded`}
        description="The decision stays in the log with its original reasoning. Link the decision that replaced it so people can follow the trail."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSupersedeOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={confirmSupersede}>
              Mark as superseded
            </Button>
          </>
        }
      >
        <Field
          label="Replaced by"
          optional
          hint={candidates.length === 0 ? 'There are no other decisions to link yet.' : 'Leave empty if it was reversed without a replacement.'}
        >
          {(props) => (
            <SelectInput {...props} data-autofocus value={replacementId} onChange={(e) => setReplacementId(e.target.value)} disabled={candidates.length === 0}>
              <option value="">No replacement</option>
              {candidates.map((c) => (
                <option key={c.id} value={c.id}>
                  {formatRef(c.ref)} · {c.title}
                </option>
              ))}
            </SelectInput>
          )}
        </Field>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={`Delete ${formatRef(decision.ref)}?`}
        description={
          <>
            <p>
              “{decision.title}” will be removed from this log permanently. If the decision was only reversed, marking it as superseded keeps the reasoning for later.
            </p>
            {replaces.length > 0 && (
              <p className="mt-3 rounded-md border border-line bg-sunken/60 px-3 py-2 text-[13px]">
                {replaces.length === 1 ? `${formatRef(replaces[0].ref)} names` : `${replaces.length} decisions name`} this as
                {replaces.length === 1 ? ' its' : ' their'} replacement. {replaces.length === 1 ? 'It' : 'They'} will stay superseded, but the link will be removed.
              </p>
            )}
          </>
        }
        footer={
          <>
            <Button data-autofocus variant="ghost" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              Delete decision
            </Button>
          </>
        }
      />
    </article>
  )
}
