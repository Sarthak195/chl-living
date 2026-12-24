import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useMonitoring } from '@/context/MonitoringContext'
import { getResidentById } from '@/mock/residents'
import { getPatientMetrics } from '@/services/patientService'
import { bandSeries } from '@/services/liveBandService'
import { LIVE_BAND_ID, METRIC_ORDER, TIME_RANGES } from '@/utils/constants'
import { ageFromDOB, cn, formatClock, formatDate, formatRelative, formatWhen, isStale, missingReason } from '@/utils/formatters'
import PageHeader from '@/components/common/PageHeader'
import DemoBadge from '@/components/common/DemoBadge'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import Avatar from '@/components/common/Avatar'
import StatusBadge from '@/components/common/StatusBadge'
import SegmentedControl from '@/components/common/SegmentedControl'
import Icon from '@/components/common/Icon'
import EmptyState from '@/components/common/EmptyState'
import SourceTag from '@/components/common/SourceTag'
import { LoadingState, Spinner } from '@/components/common/Spinner'
import MetricTile from '@/components/monitoring/MetricTile'
import VitalChart from '@/components/charts/VitalChart'

const CHART_METRICS = [
  { key: 'hr', title: 'Heart Rate', unit: 'bpm', color: '#0e7490' },
  { key: 'hrv', title: 'Heart Rate Variability', unit: 'ms', color: '#7c3aed' },
  { key: 'rr', title: 'Respiratory Rate', unit: 'br/min', color: '#2563eb' },
  { key: 'spo2', title: 'SpO2', unit: '%', color: '#0d9488' },
]

function InfoRow({ icon, label, children }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="flex items-center gap-2 text-sm text-ink-soft">
        <Icon name={icon} size={15} className="text-ink-faint" />
        {label}
      </span>
      <span className="text-right text-sm font-medium text-ink">{children}</span>
    </div>
  )
}

function formatMins(mins) {
  const m = Math.round(mins)
  return `${Math.floor(m / 60)}h ${m % 60}m`
}

const DAY_COLUMNS = [
  { label: 'Date', show: (d) => formatDay(d.date) },
  { label: 'Sleep score', show: (d) => d.sleepScore },
  { label: 'Asleep', show: (d) => d.asleepMins != null && formatMins(d.asleepMins) },
  { label: 'Sleep times', show: (d) => d.onsetAt && d.wakeAt && `${formatClock(d.onsetAt)} to ${formatClock(d.wakeAt)}` },
  { label: 'Recovery', show: (d) => d.recovery },
  { label: 'Activity', show: (d) => d.activity },
  { label: 'Resting HR', show: (d) => d.restingHr },
  { label: 'Night HRV', show: (d) => d.nightHrv },
  { label: 'Steps', show: (d) => d.steps?.toLocaleString() },
]

// Built from its parts: new Date('2026-01-31') would be read as UTC.
function formatDay(date) {
  const [y, m, d] = date.split('-').map(Number)
  const day = new Date(y, m - 1, d)
  return Number.isNaN(day.getTime()) ? date : formatDate(day, { weekday: 'short', month: 'short', day: 'numeric' })
}

const readingTime = (ts) => (ts ? `${formatWhen(ts)} (${formatRelative(ts)})` : null)

