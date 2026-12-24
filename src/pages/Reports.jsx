import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'
import { useMonitoring } from '@/context/MonitoringContext'
import { getAlerts } from '@/services/alertService'
import { useAuth } from '@/context/AuthContext'
import { ALERT_TYPE_LABELS, can } from '@/utils/constants'
import PageHeader from '@/components/common/PageHeader'
import DemoBadge from '@/components/common/DemoBadge'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import EmptyState from '@/components/common/EmptyState'
import { statusCounts } from '@/components/monitoring/MonitoringFilters'

const STATUS_COLORS = { normal: '#0d9488', warning: '#c2740a', critical: '#dc2626', offline: '#94a3b8' }

// Quote every field, and stop a spreadsheet reading text as a formula.
function csvField(value) {
  let text = String(value ?? '')
  if (typeof value === 'string' && /^[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

function exportCsv(bands) {
  const head = ['Resident', 'Room', 'Device', 'HR', 'HRV', 'SpO2', 'RR', 'Temp', 'Status', 'Data source', 'Last reading (UTC)']
  const rows = bands.map((b) => [
    b.residentName, b.bed ? `${b.room}/${b.bed}` : b.room, b.deviceId,
    b.vitals?.hr, b.vitals?.hrv, b.vitals?.spo2, b.vitals?.rr, b.vitals?.temp,
    b.healthStatus === 'unrated' ? 'Not assessed' : b.healthStatus,
    b.source === 'band' ? 'Real band' : 'Simulated',
    b.lastUpdate ? new Date(b.lastUpdate).toISOString() : '',
  ])
  const csv = [head, ...rows].map((r) => r.map(csvField).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'chl-monitoring-snapshot.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function Reports() {
  const { role } = useAuth()
  const { bands, rows } = useMonitoring()
  const [alerts, setAlerts] = useState([])

  useEffect(() => {
    getAlerts().then(setAlerts).catch(() => setAlerts([]))
  }, [])

  const counts = useMemo(() => statusCounts(bands), [bands])

  const dist = useMemo(
    () =>
      ['normal', 'warning', 'critical', 'offline']
        .map((k) => ({ name: k[0].toUpperCase() + k.slice(1), value: counts[k] || 0, color: STATUS_COLORS[k] }))
        .filter((d) => d.value > 0),
    [counts],
  )

  const byType = useMemo(() => {
    const m = {}
    for (const a of alerts) m[a.type] = (m[a.type] || 0) + 1
    return Object.entries(m).map(([type, count]) => ({ name: ALERT_TYPE_LABELS[type] || type, count }))
  }, [alerts])

  if (!can(role, 'viewReports')) {
    return (
      <div className="space-y-5">
        <PageHeader title="Reports" breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Reports' }]} />
        <EmptyState icon="ShieldAlert" title="No access to reports" hint="Reports are available to nurses and administrators." />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Reports' }]}
        description="Operational overview and exports."
        actions={
          <div className="flex items-center gap-2">
            <DemoBadge />
            <Button size="sm" variant="secondary" icon="Download" onClick={() => exportCsv(rows)}>Export CSV</Button>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-2 text-sm font-bold text-ink">Health Status Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={dist} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  {dist.map((d) => (
                    <Cell key={d.name} fill={d.color} stroke="#ffffff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-4">
            {dist.map((d) => (
              <span key={d.name} className="flex items-center gap-1.5 text-xs text-ink-soft">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: d.color }} />
                {d.name} <span className="font-semibold tabular-nums text-ink">{d.value}</span>
              </span>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-2 text-sm font-bold text-ink">Alerts by Type</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byType} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} layout="vertical">
                <CartesianGrid stroke="#eef2f7" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#8a98ab' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} tickLine={false} axisLine={false} width={120} />
                <Tooltip cursor={{ fill: '#f4f7fb' }} />
                <Bar dataKey="count" fill="#0e7490" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <p className="text-sm text-ink-soft">
          These summaries are generated from the current demo feed. When the Go backend is connected,
          reports will draw from stored historical data and support scheduled exports and audit logs.
          {rows.length > bands.length &&
            ' The charts cover simulated residents only. The real band appears in the CSV export, marked Real band.'}
        </p>
      </Card>
    </div>
  )
}
