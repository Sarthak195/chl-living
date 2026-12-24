import axios from 'axios'

// Axios instance for API mode. In demo mode the services short-circuit before
// touching this. Keep all transport concerns here so the UI stays decoupled.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
})

// Attach the session token (future Google OAuth JWT issued by the Go backend).
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('chl.token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Normalize errors so the UI can show a consistent message.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const normalized = {
      status: error.response?.status ?? 0,
      message:
        error.response?.data?.message ||
        error.message ||
        'Request failed. Please try again.',
    }
    return Promise.reject(normalized)
  },
)

// Proposed Go backend contract (not confirmed endpoints). Adjust here only.
export const ENDPOINTS = {
  dashboardSummary: '/dashboard/summary',
  activeBands: '/monitoring/active-bands',
  patients: '/patients',
  patient: (id) => `/patients/${id}`,
  patientRecords: (id) => `/patients/${id}/medical-records`,
  patientMetrics: (id) => `/patients/${id}/metrics`,
  alerts: '/alerts',
  acknowledgeAlert: (id) => `/alerts/${id}/acknowledge`,
  devices: '/devices',
  stream: import.meta.env.VITE_WS_URL || '',
}

// Simulated network latency for demo mode so loading states are exercised.
export function delay(ms = 320) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export default api
