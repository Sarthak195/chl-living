import { createContext, useContext } from 'react'
import { useLiveMonitoring } from '@/hooks/useLiveMonitoring'

const MonitoringContext = createContext(null)

// Shares one live-monitoring stream across the dashboard and monitoring views,
// so there is a single simulated feed (or a single WebSocket in API mode).
export function MonitoringProvider({ children }) {
  const monitoring = useLiveMonitoring()
  return (
    <MonitoringContext.Provider value={monitoring}>
      {children}
    </MonitoringContext.Provider>
  )
}

export function useMonitoring() {
  const ctx = useContext(MonitoringContext)
  if (!ctx) throw new Error('useMonitoring must be used within MonitoringProvider')
  return ctx
}
