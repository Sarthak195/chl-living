import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useMonitoring } from '@/context/MonitoringContext'
import { DATA_MODE, DEMO_THRESHOLDS, METRICS, METRIC_ORDER, ROLE_LABELS, can } from '@/utils/constants'
import { cn } from '@/utils/formatters'
import PageHeader from '@/components/common/PageHeader'
import Card from '@/components/common/Card'
import Avatar from '@/components/common/Avatar'
import Icon from '@/components/common/Icon'
import Button from '@/components/common/Button'

function Toggle({ checked, onChange, label, hint }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between py-2.5 text-left"
    >
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {hint && <span className="block text-xs text-ink-faint">{hint}</span>}
      </span>
      <span className={cn('relative h-5 w-9 rounded-full transition-colors', checked ? 'bg-brand' : 'bg-line-strong')}>
        <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform', checked ? 'translate-x-4' : 'translate-x-0.5')} />
      </span>
    </button>
  )
}

function LiveBandSetting() {
  const { status, row, error, openDialog, disconnect, refresh } = useMonitoring().liveBand
  let text = error || 'Not connected'
  if (status === 'loading') text = 'Connecting'
  if (row) text = `Connected: ${row.residentName}${error ? `. Could not refresh: ${error}` : ''}`
  return (
    <>
      <dt className="text-ink-faint">Live band</dt>
      <dd className="flex flex-wrap items-center gap-2 text-ink">
        <span>{text}</span>
        {status === 'locked' && <Button size="sm" variant="secondary" onClick={openDialog}>Connect</Button>}
        {status === 'error' && <Button size="sm" variant="secondary" onClick={refresh}>Try again</Button>}
        {status !== 'locked' && <Button size="sm" variant="secondary" onClick={disconnect}>Disconnect</Button>}
      </dd>
    </>
  )
}

function fmtBand(band) {
  const lo = band[0] === -Infinity ? 'min' : band[0]
  const hi = band[1] === Infinity ? 'max' : band[1]
  return `${lo} to ${hi}`
}

export default function Settings() {
  const { user, role } = useAuth()
  const { liveBand } = useMonitoring()
  const [prefs, setPrefs] = useState({ critical: true, warning: true, offline: true, missedMeds: false })

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Settings' }]}
        description="Profile, notifications and monitoring configuration."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-sm font-bold text-ink">Profile</h3>
          <div className="flex items-center gap-3">
            <Avatar name={user?.name || 'User'} size={48} />
            <div>
              <p className="text-sm font-semibold text-ink">{user?.name}</p>
              <p className="text-xs text-ink-faint">{user?.email}</p>
              <span className="mt-1 inline-block rounded-md bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-dark">
                {ROLE_LABELS[role]}
              </span>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="mb-1 text-sm font-bold text-ink">Notifications</h3>
          <div className="divide-y divide-line">
            <Toggle checked={prefs.critical} onChange={(v) => setPrefs((p) => ({ ...p, critical: v }))} label="Critical health alerts" hint="SpO2, heart rate and SOS events" />
            <Toggle checked={prefs.warning} onChange={(v) => setPrefs((p) => ({ ...p, warning: v }))} label="Warning alerts" hint="Readings drifting out of range" />
            <Toggle checked={prefs.offline} onChange={(v) => setPrefs((p) => ({ ...p, offline: v }))} label="Device disconnected" hint="Band goes offline or sync fails" />
            <Toggle checked={prefs.missedMeds} onChange={(v) => setPrefs((p) => ({ ...p, missedMeds: v }))} label="Missed medication reminders" />
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-ink">Monitoring Thresholds</h3>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-warning/40 bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning">
            <Icon name="AlertTriangle" size={13} /> Demonstration values, not clinically validated
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-semibold uppercase tracking-wide text-ink-faint">
                <th className="py-2 pr-4">Metric</th>
                <th className="py-2 pr-4 text-healthy">Normal</th>
                <th className="py-2 pr-4 text-warning">Warning</th>
                <th className="py-2 text-critical">Critical</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {METRIC_ORDER.map((k) => {
                const t = DEMO_THRESHOLDS[k]
                return (
                  <tr key={k}>
                    <td className="py-2 pr-4 font-medium text-ink">{METRICS[k].label} <span className="text-ink-faint">({METRICS[k].unit})</span></td>
                    <td className="py-2 pr-4 tabular-nums text-ink-soft">{fmtBand(t.normal)}</td>
                    <td className="py-2 pr-4 tabular-nums text-ink-soft">{t.warning.map(fmtBand).join(', ')}</td>
                    <td className="py-2 tabular-nums text-ink-soft">{t.critical.map(fmtBand).join(', ')}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {can(role, 'manageConfig') && (
          <p className="mt-3 text-xs text-ink-faint">
            As an administrator you will be able to edit these once the clinical team provides approved rules.
          </p>
        )}
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-bold text-ink">Data Source</h3>
        <dl className="grid grid-cols-1 gap-y-2 text-sm sm:grid-cols-2">
          <dt className="text-ink-faint">Mode</dt>
          <dd>
            <span className={cn('rounded-md px-2 py-0.5 text-xs font-semibold', DATA_MODE === 'demo' ? 'bg-warning-soft text-warning' : 'bg-healthy-soft text-healthy')}>
              {DATA_MODE === 'demo' ? (liveBand.row ? 'Demo (simulated residents)' : 'Demo (simulated data)') : 'API (Go backend)'}
            </span>
          </dd>
          <dt className="text-ink-faint">API base URL</dt>
          <dd className="truncate text-ink">{import.meta.env.VITE_API_BASE_URL || 'not configured'}</dd>
          <dt className="text-ink-faint">Live stream</dt>
          <dd className="truncate text-ink">{import.meta.env.VITE_WS_URL || 'not configured'}</dd>
          <LiveBandSetting />
        </dl>
        <p className="mt-3 text-xs text-ink-faint">
          Switch modes with the VITE_DATA_MODE environment variable. The UI consumes the same service
          layer either way.
        </p>
      </Card>
    </div>
  )
}
