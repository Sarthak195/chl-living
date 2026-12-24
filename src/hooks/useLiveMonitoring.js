import { useEffect, useState, useCallback, useMemo } from 'react'
import { IS_DEMO } from '@/utils/constants'
import { getActiveBands, summarize } from '@/services/monitoringService'
import { buildBand } from '@/mock/biometricData'
import { RESIDENTS } from '@/mock/residents'
import { useWebSocket } from '@/hooks/useWebSocket'
import { useLiveBand } from '@/hooks/useLiveBand'

const TICK_MS = 3000

// Central live-monitoring state. Demo mode ticks the simulator on an interval;
// API mode loads the active bands then applies WebSocket updates.
export function useLiveMonitoring() {
  const [bands, setBands] = useState([])
  const [summary, setSummary] = useState(null)
  const [status, setStatus] = useState('connecting')
  const [lastUpdated, setLastUpdated] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const initial = await getActiveBands()
      setBands(initial)
      setSummary(summarize(initial))
      setLastUpdated(Date.now())
      setStatus(IS_DEMO ? 'live' : 'connecting')
      setError(null)
    } catch (e) {
      setError(e)
      setStatus('error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // DEMO: re-tick readings on an interval.
  useEffect(() => {
    if (!IS_DEMO) return undefined
    const id = setInterval(() => {
      const now = Date.now()
      const next = RESIDENTS.map((r) => buildBand(r, now))
      setBands(next)
      setSummary(summarize(next))
      setLastUpdated(now)
      setStatus('live')
    }, TICK_MS)
    return () => clearInterval(id)
  }, [])

  // API: subscribe to the stream and merge per-resident updates.
  const wsUrl = IS_DEMO ? null : import.meta.env.VITE_WS_URL || null
  const { status: wsStatus, lastMessage } = useWebSocket(wsUrl, { enabled: !IS_DEMO })

  useEffect(() => {
    if (IS_DEMO || !lastMessage) return
    setBands((prev) => {
      const next = prev.map((b) =>
        b.residentId === lastMessage.residentId ? { ...b, ...lastMessage } : b,
      )
      setSummary(summarize(next))
      return next
    })
    setLastUpdated(Date.now())
  }, [lastMessage])

  useEffect(() => {
    if (!IS_DEMO) setStatus(wsStatus)
  }, [wsStatus])

  // bands and summary stay simulated only; rows adds the real band for lists.
  const liveBand = useLiveBand()
  const rows = useMemo(() => (liveBand.row ? [liveBand.row, ...bands] : bands), [liveBand.row, bands])

  return { bands, rows, liveBand, summary, status, lastUpdated, loading, error, reload: load }
}
