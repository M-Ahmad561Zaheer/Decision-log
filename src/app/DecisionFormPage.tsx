import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { Button, ButtonLink } from '../components/ui/Button'
import { Field, SelectInput, TextArea, TextInput } from '../components/ui/Field'
import { useToast } from '../components/ui/Toast'
import { CATEGORIES, formatRef } from '../lib/categories'
import { cn } from '../lib/cn'
import { isValidDay, todayString } from '../lib/dates'
import { replacementCandidates } from '../lib/relations'
import { usePageTitle } from '../lib/usePageTitle'
import type { CategoryId, Decision, DecisionStatus } from '../lib/types'
import { useDecisions } from '../store/DecisionsProvider'
import { NotFound } from './NotFound'

interface FormValues {
  title: string
  category: CategoryId | ''
  decidedOn: string
  status: DecisionStatus
  supersededBy: string
  summary: string
  rationale: string
}

type Errors = Partial<Record<keyof FormValues, string>>

const TITLE_MAX = 140

function toValues(d?: Decision): FormValues {
  return {
    title: d?.title ?? '',
    category: d?.category ?? '',
    decidedOn: d?.decidedOn ?? todayString(),
    status: d?.status ?? 'active',
    supersededBy: d?.supersededBy ?? '',
    summary: d?.summary ?? '',
    rationale: d?.rationale ?? '',
  }
}

function validate(v: FormValues): Errors {
  const errors: Errors = {}
  if (!v.title.trim()) errors.title = 'Give the decision a short title.'
  else if (v.title.trim().length > TITLE_MAX) errors.title = `Keep the title under ${TITLE_MAX} characters.`
  if (!v.category) errors.category = 'Choose a category.'
  if (!isValidDay(v.decidedOn)) errors.decidedOn = 'Enter the date the decision was made.'
  else if (v.decidedOn > todayString()) errors.decidedOn = 'The decision date can’t be in the future.'
  if (!v.summary.trim()) errors.summary = 'Describe what was decided.'
  if (!v.rationale.trim()) errors.rationale = 'Explain why. This is the part people need most later.'
  return errors
}

const FIELD_ORDER: (keyof FormValues)[] = ['title', 'category', 'decidedOn', 'summary', 'rationale']

