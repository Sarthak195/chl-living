import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDevices } from '@/services/deviceService'
import { useMonitoring } from '@/context/MonitoringContext'
import { cn, formatRelative } from '@/utils/formatters'
import PageHeader from '@/components/common/PageHeader'
import DemoBadge from '@/components/common/DemoBadge'
import Card from '@/components/common/Card'
import Icon from '@/components/common/Icon'
import SegmentedControl from '@/components/common/SegmentedControl'
import SearchInput from '@/components/common/SearchInput'
import { LoadingState } from '@/components/common/Spinner'
import EmptyState from '@/components/common/EmptyState'
import SourceTag from '@/components/common/SourceTag'

function Battery({ level, online }) {
  if (!online) return <span className="text-xs text-ink-faint">N/A</span>
  const tone = level < 20 ? 'text-critical' : level < 40 ? 'text-warning' : 'text-healthy'
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums', tone)}>
      <Icon name={level < 20 ? 'BatteryWarning' : 'BatteryMedium'} size={16} />
      {level}%
    </span>
  )
}

export default function Devices() {
  const { row } = useMonitoring().liveBand
  const [simulated, setDevices] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let active = true
    getDevices()
      .then((d) => active && setDevices(d))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const devices = useMemo(() => {
    if (!row) return simulated
    const real = {
      deviceId: row.deviceId, residentId: row.residentId, residentName: row.residentName, room: row.room,
      status: 'synced', battery: null, firmware: 'N/A', lastSync: row.lastSyncAt, source: 'band',
    }
    return [real, ...simulated]
  }, [row, simulated])

  const counts = useMemo(() => {
    const online = devices.filter((d) => d.status === 'online').length
    const offline = devices.filter((d) => d.status === 'offline').length
    return { all: devices.length, online, offline }
  }, [devices])

  const filtered = useMemo(
    () =>
      devices.filter((d) => {
        if (filter !== 'all' && d.status !== filter) return false
        const q = query.trim().toLowerCase()
        if (!q) return true
        return `${d.deviceId} ${d.residentName} ${d.room}`.toLowerCase().includes(q)
      }),
    [devices, filter, query],
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Devices"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Devices' }]}
        description="Sensor Bio bands assigned across the facility."
        actions={<DemoBadge />}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All', count: counts.all },
            { value: 'online', label: 'Online', count: counts.online },
            { value: 'offline', label: 'Offline', count: counts.offline },
          ]}
        />
        <SearchInput value={query} onChange={setQuery} placeholder="Device, resident or room" size="sm" className="sm:w-72" />
      </div>

      <Card padded={false}>
        {loading ? (
          <LoadingState label="Loading devices" />
        ) : filtered.length === 0 ? (
          <EmptyState icon="Watch" title="No devices match" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas/60 text-left text-xs font-semibold uppercase tracking-wide text-ink-faint">
                  <th className="px-4 py-2.5">Device</th>
                  <th className="px-4 py-2.5">Resident</th>
                  <th className="px-4 py-2.5">Room</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Battery</th>
                  <th className="px-4 py-2.5">Firmware</th>
                  <th className="px-4 py-2.5">Last sync</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => {
                  const online = d.status === 'online'
                  const real = d.source === 'band'
                  return (
                    <tr key={d.deviceId} className="border-b border-line/70 hover:bg-canvas">
                      <td className="px-4 py-2.5 font-medium text-ink">{d.deviceId}</td>
                      <td className="px-4 py-2.5">
                        <span className="flex items-center gap-2 whitespace-nowrap">
                          <Link to={`/patients/${d.residentId}`} className="text-brand hover:underline">{d.residentName}</Link>
                          <SourceTag source={d.source} />
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-ink-soft">{d.room}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={cn('inline-flex items-center gap-1.5 text-xs font-medium', real ? 'text-ink-soft' : online ? 'text-healthy' : 'text-offline')}
                          title={real ? 'Readings arrive in batches when the phone app uploads.' : undefined}
                        >
                          <Icon name={real ? 'RefreshCw' : online ? 'Wifi' : 'WifiOff'} size={14} />
                          {real ? 'Synced' : online ? 'Online' : 'Offline'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5"><Battery level={d.battery} online={online} /></td>
                      <td className="px-4 py-2.5 text-ink-soft">{d.firmware}</td>
                      <td className="px-4 py-2.5 text-ink-soft">{d.lastSync ? formatRelative(d.lastSync) : 'N/A'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
