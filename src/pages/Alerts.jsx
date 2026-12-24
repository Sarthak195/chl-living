import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAlerts, acknowledgeAlert } from '@/services/alertService'
import { useAuth } from '@/context/AuthContext'
import { ALERT_TYPE_LABELS, IS_DEMO, SEVERITY, can } from '@/utils/constants'
import { cn, formatRelative, formatDateTime } from '@/utils/formatters'
import PageHeader from '@/components/common/PageHeader'
import DemoBadge from '@/components/common/DemoBadge'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import Icon from '@/components/common/Icon'
import SegmentedControl from '@/components/common/SegmentedControl'
import EmptyState from '@/components/common/EmptyState'
import SourceTag from '@/components/common/SourceTag'
import { LoadingState } from '@/components/common/Spinner'

const SEV_META = {
  critical: { icon: 'Siren', text: 'text-critical', bg: 'bg-critical-soft', ring: 'border-critical/30' },
  warning: { icon: 'AlertTriangle', text: 'text-warning', bg: 'bg-warning-soft', ring: 'border-warning/30' },
  info: { icon: 'CircleAlert', text: 'text-ink-soft', bg: 'bg-canvas', ring: 'border-line' },
}

function AlertRow({ alert, onAck, canAck }) {
  const s = SEV_META[alert.severity] || SEV_META.info
  return (
    <div className={cn('flex items-start gap-3 border-l-4 px-4 py-3', s.ring)}>
      <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', s.bg, s.text)}>
        <Icon name={s.icon} size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2">
          <span className="text-sm font-semibold text-ink">{ALERT_TYPE_LABELS[alert.type]}</span>
          <span className={cn('rounded px-1.5 py-0.5 text-[11px] font-bold uppercase', s.bg, s.text)}>{alert.severity}</span>
        </div>
        <p className="mt-0.5 text-sm text-ink-soft">{alert.message}</p>
        <p className="mt-1 text-xs text-ink-faint">
          <Link to={`/patients/${alert.residentId}`} className="font-medium text-brand hover:underline">
            {alert.residentName}
          </Link>{' '}
          <SourceTag source={IS_DEMO ? 'demo' : null} />{' '}
          &middot; Room {alert.room} &middot; {alert.deviceId} &middot; {formatRelative(alert.ts)}
        </p>
      </div>
      <div className="shrink-0 text-right">
        {alert.acknowledged ? (
          <span className="inline-flex items-center gap-1 text-xs text-healthy">
            <Icon name="CheckCircle2" size={14} /> Acknowledged
          </span>
        ) : canAck ? (
          <Button size="sm" variant="secondary" onClick={() => onAck(alert.id)}>Acknowledge</Button>
        ) : (
          <span className="text-xs text-ink-faint">Open</span>
        )}
      </div>
    </div>
  )
}

export default function Alerts() {
  const { user, role } = useAuth()
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sev, setSev] = useState('all')
  const [ackFilter, setAckFilter] = useState('all')

  useEffect(() => {
    let active = true
    getAlerts()
      .then((a) => active && setAlerts(a))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  async function ack(id) {
    const res = await acknowledgeAlert(id, user?.name)
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true, acknowledgedBy: res.acknowledgedBy } : a)))
  }

  const filtered = useMemo(
    () =>
      alerts.filter((a) => {
        if (sev !== 'all' && a.severity !== sev) return false
        if (ackFilter === 'open' && a.acknowledged) return false
        if (ackFilter === 'ack' && !a.acknowledged) return false
        return true
      }),
    [alerts, sev, ackFilter],
  )

  const openCount = alerts.filter((a) => !a.acknowledged).length
  const canAck = can(role, 'acknowledgeAlerts')

  return (
    <div className="space-y-5">
      <PageHeader
        title="Alerts & Notifications"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Alerts' }]}
        description={`${openCount} open alert${openCount === 1 ? '' : 's'} requiring attention.`}
        actions={<DemoBadge />}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl
          size="sm"
          value={sev}
          onChange={setSev}
          options={[
            { value: 'all', label: 'All' },
            { value: SEVERITY.CRITICAL, label: 'Critical' },
            { value: SEVERITY.WARNING, label: 'Warning' },
            { value: SEVERITY.INFO, label: 'Info' },
          ]}
        />
        <SegmentedControl
          size="sm"
          value={ackFilter}
          onChange={setAckFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'open', label: 'Open' },
            { value: 'ack', label: 'Acknowledged' },
          ]}
        />
      </div>

      <Card padded={false}>
        {loading ? (
          <LoadingState label="Loading alerts" />
        ) : filtered.length === 0 ? (
          <EmptyState icon="CheckCircle2" title="No alerts here" hint="Nothing matches these filters right now." />
        ) : (
          <div className="divide-y divide-line">
            {filtered.map((a) => (
              <AlertRow key={a.id} alert={a} onAck={ack} canAck={canAck} />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
