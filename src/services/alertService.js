import api, { ENDPOINTS, delay } from '@/services/api'
import { IS_DEMO } from '@/utils/constants'
import { buildInitialAlerts } from '@/mock/alerts'

export async function getAlerts() {
  if (IS_DEMO) {
    await delay()
    return buildInitialAlerts(Date.now())
  }
  const { data } = await api.get(ENDPOINTS.alerts)
  return data
}

export async function acknowledgeAlert(id, acknowledgedBy) {
  if (IS_DEMO) {
    await delay(200)
    return { id, acknowledged: true, acknowledgedBy, acknowledgedAt: Date.now() }
  }
  const { data } = await api.post(ENDPOINTS.acknowledgeAlert(id), { acknowledgedBy })
  return data
}
