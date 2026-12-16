import { cn } from '../lib/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('size-6', className)}>
      <rect width="32" height="32" rx="7" fill="#1B1A17" />
      <rect x="8" y="9" width="4" height="4" rx="1" fill="#6FB08A" />
      <rect x="15" y="10" width="9" height="2" rx="1" fill="#F6F4EF" />
      <rect x="8" y="15" width="16" height="2" rx="1" fill="#F6F4EF" opacity=".55" />
      <rect x="8" y="20" width="11" height="2" rx="1" fill="#F6F4EF" opacity=".55" />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Decision Log</span>
    </span>
  )
}
