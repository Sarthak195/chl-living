// DEMO alerts derived from resident scenarios plus a few canned samples.

import { RESIDENTS } from '@/mock/residents'
import { ALERT_TYPES, SEVERITY } from '@/utils/constants'

let seq = 1
function mk(r, type, severity, message, ts, acknowledged) {
  return {
    id: 'a' + seq++,
    residentId: r.id,
    residentName: r.name,
    room: r.room,
    deviceId: r.deviceId,
    type,
    severity,
    message,
    ts,
    acknowledged,
    acknowledgedBy: acknowledged ? r.assignedNurse : null,
  }
}

export function buildInitialAlerts(now = Date.now()) {
  seq = 1
  const min = (m) => now - m * 60 * 1000
  const list = []
  for (const r of RESIDENTS) {
    if (r.scenario === 'critical') {
      list.push(mk(r, ALERT_TYPES.CRITICAL_VITAL, SEVERITY.CRITICAL, 'SpO2 dropped below 90%, sustained', min(3), false))
    }
    if (r.scenario === 'offline') {
      list.push(mk(r, ALERT_TYPES.DEVICE_DISCONNECTED, SEVERITY.WARNING, `Band ${r.deviceId} lost connection`, min(12), false))
    }
    if (r.scenario === 'warning') {
      list.push(mk(r, ALERT_TYPES.ABNORMAL_VITAL, SEVERITY.WARNING, 'Respiratory rate elevated above range', min(20), Math.random() > 0.5))
    }
  }
  list.push(mk(RESIDENTS[0], ALERT_TYPES.MISSED_MEDICATION, SEVERITY.INFO, 'Afternoon medication not confirmed', min(42), true))
  list.push(mk(RESIDENTS[7], ALERT_TYPES.SOS, SEVERITY.CRITICAL, 'SOS button pressed on band', min(58), true))
  list.push(mk(RESIDENTS[6], ALERT_TYPES.SYNC_FAILURE, SEVERITY.WARNING, 'Band sync failed 3 times', min(33), false))
  return list.sort((a, b) => b.ts - a.ts)
}
