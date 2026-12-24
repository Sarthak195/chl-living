import { cn, statusStyle } from '@/utils/formatters'

// Pill badge for a health/device status. Colour + dot + label never rely on
// colour alone (dot has a shape, text has a word).
export default function StatusBadge({ status, label, withDot = true, className }) {
  const s = statusStyle(status)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold',
        s.bg,
        s.text,
        className,
      )}
    >
      {withDot && <span className={cn('h-1.5 w-1.5 rounded-full', s.dot)} />}
      {label || s.label}
    </span>
  )
}
