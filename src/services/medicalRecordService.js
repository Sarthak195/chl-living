import api, { ENDPOINTS, delay } from '@/services/api'
import { IS_DEMO } from '@/utils/constants'
import { getResidentById, buildMedicalRecord } from '@/mock/residents'

export async function getMedicalRecord(id) {
  if (IS_DEMO) {
    await delay()
    const resident = getResidentById(id)
    if (!resident) throw { status: 404, message: 'Resident not found' }
    return buildMedicalRecord(resident)
  }
  const { data } = await api.get(ENDPOINTS.patientRecords(id))
  return data
}

// Demo upload: validates the file client-side and echoes a document entry.
// Real uploads go to the Go backend (e.g. multipart or a signed S3 URL).
export async function uploadDocument(id, file) {
  const MAX = 10 * 1024 * 1024
  const allowed = ['application/pdf', 'image/png', 'image/jpeg']
  if (!file) throw { status: 400, message: 'No file selected' }
  if (!allowed.includes(file.type)) throw { status: 415, message: 'Only PDF, PNG or JPEG are allowed' }
  if (file.size > MAX) throw { status: 413, message: 'File exceeds the 10 MB limit' }

  if (IS_DEMO) {
    await delay(600)
    return {
      name: file.name,
      type: file.type === 'application/pdf' ? 'pdf' : 'image',
      date: new Date().toISOString().slice(0, 10),
      sizeKB: Math.round(file.size / 1024),
    }
  }
  const form = new FormData()
  form.append('document', file)
  const { data } = await api.post(ENDPOINTS.patientRecords(id), form)
  return data
}
