import api, { ENDPOINTS, delay } from '@/services/api'
import { IS_DEMO } from '@/utils/constants'
import { RESIDENTS } from '@/mock/residents'
import { deviceOnline } from '@/mock/biometricData'

function batteryFor(resident, online) {
  if (!online) return 0
  // Stable-ish battery seeded from the device id digits.
  const seed = Number(resident.deviceId.replace(/\D/g, '')) % 60
  return 40 + seed
}

export async function getDevices() {
  if (IS_DEMO) {
    await delay()
    const now = Date.now()
    return RESIDENTS.map((r) => {
      const online = deviceOnline(r)
      return {
        deviceId: r.deviceId,
        model: 'Sensor Bio Band',
        source: 'demo',
        residentId: r.id,
        residentName: r.name,
        room: r.room,
        status: online ? 'online' : 'offline',
        battery: batteryFor(r, online),
        firmware: '2.4.1',
        lastSync: online ? now - 15 * 1000 : now - 12 * 60 * 1000,
      }
    })
  }
  const { data } = await api.get(ENDPOINTS.devices)
  return data
}
