import {
  DEMO_THRESHOLDS,
  HEALTH_STATUS,
  METRIC_ORDER,
  STALE_AFTER_MS,
} from '@/utils/constants'

// Tiny classnames helper (avoids an extra dependency).
export function cn(...parts) {
  return parts.filter(Boolean).join(' ')
}

export function formatValue(value, { decimals = 0, fallback = 'N/A' } = {}) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return fallback
  return Number(value).toFixed(decimals)
}

export function formatClock(ts) {
  if (!ts) return 'N/A'
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function formatDateTime(ts) {
  if (!ts) return 'N/A'
  return new Date(ts).toLocaleString([], {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

// Clock time today, date and time for anything older.
export function formatWhen(ts) {
  if (!ts) return 'N/A'
  const today = new Date(ts).toDateString() === new Date().toDateString()
  return today ? formatClock(ts) : formatDateTime(ts)
}

export function formatDate(ts, opts) {
  if (!ts) return 'N/A'
  return new Date(ts).toLocaleDateString(
    [],
    opts || { year: 'numeric', month: 'short', day: 'numeric' },
  )
}

export function formatRelative(ts, now = Date.now()) {
  if (!ts) return 'never'
  const diff = Math.max(0, now - new Date(ts).getTime())
  const s = Math.floor(diff / 1000)
  if (s < 10) return 'just now'
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

export function ageFromDOB(dob) {
  if (!dob) return null
  const d = new Date(dob)
  const diff = Date.now() - d.getTime()
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000))
}

function inBand(value, band) {
  return value >= band[0] && value <= band[1]
}

// Status for one metric value under DEMO thresholds.
export function vitalStatus(metricKey, value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return HEALTH_STATUS.OFFLINE
  }
  const t = DEMO_THRESHOLDS[metricKey]
  if (!t) return HEALTH_STATUS.NORMAL
  if (inBand(value, t.normal)) return HEALTH_STATUS.NORMAL
  if (t.critical?.some((b) => inBand(value, b))) return HEALTH_STATUS.CRITICAL
  if (t.warning?.some((b) => inBand(value, b))) return HEALTH_STATUS.WARNING
  return HEALTH_STATUS.WARNING
}

const RANK = { normal: 0, offline: 1, warning: 2, critical: 3 }

// Overall status from a vitals object plus device + freshness state.
export function overallStatus({ vitals, deviceStatus, lastUpdate, now = Date.now() }) {
  if (deviceStatus === 'offline') return HEALTH_STATUS.OFFLINE
  if (lastUpdate && now - new Date(lastUpdate).getTime() > STALE_AFTER_MS) {
    return HEALTH_STATUS.OFFLINE
  }
  let worst = HEALTH_STATUS.NORMAL
  for (const key of METRIC_ORDER) {
    const s = vitalStatus(key, vitals?.[key])
    if (s === HEALTH_STATUS.OFFLINE) continue
    if (RANK[s] > RANK[worst]) worst = s
  }
  return worst
}

export function isStale(lastUpdate, now = Date.now(), after = STALE_AFTER_MS) {
  if (!lastUpdate) return true
  return now - new Date(lastUpdate).getTime() > after
}

// Tailwind class bundles per status. Consumed by StatusBadge, MetricTile, rows.
export const STATUS_STYLES = {
  normal: { label: 'Normal', text: 'text-healthy', bg: 'bg-healthy-soft', dot: 'bg-healthy', border: 'border-healthy/30' },
  warning: { label: 'Warning', text: 'text-warning', bg: 'bg-warning-soft', dot: 'bg-warning', border: 'border-warning/30' },
  critical: { label: 'Critical', text: 'text-critical', bg: 'bg-critical-soft', dot: 'bg-critical', border: 'border-critical/30' },
  offline: { label: 'Offline', text: 'text-offline', bg: 'bg-offline-soft', dot: 'bg-offline', border: 'border-offline/30' },
  // The real band: placeholder thresholds must not grade a real person.
  unrated: { label: 'Not assessed', text: 'text-ink-soft', bg: 'bg-canvas', dot: 'bg-ink-faint', border: 'border-line-strong' },
}

export function statusStyle(status) {
  return STATUS_STYLES[status] || STATUS_STYLES.offline
}

// Why a real band's value is missing: two metrics it never sends, the others have no reading yet.
export function missingReason(metricKey) {
  return metricKey === 'spo2' || metricKey === 'temp' ? 'Not reported by this band' : 'No recent reading'
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}
