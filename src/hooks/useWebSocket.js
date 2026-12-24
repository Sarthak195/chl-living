import { useEffect, useRef, useState, useCallback } from 'react'

// Reconnecting WebSocket hook for API mode (prepared for the Go backend's
// /monitoring/stream). Demo mode does not use it.
export function useWebSocket(url, { enabled = true, reconnect = true } = {}) {
  const [status, setStatus] = useState('idle') // idle | connecting | live | reconnecting | error | closed
  const [lastMessage, setLastMessage] = useState(null)
  const wsRef = useRef(null)
  const attemptsRef = useRef(0)
  const timerRef = useRef(null)
  const closedByUs = useRef(false)

  const connect = useCallback(() => {
    if (!url || !enabled) return
    setStatus('connecting')
    let ws
    try {
      ws = new WebSocket(url)
    } catch {
      setStatus('error')
      return
    }
    wsRef.current = ws
    ws.onopen = () => {
      attemptsRef.current = 0
      setStatus('live')
    }
    ws.onmessage = (ev) => {
      try {
        setLastMessage(JSON.parse(ev.data))
      } catch {
        // Ignore non-JSON frames.
      }
    }
    ws.onerror = () => setStatus('error')
    ws.onclose = () => {
      if (closedByUs.current) {
        setStatus('closed')
        return
      }
      if (reconnect && enabled) {
        setStatus('reconnecting')
        const backoff = Math.min(30000, 1000 * 2 ** attemptsRef.current++)
        timerRef.current = setTimeout(connect, backoff)
      } else {
        setStatus('closed')
      }
    }
  }, [url, enabled, reconnect])

  useEffect(() => {
    closedByUs.current = false
    if (!enabled || !url) {
      setStatus('idle')
      return undefined
    }
    connect()
    return () => {
      closedByUs.current = true
      clearTimeout(timerRef.current)
      wsRef.current?.close()
    }
  }, [connect, enabled, url])

  const send = useCallback((data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(typeof data === 'string' ? data : JSON.stringify(data))
    }
  }, [])

  return { status, lastMessage, send }
}
