// The one real Sensor Bio band (schema 1).
// Everything here is a real reading or null. Nothing is estimated or filled in.

import { LIVE_BAND_URL, METRIC_ORDER } from '@/utils/constants'

const CODE_KEY = 'chl.band.code' // AuthContext.logout removes the same key.
const GAP_MS = 90 * 60 * 1000
const BAD_CODE = 'That code was not accepted.'
const NO_DATA = 'No band data has been synced yet.'
const FAILED = 'The live band could not be loaded.'

export function readCode() {
  try {
    return (localStorage.getItem(CODE_KEY) || '').trim()
  } catch {
    return ''
  }
}

export function storeCode(code) {
  try {
    if (code) localStorage.setItem(CODE_KEY, code)
    else localStorage.removeItem(CODE_KEY)
  } catch {
    // Storage may be unavailable; the code then lives in memory only.
  }
}

const num = (v) => (Number.isFinite(v) ? v : null)

// Checked once here, so a broken file can never crash a screen.
function normalize(body) {
  const series = {}
  const latest = {}
  for (const key of METRIC_ORDER) {
    const r = body.latest?.[key]
    latest[key] = Number.isFinite(r?.value) && Number.isFinite(r?.at) ? { value: r.value, at: r.at } : null
    const points = body.series?.[key]
    series[key] = Array.isArray(points)
      ? points
          .filter((p) => Number.isFinite(p?.[0]) && Number.isFinite(p?.[1]))
          .sort((a, b) => a[0] - b[0])
          .slice(-20000)
      : []
  }
  const days = (Array.isArray(body.days) ? body.days : [])
    .filter((d) => typeof d?.date === 'string')
    .slice(0, 7)
    .map((d) => ({
      date: d.date,
      sleepScore: num(d.scores?.sleep),
      asleepMins: num(d.sleep?.asleepMins),
      onsetAt: num(d.sleep?.onsetAt),
      wakeAt: num(d.sleep?.wakeAt),
      recovery: num(d.scores?.recovery),
      activity: num(d.scores?.activity),
      restingHr: num(d.hr?.resting),
      nightHrv: num(d.hrv?.nocturnal),
      steps: num(d.activity?.steps),
    }))
  return {
    syncedAt: num(body.syncedAt),
    band: {
      id: String(body.band.id),
      label: String(body.band.label || 'Live Band'),
      lastSyncAt: num(body.band.lastSyncAt),
    },
    latest,
    series,
    days,
  }
}

export async function fetchLiveBand(code, { signal } = {}) {
  let authorization
  try {
    authorization = 'Basic ' + btoa('band:' + code)
  } catch {
    throw { status: 401, message: BAD_CODE }
  }

  let res
  try {
    res = await fetch(LIVE_BAND_URL, {
      headers: { Authorization: authorization },
      credentials: 'omit', // Stops the browser's own login popup on 401.
      cache: 'no-store',
      signal,
    })
  } catch {
    throw { status: 0, message: 'Could not reach the server.' }
  }

  const { status } = res
  if (status === 401) throw { status, message: BAD_CODE }
  if (status === 404) throw { status, message: NO_DATA }
  if (status === 429) throw { status, message: 'Too many attempts. Wait a minute and try again.' }
  if (status !== 200) throw { status, message: FAILED }
  // A server without the route answers with the app's HTML page.
  if (!res.headers.get('content-type')?.includes('json')) throw { status, message: NO_DATA }

  let body
  try {
    body = await res.json()
  } catch {
    throw { status, message: FAILED }
  }
  if (body?.schema !== 1 || !body.band?.id) throw { status, message: FAILED }
  return normalize(body)
}

// The real band in the same row shape as the simulated bands.
export function toBandRow({ band, latest, syncedAt }) {
  const vitals = {}
  const vitalsAt = {}
  for (const key of METRIC_ORDER) {
    vitals[key] = latest[key]?.value ?? null
    vitalsAt[key] = latest[key]?.at ?? null
  }
  const times = Object.values(vitalsAt).filter(Boolean)
  return {
    residentId: band.id,
    residentName: band.label,
    room: 'Remote',
    bed: null,
    deviceId: 'Sensor Bio band',
    gender: null,
    dob: null,
    assignedNurse: null,
    photo: null,
    vitals,
    vitalsAt,
    lastUpdate: times.length ? Math.max(...times) : null,
    lastSyncAt: band.lastSyncAt,
    syncedAt,
    deviceStatus: 'synced',
    healthStatus: 'unrated',
    source: 'band',
  }
}

// Points inside the window, with a null between readings far apart so that
// charts never draw a line across a gap.
export function bandSeries(snapshot, metricKey, from, to) {
  const out = []
  let previous = null
  for (const [t, value] of snapshot.series[metricKey] || []) {
    if (t < from || t > to) continue
    if (previous !== null && t - previous > GAP_MS) out.push({ t: (previous + t) / 2, value: null })
    out.push({ t, value })
    previous = t
  }
  return out
}
