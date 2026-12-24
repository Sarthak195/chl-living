import { cn } from '@/utils/formatters'

export function Spinner({ size = 18, className }) {
  return (
    <span
      className={cn('inline-block animate-spin rounded-full border-2 border-line-strong border-t-brand', className)}
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  )
}

export function LoadingState({ label = 'Loading' }) {
  return (
    <div className="flex items-center justify-center gap-3 px-6 py-14 text-sm text-ink-soft">
      <Spinner />
      {label}
    </div>
  )
}
