import { Link } from 'react-router-dom'
import { BAND_STALE_MS, METRICS } from '@/utils/constants'
import { ageFromDOB, cn, formatRelative, formatValue, isStale, missingReason, statusStyle, vitalStatus } from '@/utils/formatters'
import Avatar from '@/components/common/Avatar'
import SourceTag from '@/components/common/SourceTag'
import StatusBadge from '@/components/common/StatusBadge'
import Icon from '@/components/common/Icon'

function Mini({ metricKey, value, offline, neutral, at }) {
  const meta = METRICS[metricKey]
  const tone = neutral ? 'text-ink' : statusStyle(offline ? 'offline' : vitalStatus(metricKey, value)).text
  return (
    <div className="flex flex-col">
      <span className="text-[11px] text-ink-faint">{meta.short}</span>
      <span
        className={cn('text-sm font-semibold tabular-nums', tone)}
        title={neutral && value == null ? missingReason(metricKey) : undefined}
      >
        {offline || value == null ? 'N/A' : formatValue(value, { decimals: meta.decimals })}
        <span className="ml-0.5 text-[11px] font-normal text-ink-faint">{!offline && value != null ? meta.unit : ''}</span>
      </span>
      {neutral && value != null && isStale(at, Date.now(), BAND_STALE_MS) && (
        <span className="text-[11px] font-medium text-warning">{formatRelative(at)}</span>
      )}
    </div>
  )
}

export default function PatientCard({ band }) {
  const offline = band.deviceStatus === 'offline'
  const real = band.source === 'band'
  const stale = real && isStale(band.lastUpdate, Date.now(), BAND_STALE_MS)
  const vital = (key) => <Mini metricKey={key} value={band.vitals?.[key]} offline={offline} neutral={real} at={band.vitalsAt?.[key]} />
  return (
    <Link
      to={`/patients/${band.residentId}`}
      className="card group flex flex-col p-4 transition-colors hover:border-brand"
    >
      {/* "Not assessed" is too wide to share the line with the volunteer's name. */}
      <div className={cn('flex items-start justify-between gap-2', real && 'flex-col')}>
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={band.residentName} size={42} />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 text-sm font-bold text-ink">
              {band.residentName}
              <SourceTag source={band.source} />
            </p>
            <p className="text-xs text-ink-faint">
              {real ? 'Volunteer, not a resident' : `${band.gender}, ${ageFromDOB(band.dob)}y`}
            </p>
          </div>
        </div>
        <StatusBadge status={band.healthStatus} className="shrink-0" />
      </div>

      <div className="mt-3 flex items-center gap-4 text-xs text-ink-soft">
        <span className="flex items-center gap-1"><Icon name="BedDouble" size={14} className="text-ink-faint" />{band.bed ? `${band.room}/${band.bed}` : band.room}</span>
        <span className="flex items-center gap-1"><Icon name="Watch" size={14} className="text-ink-faint" />{band.deviceId}</span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2 border-t border-line pt-3">
        {vital('hr')}
        {vital('spo2')}
        {vital('rr')}
        {vital('temp')}
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-ink-faint">
        <span className={cn(stale && 'text-warning')}>
          {real && !band.lastUpdate ? 'No readings yet' : `Updated ${formatRelative(band.lastUpdate)}`}
        </span>
        <span className="flex items-center gap-1 text-brand opacity-0 transition-opacity group-hover:opacity-100">
          View <Icon name="ChevronRight" size={13} />
        </span>
      </div>
    </Link>
  )
}
