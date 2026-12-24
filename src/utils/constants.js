// CHL Urja app-wide constants.
//
// NOTE ON THRESHOLDS: DEMO_THRESHOLDS below are configurable demonstration
// placeholders, NOT clinically validated medical rules. They exist only to
// drive the demo UI. Replace with approved rules when the clinical team
// provides them.

export const DATA_MODE = import.meta.env.VITE_DATA_MODE || 'demo'
export const IS_DEMO = DATA_MODE !== 'api'

// The one real band. It uploads in batches, so it is stale only after hours.
export const LIVE_BAND_URL = import.meta.env.VITE_LIVE_BAND_URL || '/api/v1/live-band.json'
export const LIVE_BAND_ID = 'band-1'
export const BAND_STALE_MS = 2 * 60 * 60 * 1000

export const ROLES = { ADMIN: 'admin', NURSE: 'nurse', STAFF: 'staff' }

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.NURSE]: 'Nurse',
  [ROLES.STAFF]: 'Staff',
}

export const HEALTH_STATUS = {
  NORMAL: 'normal',
  WARNING: 'warning',
  CRITICAL: 'critical',
  OFFLINE: 'offline',
}

export const DEVICE_STATUS = { ONLINE: 'online', OFFLINE: 'offline' }

// Sidebar navigation. `roles` controls which roles see each item.
export const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', path: '/', icon: 'LayoutDashboard', roles: [ROLES.ADMIN, ROLES.NURSE, ROLES.STAFF] },
  { key: 'live', label: 'Live Monitoring', path: '/live', icon: 'Activity', roles: [ROLES.ADMIN, ROLES.NURSE, ROLES.STAFF] },
  { key: 'patients', label: 'Patients', path: '/patients', icon: 'Users', roles: [ROLES.ADMIN, ROLES.NURSE, ROLES.STAFF] },
  { key: 'records', label: 'Medical Records', path: '/records', icon: 'ClipboardList', roles: [ROLES.ADMIN, ROLES.NURSE, ROLES.STAFF] },
  { key: 'devices', label: 'Devices', path: '/devices', icon: 'Watch', roles: [ROLES.ADMIN, ROLES.NURSE, ROLES.STAFF] },
  { key: 'alerts', label: 'Alerts', path: '/alerts', icon: 'BellRing', roles: [ROLES.ADMIN, ROLES.NURSE, ROLES.STAFF] },
  { key: 'reports', label: 'Reports', path: '/reports', icon: 'BarChart3', roles: [ROLES.ADMIN, ROLES.NURSE] },
  { key: 'settings', label: 'Settings', path: '/settings', icon: 'Settings', roles: [ROLES.ADMIN, ROLES.NURSE, ROLES.STAFF] },
]

// Role capabilities for role-aware UI. The Go backend must enforce these too;
// client-side checks are for UX, not security.
export const CAPABILITIES = {
  [ROLES.ADMIN]: {
    manageUsers: true, manageDevices: true, manageResidents: true,
    viewAllRecords: true, editRecords: true, acknowledgeAlerts: true,
    addCareNotes: true, manageConfig: true, viewReports: true, uploadDocuments: true,
  },
  [ROLES.NURSE]: {
    manageUsers: false, manageDevices: false, manageResidents: false,
    viewAllRecords: true, editRecords: true, acknowledgeAlerts: true,
    addCareNotes: true, manageConfig: false, viewReports: true, uploadDocuments: true,
  },
  [ROLES.STAFF]: {
    manageUsers: false, manageDevices: false, manageResidents: false,
    viewAllRecords: false, editRecords: false, acknowledgeAlerts: false,
    addCareNotes: false, manageConfig: false, viewReports: false, uploadDocuments: false,
  },
}

export function can(role, capability) {
  return Boolean(CAPABILITIES[role]?.[capability])
}

export function navForRole(role) {
  return NAV_ITEMS.filter((item) => item.roles.includes(role))
}

// Metric definitions. `icon` is a lucide-react icon name resolved in the UI.
export const METRICS = {
  hr: { key: 'hr', label: 'Heart Rate', short: 'HR', unit: 'bpm', icon: 'HeartPulse', decimals: 0 },
  hrv: { key: 'hrv', label: 'Heart Rate Variability', short: 'HRV', unit: 'ms', icon: 'Waves', decimals: 0 },
  spo2: { key: 'spo2', label: 'SpO2', short: 'SpO2', unit: '%', icon: 'Droplet', decimals: 0 },
  rr: { key: 'rr', label: 'Respiratory Rate', short: 'RR', unit: 'br/min', icon: 'Wind', decimals: 0 },
  temp: { key: 'temp', label: 'Skin Temperature', short: 'Temp', unit: '\u00B0C', icon: 'Thermometer', decimals: 1 },
}

export const METRIC_ORDER = ['hr', 'hrv', 'spo2', 'rr', 'temp']

// DEMONSTRATION thresholds only (see file header). Bands are inclusive.
export const DEMO_THRESHOLDS = {
  hr: { normal: [60, 100], warning: [[50, 59], [101, 120]], critical: [[-Infinity, 49], [121, Infinity]] },
  hrv: { normal: [40, Infinity], warning: [[20, 39]], critical: [[-Infinity, 19]] },
  spo2: { normal: [95, 100], warning: [[90, 94]], critical: [[-Infinity, 89]] },
  rr: { normal: [12, 20], warning: [[8, 11], [21, 24]], critical: [[-Infinity, 7], [25, Infinity]] },
  temp: { normal: [32, 37.5], warning: [[30, 31.9], [37.6, 38.5]], critical: [[-Infinity, 29.9], [38.6, Infinity]] },
}

export const TIME_RANGES = [
  { key: '1h', label: 'Last 1 hour', ms: 60 * 60 * 1000, points: 60 },
  { key: '6h', label: 'Last 6 hours', ms: 6 * 60 * 60 * 1000, points: 72 },
  { key: '24h', label: 'Last 24 hours', ms: 24 * 60 * 60 * 1000, points: 96 },
  { key: '7d', label: 'Last 7 days', ms: 7 * 24 * 60 * 60 * 1000, points: 84 },
]

export const ALERT_TYPES = {
  CRITICAL_VITAL: 'critical_vital',
  ABNORMAL_VITAL: 'abnormal_vital',
  DEVICE_DISCONNECTED: 'device_disconnected',
  SYNC_FAILURE: 'sync_failure',
  MISSED_MEDICATION: 'missed_medication',
  SOS: 'sos',
}

export const ALERT_TYPE_LABELS = {
  [ALERT_TYPES.CRITICAL_VITAL]: 'Critical vital',
  [ALERT_TYPES.ABNORMAL_VITAL]: 'Abnormal reading',
  [ALERT_TYPES.DEVICE_DISCONNECTED]: 'Device disconnected',
  [ALERT_TYPES.SYNC_FAILURE]: 'Band sync failure',
  [ALERT_TYPES.MISSED_MEDICATION]: 'Missed medication',
  [ALERT_TYPES.SOS]: 'SOS / Emergency',
}

export const SEVERITY = { CRITICAL: 'critical', WARNING: 'warning', INFO: 'info' }

// A reading is considered stale after this long without a fresh update.
export const STALE_AFTER_MS = 45 * 1000
