import { cn } from '@/utils/formatters'
import Icon from '@/components/common/Icon'

export default function SearchInput({ value, onChange, placeholder = 'Search', className, size = 'md' }) {
  const h = size === 'sm' ? 'h-9' : 'h-10'
  return (
    <div className={cn('relative', className)}>
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint">
        <Icon name="Search" size={16} />
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm text-ink',
          'placeholder:text-ink-faint focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20',
          h,
        )}
      />
    </div>
  )
}