export function DecisionFormPage() {
  const { id } = useParams()
  const { decisions, getById, create, update } = useDecisions()
  const navigate = useNavigate()
  const toast = useToast()

  const existing = id ? getById(id) : undefined
  const isEdit = Boolean(id)

  const [values, setValues] = useState<FormValues>(() => toValues(existing))
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const candidates = useMemo(() => replacementCandidates(decisions, existing?.id ?? null), [decisions, existing?.id])

  usePageTitle(isEdit ? (existing ? `Edit ${formatRef(existing.ref)}` : 'Decision not found') : 'New decision')

  if (isEdit && !existing) {
    return <NotFound title="Decision not found" message="It may have been deleted. There’s nothing here to edit." />
  }

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    const next = { ...values, [key]: value }
    setValues(next)
    if (submitted) setErrors(validate(next))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    const found = validate(values)
    setErrors(found)
    const firstInvalid = FIELD_ORDER.find((k) => found[k])
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    const input = {
      title: values.title,
      category: values.category as CategoryId,
      decidedOn: values.decidedOn,
      status: values.status,
      supersededBy: values.status === 'superseded' && values.supersededBy ? values.supersededBy : null,
      summary: values.summary,
      rationale: values.rationale,
    }

    if (existing) {
      update(existing.id, input)
      toast('Changes saved')
      navigate(`/app/decisions/${existing.id}`)
    } else {
      const created = create(input)
      toast(`${formatRef(created.ref)} logged`)
      navigate(`/app/decisions/${created.id}`)
    }
  }

  const cancelTo = existing ? `/app/decisions/${existing.id}` : '/app/decisions'
  const errorCount = Object.keys(errors).length

  return (
    <div className="max-w-3xl">
      <Link to={cancelTo} className="inline-flex items-center gap-1.5 rounded text-[13px] text-ink-3 transition-colors hover:text-ink">
        <ArrowLeft className="size-3.5" aria-hidden />
        {existing ? `Back to ${formatRef(existing.ref)}` : 'All decisions'}
      </Link>

      <PageHeader
        className="mt-5"
        title={existing ? `Edit ${formatRef(existing.ref)}` : 'Log a decision'}
        description={
          existing
            ? 'Correct or add detail. If the decision itself has changed, log a new one and mark this one superseded.'
            : 'Write it down while the reasoning is fresh. Future teammates will thank you for the “why”.'
        }
      />

      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault()
            formRef.current?.requestSubmit()
          }
        }}
        className="mt-8 overflow-hidden rounded-lg border border-line bg-surface"
        aria-describedby={submitted && errorCount > 0 ? 'form-errors' : undefined}
      >
        {submitted && errorCount > 0 && (
          <div id="form-errors" role="alert" className="border-b border-danger/20 bg-danger-50 px-5 py-3 text-[13px] text-danger-700 sm:px-6">
            {errorCount === 1 ? 'One field needs attention.' : `${errorCount} fields need attention.`}
          </div>
        )}

        <div className="flex flex-col gap-6 px-5 py-6 sm:px-6 sm:py-7">
          <Field label="Title" required error={errors.title} hint="State the decision itself, e.g. “Release on a fixed two-week cadence”.">
            {(props) => (
              <TextInput
                {...props}
                name="title"
                value={values.title}
                onChange={(e) => set('title', e.target.value)}
                maxLength={TITLE_MAX + 20}
                autoFocus={!isEdit}
                autoComplete="off"
              />
            )}
          </Field>

          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Category" required error={errors.category}>
              {(props) => (
                <SelectInput {...props} name="category" value={values.category} onChange={(e) => set('category', e.target.value as CategoryId)}>
                  <option value="" disabled>
                    Choose a category
                  </option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </SelectInput>
              )}
            </Field>
            <Field label="Decision date" required error={errors.decidedOn}>
              {(props) => (
                <TextInput
                  {...props}
                  type="date"
                  name="decidedOn"
                  value={values.decidedOn}
                  max={todayString()}
                  onChange={(e) => set('decidedOn', e.target.value)}
                />
              )}
            </Field>
          </div>

          <Field label="What was decided" required error={errors.summary} hint="The decision in a few plain sentences, including its scope.">
            {(props) => (
              <TextArea {...props} name="summary" rows={4} value={values.summary} onChange={(e) => set('summary', e.target.value)} />
            )}
          </Field>

          <Field
            label="Why"
            required
            error={errors.rationale}
            hint="The context, constraints and trade-offs that led here. This is what gets lost first."
          >
            {(props) => (
              <TextArea {...props} name="rationale" rows={5} value={values.rationale} onChange={(e) => set('rationale', e.target.value)} />
            )}
          </Field>

          <fieldset>
            <legend className="mb-2 text-[13px] font-medium text-ink">Status</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  { value: 'active', label: 'Active', body: 'This is how the team works today.' },
                  { value: 'superseded', label: 'Superseded', body: 'Replaced by a later decision, or reversed.' },
                ] as const
              ).map((opt) => {
                const checked = values.status === opt.value
                return (
                  <label
                    key={opt.value}
                    className={cn(
                      'flex cursor-pointer gap-3 rounded-md border px-3.5 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-moss-600',
                      checked ? 'border-moss-500 bg-moss-50/60' : 'border-line-strong hover:border-ink-3/60',
                    )}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={opt.value}
                      checked={checked}
                      onChange={() => set('status', opt.value)}
                      className="mt-0.5 size-4 accent-moss-700"
                    />
                    <span>
                      <span className="block text-sm font-medium text-ink">{opt.label}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-ink-3">{opt.body}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          {values.status === 'superseded' && (
            <Field
              label="Replaced by"
              optional
              hint={
                candidates.length === 0
                  ? 'There are no other decisions to link yet.'
                  : 'Link the decision that replaced this one, so readers can follow the trail.'
              }
            >
              {(props) => (
                <SelectInput
                  {...props}
                  name="supersededBy"
                  value={values.supersededBy}
                  onChange={(e) => set('supersededBy', e.target.value)}
                  disabled={candidates.length === 0}
                >
                  <option value="">No replacement</option>
                  {candidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {formatRef(c.ref)} · {c.title}
                    </option>
                  ))}
                </SelectInput>
              )}
            </Field>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line bg-[#faf8f3] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <p className="hidden text-xs text-ink-3 sm:block">
            <span className="kbd">Ctrl</span> <span className="kbd">Enter</span> to save
          </p>
          <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row">
            <ButtonLink to={cancelTo} variant="ghost">
              Cancel
            </ButtonLink>
            <Button type="submit" variant="primary">
              {existing ? 'Save changes' : 'Log decision'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
