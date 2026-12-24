import api, { ENDPOINTS, delay } from '@/services/api'
import { IS_DEMO } from '@/utils/constants'
import { RESIDENTS } from '@/mock/residents'
import { buildBand } from '@/mock/biometricData'

// Roll a list of bands up into dashboard summary counts.
export function summarize(bands) {
  const total = bands.length
  const online = bands.filter((b) => b.deviceStatus === 'online').length
  return {
    totalResidents: total,
    activeBands: bands.filter((b) => Boolean(b.deviceId)).length,
    onlineDevices: online,
    offlineDevices: total - online,
    criticalAlerts: bands.filter((b) => b.healthStatus === 'critical').length,
    warningCount: bands.filter((b) => b.healthStatus === 'warning').length,
  }
}

export async function getActiveBands() {
  if (IS_DEMO) {
    await delay()
    const now = Date.now()
    return RESIDENTS.map((r) => buildBand(r, now))
  }
  const { data } = await api.get(ENDPOINTS.activeBands)
  return data
}

export async function getDashboardSummary() {
  if (IS_DEMO) {
    await delay()
    const now = Date.now()
    return summarize(RESIDENTS.map((r) => buildBand(r, now)))
  }
  const { data } = await api.get(ENDPOINTS.dashboardSummary)
  return data
}
