import { METRICS } from '@/utils/constants'
import { cn, formatValue, missingReason, statusStyle, vitalStatus } from '@/utils/formatters'
import Icon from '@/components/common/Icon'

// A single vital readout. Status colours the accent and value, never the whole
// tile, so it stays readable and calm.
export default function MetricTile({ metricKey, value, status, offline, neutral, note }) {
  const meta = METRICS[metricKey]
  if (!meta) return null
  const resolved = neutral ? 'unrated' : offline ? 'offline' : status || vitalStatus(metricKey, value)
  const s = statusStyle(resolved)
  const display = offline ? 'N/A' : formatValue(value, { decimals: meta.decimals })

  return (
    <div className="card relative overflow-hidden p-4">
      <span className={cn('absolute inset-y-0 left-0 w-1', s.dot)} />
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
          <Icon name={meta.icon} size={16} className={s.text} />
          {meta.short}
        </span>
        <span className={cn('h-2 w-2 rounded-full', s.dot)} title={s.label} />
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span
          className="text-3xl font-bold tabular-nums text-ink"
          title={neutral && value == null ? missingReason(metricKey) : undefined}
        >
          {display}
        </span>
        {display !== 'N/A' && <span className="text-sm font-medium text-ink-faint">{meta.unit}</span>}
      </div>
      <p className="mt-1 text-xs text-ink-faint">{meta.label}</p>
      {note && <p className="mt-1 text-xs text-ink-soft">{note}</p>}
    </div>
  )
}
