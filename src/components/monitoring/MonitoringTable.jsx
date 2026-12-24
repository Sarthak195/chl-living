import { useNavigate } from 'react-router-dom'
import { BAND_STALE_MS, METRICS, METRIC_ORDER } from '@/utils/constants'
import { ageFromDOB, cn, formatRelative, isStale } from '@/utils/formatters'
import Avatar from '@/components/common/Avatar'
import SourceTag from '@/components/common/SourceTag'
import StatusBadge from '@/components/common/StatusBadge'
import VitalCell from '@/components/monitoring/VitalCell'
import Icon from '@/components/common/Icon'
import EmptyState from '@/components/common/EmptyState'

function HeaderCell({ children, unit, align = 'right', className }) {
  return (
    <th
      className={cn(
        'whitespace-nowrap px-1.5 py-2.5 first:pl-3 last:pr-3 text-xs font-semibold uppercase tracking-wide text-ink-faint',
        align === 'right' ? 'text-right' : 'text-left',
        className,
      )}
    >
      {children}
      {unit && <span className="ml-1 font-normal normal-case">{unit}</span>}
    </th>
  )
}

export default function MonitoringTable({ bands }) {
  const navigate = useNavigate()

  if (!bands.length) {
    return (
      <EmptyState
        icon="Users"
        title="No residents match these filters"
        hint="Try a different status filter or clear the search."
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-line bg-canvas/60">
            {/* The name and its tag stay in view when a phone scrolls to the vitals. */}
            <HeaderCell align="left" className="sticky left-0 z-10 bg-[#f8fafd]">Resident</HeaderCell>
            <HeaderCell align="left">Room</HeaderCell>
            <HeaderCell align="left">Device ID</HeaderCell>
            {METRIC_ORDER.map((k) => (
              <HeaderCell key={k} unit={METRICS[k].unit}>
                {METRICS[k].short}
              </HeaderCell>
            ))}
            <HeaderCell align="left">Last Updated</HeaderCell>
            <HeaderCell align="left">Device</HeaderCell>
            <HeaderCell align="left">Health</HeaderCell>
          </tr>
        </thead>
        <tbody>
          {bands.map((b) => {
            const offline = b.deviceStatus === 'offline'
            const real = b.source === 'band'
            const stale = isStale(b.lastUpdate, Date.now(), real ? BAND_STALE_MS : undefined)
            return (
              <tr
                key={b.residentId}
                onClick={() => navigate(`/patients/${b.residentId}`)}
                className="group cursor-pointer border-b border-line/70 transition-colors hover:bg-canvas"
              >
                <td className="sticky left-0 z-10 bg-surface px-1.5 py-2.5 transition-colors first:pl-3 group-hover:bg-canvas">
                  <div className="flex items-center gap-3">
                    <span className="hidden sm:block">
                      <Avatar name={b.residentName} size={34} />
                    </span>
                    <div className="min-w-0">
                      <p className="flex flex-col items-start gap-x-2 whitespace-nowrap text-sm font-semibold text-ink sm:flex-row sm:items-center">
                        {b.residentName}
                        <SourceTag source={b.source} />
                      </p>
                      <p className="whitespace-nowrap text-xs text-ink-faint">
                        {real ? 'Volunteer, not a resident' : `${b.gender}, ${ageFromDOB(b.dob)}y`}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-1.5 py-2.5 first:pl-3 last:pr-3 text-sm text-ink-soft">
                  {b.bed ? `${b.room} / ${b.bed}` : b.room}
                </td>
                <td className="whitespace-nowrap px-1.5 py-2.5 first:pl-3 last:pr-3 text-sm text-ink-soft">
                  {/* Short, so the Health column still fits on a 1366 px screen. */}
                  {real ? 'Sensor Bio' : b.deviceId}
                </td>
                {METRIC_ORDER.map((k) => (
                  <td key={k} className="px-1.5 py-2.5 first:pl-3 last:pr-3 text-right">
                    <VitalCell metricKey={k} value={b.vitals?.[k]} offline={offline} neutral={real} at={b.vitalsAt?.[k]} />
                  </td>
                ))}
                <td className="whitespace-nowrap px-1.5 py-2.5 first:pl-3 last:pr-3">
                  <span className={cn('text-xs', stale ? 'text-warning' : 'text-ink-soft')}>
                    {real && !b.lastUpdate ? 'N/A' : formatRelative(b.lastUpdate)}
                  </span>
                </td>
                <td className="px-1.5 py-2.5 first:pl-3 last:pr-3">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 text-xs font-medium',
                      real ? 'text-ink-soft' : offline ? 'text-offline' : 'text-healthy',
                    )}
                    title={real ? 'Readings arrive in batches when the phone app uploads.' : undefined}
                  >
                    <Icon name={real ? 'RefreshCw' : offline ? 'WifiOff' : 'Wifi'} size={14} />
                    {real ? 'Synced' : offline ? 'Offline' : 'Online'}
                  </span>
                </td>
                <td className="px-1.5 py-2.5 first:pl-3 last:pr-3">
                  <StatusBadge status={b.healthStatus} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
