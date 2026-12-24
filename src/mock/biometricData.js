// DEMO biometric simulator. Produces realistic-looking vitals that vary around
// each resident's baseline. This is simulated data, never real measurements.

import { overallStatus } from '@/utils/formatters'

const NULL_VITALS = { hr: null, hrv: null, spo2: null, rr: null, temp: null }

function noise(amp) {
  return (Math.random() * 2 - 1) * amp
}
function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}
function round(v, d = 0) {
  const f = 10 ** d
  return Math.round(v * f) / f
}

// Is the band online right now? Offline-scenario residents stay offline.
export function deviceOnline(resident) {
  return resident.scenario !== 'offline'
}

// Current reading jittered around the resident's baseline.
export function liveReading(resident, _now) {
  const b = resident.baseline
  return {
    hr: round(clamp(b.hr + noise(4), 35, 180)),
    hrv: round(clamp(b.hrv + noise(5), 5, 120)),
    spo2: round(clamp(b.spo2 + noise(1), 70, 100)),
    rr: round(clamp(b.rr + noise(1.5), 6, 40)),
    temp: round(clamp(b.temp + noise(0.2), 28, 41), 1),
  }
}

// A full "band" row: resident identity + current reading + derived status.
export function buildBand(resident, now = Date.now()) {
  const online = deviceOnline(resident)
  const vitals = online ? liveReading(resident, now) : { ...NULL_VITALS }
  const deviceStatus = online ? 'online' : 'offline'
  const lastUpdate = online ? now : now - 12 * 60 * 1000
  return {
    residentId: resident.id,
    residentName: resident.name,
    gender: resident.gender,
    dob: resident.dob,
    room: resident.room,
    bed: resident.bed,
    deviceId: resident.deviceId,
    assignedNurse: resident.assignedNurse,
    photo: resident.photo,
    vitals,
    deviceStatus,
    lastUpdate,
    healthStatus: overallStatus({ vitals, deviceStatus, lastUpdate, now }),
    source: 'demo',
  }
}

// Historical time series for the charts over a given TIME_RANGES entry.
export function historySeries(resident, range, now = Date.now()) {
  const n = range.points
  const step = range.ms / n
  const b = resident.baseline
  const out = []
  for (let i = 0; i < n; i++) {
    const t = now - range.ms + i * step
    const phase = (i / n) * Math.PI * 2
    out.push({
      t,
      hr: round(clamp(b.hr + Math.sin(phase * 1.3) * 4 + noise(3), 35, 180)),
      hrv: round(clamp(b.hrv + Math.cos(phase) * 5 + noise(4), 5, 120)),
      spo2: round(clamp(b.spo2 + Math.sin(phase * 0.7) * 1.2 + noise(0.8), 70, 100)),
      rr: round(clamp(b.rr + Math.sin(phase * 1.1) * 1.5 + noise(1), 6, 40)),
      temp: round(clamp(b.temp + Math.sin(phase * 0.5) * 0.3 + noise(0.15), 28, 41), 1),
    })
  }
  return out
}
