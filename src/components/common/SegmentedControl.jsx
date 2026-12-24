import { cn } from '@/utils/formatters'

// Compact segmented toggle for filters and time ranges.
export default function SegmentedControl({ options, value, onChange, size = 'md', className }) {
  const pad = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
  return (
    <div className={cn('inline-flex flex-wrap rounded-lg border border-line-strong bg-canvas p-0.5', className)}>
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'rounded-md font-semibold transition-colors',
              pad,
              active ? 'bg-surface text-ink shadow-sm' : 'text-ink-soft hover:text-ink',
            )}
          >
            {opt.label}
            {typeof opt.count === 'number' && (
              <span className={cn('ml-1.5 tabular-nums', active ? 'text-brand' : 'text-ink-faint')}>
                {opt.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
