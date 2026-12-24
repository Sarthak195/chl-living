import api, { ENDPOINTS, delay } from '@/services/api'
import { IS_DEMO, TIME_RANGES } from '@/utils/constants'
import { RESIDENTS, getResidentById } from '@/mock/residents'
import { buildBand, historySeries } from '@/mock/biometricData'

export async function getPatients() {
  if (IS_DEMO) {
    await delay()
    const now = Date.now()
    return RESIDENTS.map((r) => buildBand(r, now))
  }
  const { data } = await api.get(ENDPOINTS.patients)
  return data
}

export async function getPatient(id) {
  if (IS_DEMO) {
    await delay()
    const resident = getResidentById(id)
    if (!resident) throw { status: 404, message: 'Resident not found' }
    return { resident, band: buildBand(resident, Date.now()) }
  }
  const { data } = await api.get(ENDPOINTS.patient(id))
  return data
}

export async function getPatientMetrics(id, rangeKey = '6h') {
  const range = TIME_RANGES.find((r) => r.key === rangeKey) || TIME_RANGES[1]
  if (IS_DEMO) {
    await delay()
    const resident = getResidentById(id)
    if (!resident) throw { status: 404, message: 'Resident not found' }
    return historySeries(resident, range, Date.now())
  }
  const { data } = await api.get(ENDPOINTS.patientMetrics(id), {
    params: { range: rangeKey },
  })
  return data
}
