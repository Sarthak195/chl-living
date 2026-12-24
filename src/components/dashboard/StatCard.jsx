import { cn } from '@/utils/formatters'
import Icon from '@/components/common/Icon'

const TONES = {
  brand: 'bg-brand-soft text-brand-dark',
  healthy: 'bg-healthy-soft text-healthy',
  warning: 'bg-warning-soft text-warning',
  critical: 'bg-critical-soft text-critical',
  offline: 'bg-offline-soft text-offline',
  neutral: 'bg-canvas text-ink-soft',
}

export default function StatCard({ label, value, icon, tone = 'neutral', hint, loading }) {
  return (
    <div className="card flex items-center gap-4 p-4">
      <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', TONES[tone])}>
        <Icon name={icon} size={21} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{label}</p>
        <p className="mt-0.5 text-2xl font-bold leading-none tabular-nums text-ink">
          {loading ? <span className="text-ink-faint">...</span> : value}
        </p>
        {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
      </div>
    </div>
  )
}