// The real band: every value comes from the snapshot, never from the simulator.
function BandDetails() {
  const { status, row, snapshot, error, openDialog, refresh } = useMonitoring().liveBand
  const [picked, setPicked] = useState(null)
  // Start with 24 hours, or 7 days when the last 24 hours have no readings.
  const rangeKey = picked || (row?.lastUpdate && isStale(row.lastUpdate, Date.now(), 24 * 60 * 60 * 1000) ? '7d' : '24h')
  const range = TIME_RANGES.find((r) => r.key === rangeKey)
  // The window end moves once a minute, so the 3 second tick does not redraw the charts.
  const to = Math.ceil(Date.now() / 60000) * 60000
  const series = useMemo(() => {
    if (!snapshot) return null
    const from = to - range.ms
    return { from, byKey: Object.fromEntries(CHART_METRICS.map((m) => [m.key, bandSeries(snapshot, m.key, from, to)])) }
  }, [snapshot, range, to])

  if (status === 'loading') return <LoadingState label="Loading the real band" />
  if (!row) {
    return (
      <EmptyState
        icon="Watch"
        title="This is a real band"
        hint={error || "These are real readings from one volunteer's band, so they need an access code."}
        action={
          status === 'error' ? (
            <Button icon="RefreshCw" onClick={refresh}>Try again</Button>
          ) : (
            <Button onClick={openDialog}>Connect live band</Button>
          )
        }
      />
    )
  }

  const emptyText = (key) => {
    if (key === 'spo2') return 'Not reported by this band.'
    const at = row.vitalsAt[key]
    return at ? `No readings in this window. Last reading ${formatWhen(at)}.` : 'No readings in this window.'
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={<>{row.residentName} <SourceTag source="band" /></>}
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Patients', to: '/patients' }, { label: row.residentName }]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex items-center gap-3">
            <Avatar name={row.residentName} size={52} />
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-ink">{row.residentName}</p>
              <p className="text-sm text-ink-soft">Volunteer, not a resident</p>
            </div>
          </div>
          <div className="mt-3">
            <StatusBadge status={row.healthStatus} />
          </div>
          <div className="mt-4 divide-y divide-line border-t border-line">
            <InfoRow icon="Watch" label="Device">Sensor Bio band</InfoRow>
            <InfoRow icon="RefreshCw" label="Connection">Synced through the phone app</InfoRow>
            <InfoRow icon="Clock" label="Last reading">{readingTime(row.lastUpdate) || 'N/A'}</InfoRow>
            <InfoRow icon="Upload" label="Last band upload">{readingTime(row.lastSyncAt) || 'N/A'}</InfoRow>
            <InfoRow icon="Download" label="Portal copy updated">{readingTime(row.syncedAt) || 'N/A'}</InfoRow>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <h2 className="mb-1 text-sm font-bold text-ink">Latest readings</h2>
          <p className="mb-3 text-xs text-ink-soft">
            Real readings are shown without a Normal, Warning or Critical status, because the thresholds in this
            portal are placeholders, not clinical rules.
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {METRIC_ORDER.map((k) => (
              <MetricTile
                key={k}
                metricKey={k}
                value={row.vitals[k]}
                neutral
                note={readingTime(row.vitalsAt[k]) || missingReason(k)}
              />
            ))}
          </div>
        </div>
      </div>

      <Trends rangeKey={rangeKey} onRange={setPicked}>
        {CHART_METRICS.map((m) => (
          <VitalChart
            key={m.key}
            id={m.key}
            title={m.title}
            unit={m.unit}
            color={m.color}
            range={range}
            from={series.from}
            to={to}
            data={series.byKey[m.key]}
            empty={emptyText(m.key)}
            dots
          />
        ))}
      </Trends>

      <Card padded={false}>
        <div className="border-b border-line p-4">
          <h2 className="text-sm font-bold text-ink">Daily summary</h2>
          <p className="text-xs text-ink-faint">As reported by the band's service, newest first</p>
        </div>
        {snapshot.days.length === 0 ? (
          <p className="p-4 text-sm text-ink-soft">No daily summaries yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas/60 text-left text-xs font-semibold uppercase tracking-wide text-ink-faint">
                  {DAY_COLUMNS.map((c) => (
                    <th key={c.label} className="whitespace-nowrap px-4 py-2.5">{c.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {snapshot.days.map((d) => (
                  <tr key={d.date} className="border-b border-line/70">
                    {DAY_COLUMNS.map((c) => {
                      const v = c.show(d)
                      return (
                        <td key={c.label} className="whitespace-nowrap px-4 py-2.5 tabular-nums text-ink-soft">
                          {v || v === 0 ? v : 'N/A'}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

function Trends({ rangeKey, onRange, loading, children }) {
  return (
    <Card padded={false}>
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-ink">Vital Trends</h2>
          <p className="text-xs text-ink-faint">Historical readings over the selected window</p>
        </div>
        <SegmentedControl
          size="sm"
          value={rangeKey}
          onChange={onRange}
          options={TIME_RANGES.map((r) => ({ value: r.key, label: r.key.toUpperCase() }))}
        />
      </div>
      <div className="p-4">
        {loading ? (
          <div className="flex h-72 items-center justify-center gap-3 text-sm text-ink-soft">
            <Spinner /> Loading trends
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">{children}</div>
        )}
      </div>
    </Card>
  )
}

export default function PatientDetails() {
  const { id } = useParams()
  return id === LIVE_BAND_ID ? <BandDetails /> : <ResidentDetails id={id} />
}

function ResidentDetails({ id }) {
  const { bands } = useMonitoring()
  const resident = getResidentById(id)
  const band = bands.find((b) => b.residentId === id)

  const [rangeKey, setRangeKey] = useState('6h')
  const [history, setHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(true)

  const range = useMemo(() => TIME_RANGES.find((r) => r.key === rangeKey), [rangeKey])

  useEffect(() => {
    let active = true
    setLoadingHistory(true)
    getPatientMetrics(id, rangeKey)
      .then((d) => active && setHistory(d))
      .catch(() => active && setHistory([]))
      .finally(() => active && setLoadingHistory(false))
    return () => {
      active = false
    }
  }, [id, rangeKey])

  // Built once per history load, so the charts stay still between ticks.
  const series = useMemo(() => {
    const from = history[0]?.t ?? 0
    const byKey = Object.fromEntries(CHART_METRICS.map((m) => [m.key, history.map((d) => ({ t: d.t, value: d[m.key] }))]))
    return { from, to: from + range.ms, byKey }
  }, [history, range])

  if (!resident) {
    return (
      <EmptyState
        icon="User"
        title="Resident not found"
        hint="This resident may have been discharged or the link is incorrect."
        action={
          <Link to="/patients">
            <Button variant="secondary" icon="ArrowLeft">Back to patients</Button>
          </Link>
        }
      />
    )
  }

  const offline = band?.deviceStatus === 'offline'
  const vitals = band?.vitals || {}

  return (
    <div className="space-y-6">
      <PageHeader
        title={<>{resident.name} <SourceTag source={band?.source} /></>}
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Patients', to: '/patients' }, { label: resident.name }]}
        actions={
          <div className="flex items-center gap-2">
            <DemoBadge />
            <Link to={`/records/${resident.id}`}>
              <Button variant="secondary" icon="ClipboardList" size="sm">Medical record</Button>
            </Link>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <div className="flex items-center gap-3">
            <Avatar name={resident.name} size={52} />
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-ink">{resident.name}</p>
              <p className="text-sm text-ink-soft">
                {resident.gender}, {ageFromDOB(resident.dob)} years
              </p>
            </div>
          </div>
          <div className="mt-3">
            {band ? <StatusBadge status={band.healthStatus} /> : <StatusBadge status="offline" />}
          </div>
          <div className="mt-4 divide-y divide-line border-t border-line">
            <InfoRow icon="BedDouble" label="Room / Bed">{resident.room} / {resident.bed}</InfoRow>
            <InfoRow icon="User" label="Assigned nurse">{resident.assignedNurse}</InfoRow>
            <InfoRow icon="Watch" label="Device ID">{resident.deviceId}</InfoRow>
            <InfoRow icon={offline ? 'WifiOff' : 'Wifi'} label="Connection">
              <span className={offline ? 'text-offline' : 'text-healthy'}>
                {offline ? 'Offline' : 'Online'}
              </span>
            </InfoRow>
            <InfoRow icon="Clock" label="Last sync">{formatRelative(band?.lastUpdate)}</InfoRow>
          </div>
          {resident.conditions.length > 0 && (
            <div className="mt-4">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-ink-faint">Conditions</p>
              <div className="flex flex-wrap gap-1.5">
                {resident.conditions.map((c) => (
                  <span key={c} className="rounded-md bg-canvas px-2 py-1 text-xs font-medium text-ink-soft">{c}</span>
                ))}
              </div>
            </div>
          )}
        </Card>

        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-ink">Current Vitals</h2>
            <span className={cn('flex items-center gap-1.5 text-xs font-medium', offline ? 'text-offline' : 'text-healthy')}>
              <Icon name={offline ? 'WifiOff' : 'Radio'} size={14} />
              {offline ? 'No signal from band' : 'Receiving data'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {METRIC_ORDER.map((k) => (
              <MetricTile key={k} metricKey={k} value={vitals[k]} offline={offline} />
            ))}
          </div>
        </div>
      </div>

      <Trends rangeKey={rangeKey} onRange={setRangeKey} loading={loadingHistory}>
        {CHART_METRICS.map((m) => (
          <VitalChart
            key={m.key}
            id={m.key}
            title={m.title}
            unit={m.unit}
            color={m.color}
            range={range}
            from={series.from}
            to={series.to}
            data={series.byKey[m.key]}
          />
        ))}
      </Trends>
    </div>
  )
}
