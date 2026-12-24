import { BAND_STALE_MS, METRICS } from '@/utils/constants'
import { cn, formatRelative, formatValue, isStale, missingReason, statusStyle, vitalStatus } from '@/utils/formatters'

// One vital value in the live table. Coloured by its own status; grey when
// the band is offline or the value is missing. The real band's metrics have
// their own times (`at`), so an old one says how old it is.
export default function VitalCell({ metricKey, value, offline, neutral, at }) {
  const meta = METRICS[metricKey]
  if (offline || value === null || value === undefined) {
    return (
      <span className="tabular-nums text-sm text-ink-faint" title={neutral ? missingReason(metricKey) : undefined}>
        N/A
      </span>
    )
  }
  const tone = neutral ? 'text-ink' : statusStyle(vitalStatus(metricKey, value)).text
  return (
    <span className={cn('tabular-nums text-sm font-semibold', tone)}>
      {formatValue(value, { decimals: meta.decimals })}
      {neutral && isStale(at, Date.now(), BAND_STALE_MS) && (
        <span className="block text-[11px] font-medium text-warning">{formatRelative(at)}</span>
      )}
    </span>
  )
}
