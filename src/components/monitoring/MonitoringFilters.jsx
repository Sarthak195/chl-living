import SearchInput from '@/components/common/SearchInput'
import SegmentedControl from '@/components/common/SegmentedControl'

export const STATUS_FILTERS = ['all', 'normal', 'warning', 'critical', 'offline']

// Counts per status from a list of bands.
export function statusCounts(bands) {
  const c = { all: bands.length, normal: 0, warning: 0, critical: 0, offline: 0 }
  for (const b of bands) c[b.healthStatus] = (c[b.healthStatus] || 0) + 1
  return c
}

// Applies the active status filter and the text query to the bands.
export function applyFilters(bands, filter, query) {
  const q = query.trim().toLowerCase()
  return bands.filter((b) => {
    if (filter !== 'all' && b.healthStatus !== filter) return false
    if (!q) return true
    return (
      b.residentName.toLowerCase().includes(q) ||
      b.room.toLowerCase().includes(q) ||
      b.deviceId.toLowerCase().includes(q)
    )
  })
}

const LABELS = { all: 'All', normal: 'Normal', warning: 'Warning', critical: 'Critical', offline: 'Offline' }

export default function MonitoringFilters({ filter, onFilter, query, onQuery, counts, showSearch = true }) {
  const options = STATUS_FILTERS.map((s) => ({ value: s, label: LABELS[s], count: counts?.[s] }))
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <SegmentedControl options={options} value={filter} onChange={onFilter} size="sm" />
      {showSearch && (
        <SearchInput
          value={query}
          onChange={onQuery}
          placeholder="Name, room or device ID"
          size="sm"
          className="sm:w-72"
        />
      )}
    </div>
  )
}
