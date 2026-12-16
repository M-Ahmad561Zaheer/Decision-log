import { FileQuestion } from 'lucide-react'
import { EmptyState } from '../components/EmptyState'
import { ButtonLink } from '../components/ui/Button'
import { usePageTitle } from '../lib/usePageTitle'

export function NotFound({ title = 'Page not found', message }: { title?: string; message?: string }) {
  usePageTitle(title)
  return (
    <div className="rounded-lg border border-line bg-surface">
      <EmptyState
        icon={FileQuestion}
        title={title}
        actions={
          <>
            <ButtonLink to="/app/decisions" variant="secondary">
              Go to all decisions
            </ButtonLink>
            <ButtonLink to="/app" variant="ghost">
              Overview
            </ButtonLink>
          </>
        }
      >
        {message ?? 'The page you’re looking for doesn’t exist in this workspace.'}
      </EmptyState>
    </div>
  )
}
