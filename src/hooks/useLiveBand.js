import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { fetchLiveBand, readCode, storeCode, toBandRow } from '@/services/liveBandService'

const REFRESH_MS = 60 * 1000
const TIMEOUT_MS = 15 * 1000

// State of the one real band, plus the access dialog that unlocks it.
export function useLiveBand() {
  const codeRef = useRef(null)
  if (codeRef.current === null) codeRef.current = readCode()
  const seqRef = useRef(0)
  const requestRef = useRef(null) // Set while a request is in flight.
  const [state, setState] = useState(() => ({
    snapshot: null,
    error: null,
    loading: Boolean(codeRef.current),
    hasCode: Boolean(codeRef.current),
  }))
  const [dialogOpen, setDialogOpen] = useState(false)

  // Anything still in flight is out of date from here on.
  const cancel = useCallback(() => {
    seqRef.current += 1
    requestRef.current?.abort()
    requestRef.current = null
  }, [])

  // Resolves to the error message, or null.
  const load = useCallback(async () => {
    const code = codeRef.current
    if (!code) return null
    cancel()
    const seq = seqRef.current
    const request = new AbortController()
    requestRef.current = request
    const timer = setTimeout(() => request.abort(), TIMEOUT_MS)
    try {
      const snapshot = await fetchLiveBand(code, { signal: request.signal })
      if (seq !== seqRef.current) return null
      setState({ snapshot, error: null, loading: false, hasCode: true })
      setDialogOpen(false)
      return null
    } catch (e) {
      if (seq !== seqRef.current) return null
      if (e.status === 401) {
        codeRef.current = ''
        storeCode('')
        setState({ snapshot: null, error: e.message, loading: false, hasCode: false })
      } else {
        setState((s) => ({ ...s, error: e.message, loading: false }))
      }
      return e.message
    } finally {
      clearTimeout(timer)
      if (requestRef.current === request) requestRef.current = null
    }
  }, [cancel])

  const connect = useCallback(
    (input) => {
      const code = input.trim()
      if (!code) return Promise.resolve('Enter the access code.')
      codeRef.current = code
      storeCode(code)
      setState({ snapshot: null, error: null, loading: true, hasCode: true })
      return load()
    },
    [load],
  )

  const disconnect = useCallback(() => {
    cancel()
    codeRef.current = ''
    storeCode('')
    setState({ snapshot: null, error: null, loading: false, hasCode: false })
  }, [cancel])

  const refresh = useCallback(() => {
    if (!codeRef.current || requestRef.current) return
    setState((s) => (s.snapshot ? s : { ...s, loading: true }))
    load()
  }, [load])

  useEffect(() => {
    load()
    const auto = () => {
      if (!requestRef.current) load()
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') auto()
    }
    const id = setInterval(auto, REFRESH_MS)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
      cancel()
    }
  }, [load, cancel])

  const { snapshot, error, loading, hasCode } = state
  const row = useMemo(() => (snapshot ? toBandRow(snapshot) : null), [snapshot])
  const status = snapshot ? 'ready' : loading ? 'loading' : hasCode && error ? 'error' : 'locked'
  const openDialog = useCallback(() => setDialogOpen(true), [])
  const closeDialog = useCallback(() => setDialogOpen(false), [])

  return { status, snapshot, row, error, connect, disconnect, refresh, dialogOpen, openDialog, closeDialog }
}
