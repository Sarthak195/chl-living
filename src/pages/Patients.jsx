import { useMemo, useState } from 'react'
import { useMonitoring } from '@/context/MonitoringContext'
import PageHeader from '@/components/common/PageHeader'
import DemoBadge from '@/components/common/DemoBadge'
import { LoadingState } from '@/components/common/Spinner'
import EmptyState from '@/components/common/EmptyState'
import PatientCard from '@/components/patients/PatientCard'
import MonitoringFilters, { statusCounts, applyFilters } from '@/components/monitoring/MonitoringFilters'

export default function Patients() {
  const { bands, rows, loading } = useMonitoring()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => statusCounts(rows), [rows])
  const filtered = useMemo(() => applyFilters(rows, filter, query), [rows, filter, query])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Patients"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Patients' }]}
        description={`All residents enrolled in wearable monitoring${
          rows.length > bands.length ? ', plus one real volunteer band' : ''
        }.`}
        actions={<DemoBadge />}
      />

      <MonitoringFilters
        filter={filter}
        onFilter={setFilter}
        query={query}
        onQuery={setQuery}
        counts={counts}
      />

      {loading ? (
        <LoadingState label="Loading residents" />
      ) : filtered.length === 0 ? (
        <EmptyState icon="Users" title="No residents match these filters" hint="Adjust the status filter or search." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((b) => (
            <PatientCard key={b.residentId} band={b} />
          ))}
        </div>
      )}
    </div>
  )
}
