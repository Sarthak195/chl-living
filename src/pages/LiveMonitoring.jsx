import { useMemo, useState } from 'react'
import { useMonitoring } from '@/context/MonitoringContext'
import { formatRelative } from '@/utils/formatters'
import PageHeader from '@/components/common/PageHeader'
import DemoBadge from '@/components/common/DemoBadge'
import ConnectionStatus from '@/components/common/ConnectionStatus'
import Card from '@/components/common/Card'
import { LoadingState } from '@/components/common/Spinner'
import MonitoringTable from '@/components/monitoring/MonitoringTable'
import MonitoringFilters, { statusCounts, applyFilters } from '@/components/monitoring/MonitoringFilters'

export default function LiveMonitoring() {
  const { bands, rows, status, lastUpdated, loading } = useMonitoring()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => statusCounts(rows), [rows])
  const filtered = useMemo(() => applyFilters(rows, filter, query), [rows, filter, query])
  const hasReal = rows.length > bands.length
  const shownReal = filtered.filter((b) => b.source === 'band').length

  return (
    <div className="space-y-5">
      <PageHeader
        title="Live Monitoring"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Live Monitoring' }]}
        description={`Real-time vitals for every resident with an active band. Updates automatically.${
          hasReal ? ' The real band updates in batches.' : ''
        }`}
        actions={
          <div className="flex items-center gap-3">
            <DemoBadge />
            <ConnectionStatus status={status} />
          </div>
        }
      />

      <Card padded={false}>
        <div className="border-b border-line p-4">
          <MonitoringFilters
            filter={filter}
            onFilter={setFilter}
            query={query}
            onQuery={setQuery}
            counts={counts}
          />
        </div>
        {loading ? (
          <LoadingState label="Connecting to monitoring feed" />
        ) : (
          <MonitoringTable bands={filtered} />
        )}
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 text-xs text-ink-faint">
          <span>
            Showing {filtered.length - shownReal} of {bands.length} residents{shownReal > 0 && ' + 1 real band'}
          </span>
          <span>{hasReal ? 'Demo feed updated' : 'Last update'} {formatRelative(lastUpdated)}</span>
        </div>
      </Card>
    </div>
  )
}
