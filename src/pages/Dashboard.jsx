import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMonitoring } from '@/context/MonitoringContext'
import { formatRelative, cn, statusStyle } from '@/utils/formatters'
import PageHeader from '@/components/common/PageHeader'
import DemoBadge from '@/components/common/DemoBadge'
import StatCard from '@/components/dashboard/StatCard'
import MonitoringTable from '@/components/monitoring/MonitoringTable'
import MonitoringFilters, { statusCounts, applyFilters } from '@/components/monitoring/MonitoringFilters'
import Card from '@/components/common/Card'
import { LoadingState } from '@/components/common/Spinner'
import Icon from '@/components/common/Icon'
import SourceTag from '@/components/common/SourceTag'

function AttentionStrip({ bands }) {
  const navigate = useNavigate()
  const needs = bands.filter((b) => b.healthStatus === 'critical' || b.healthStatus === 'offline')
  if (!needs.length) return null
  return (
    <div className="flex flex-wrap gap-2">
      {needs.map((b) => {
        const s = statusStyle(b.healthStatus)
        return (
          <button
            key={b.residentId}
            type="button"
            onClick={() => navigate(`/patients/${b.residentId}`)}
            className={cn('inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors hover:bg-canvas', s.border)}
          >
            <span className={cn('h-2 w-2 rounded-full', s.dot)} />
            <span className="font-semibold text-ink">{b.residentName}</span>
            <SourceTag source={b.source} />
            <span className="text-xs text-ink-faint">{b.room}</span>
            <span className={cn('text-xs font-semibold', s.text)}>{s.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function Dashboard() {
  const { bands, rows, summary, lastUpdated, loading } = useMonitoring()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => statusCounts(rows), [rows])
  const filtered = useMemo(() => applyFilters(rows, filter, query), [rows, filter, query])
  const hasReal = rows.length > bands.length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        breadcrumbs={[{ label: 'Home' }, { label: 'Dashboard' }]}
        description="Facility-wide overview of residents and active wearable bands."
        actions={
          <div className="flex items-center gap-3">
            <DemoBadge />
            <span className="text-xs text-ink-faint">{hasReal ? 'Demo feed updated' : 'Updated'} {formatRelative(lastUpdated)}</span>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard label="Total Residents" value={summary?.totalResidents ?? '-'} icon="Users" tone="brand" loading={loading} />
        <StatCard label="Active Bands" value={summary?.activeBands ?? '-'} hint={hasReal ? '+ 1 real band' : undefined} icon="Watch" tone="brand" loading={loading} />
        <StatCard label="Online Devices" value={summary?.onlineDevices ?? '-'} icon="Wifi" tone="healthy" loading={loading} />
        <StatCard label="Offline Devices" value={summary?.offlineDevices ?? '-'} icon="WifiOff" tone="offline" loading={loading} />
        <StatCard label="Critical Alerts" value={summary?.criticalAlerts ?? '-'} icon="ShieldAlert" tone="critical" loading={loading} />
      </div>

      <AttentionStrip bands={bands} />

      <Card padded={false}>
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand-dark">
              <Icon name="Activity" size={17} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-ink">Live Monitoring</h2>
              <p className="text-xs text-ink-faint">
                All residents with an assigned band{hasReal && ', plus one real volunteer band'}
              </p>
            </div>
          </div>
          <MonitoringFilters
            filter={filter}
            onFilter={setFilter}
            query={query}
            onQuery={setQuery}
            counts={counts}
          />
        </div>
        {loading ? <LoadingState label="Loading residents" /> : <MonitoringTable bands={filtered} />}
      </Card>
    </div>
  )
}
