import { useCallback, useEffect, useRef, useState } from 'react'

// ── Pico W address ──
// The Pico auto-connects to the hotspot. Update this to match the IP
// it prints on the serial monitor at boot.
const PICO_IP = '172.20.10.2'
const PICO_PORT = 80
const POLL_INTERVAL_MS = 3000 // how often we check if the Pico is reachable

// ── Build URL for the Pico's HTTP endpoints ──
function picoURL(path, params = {}) {
  const query = Object.entries(params)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&')
  return `http://${PICO_IP}:${PICO_PORT}${path}${query ? '?' + query : ''}`
}

/**
 * React hook that talks to the Pico W over its HTTP API.
 *
 * The Pico auto-connects to the hotspot. This hook polls /status every
 * few seconds to detect whether it is reachable, and exposes actions
 * for treats, sounds, volume, etc.
 */
export function usePico() {
  const [connected, setConnected] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Status reported by the Pico
  const [treatsUsed, setTreatsUsed] = useState(0)
  const [treatsMax, setTreatsMax] = useState(5)

  // ── Generic request helper ──
  const request = useCallback(async (path, params = {}) => {
    setBusy(true)
    setError('')

    try {
      const res = await fetch(picoURL(path, params), {
        signal: AbortSignal.timeout(4000),
      })
      const data = await res.json()
      setConnected(true)
      setBusy(false)
      return data
    } catch (err) {
      setBusy(false)
      setConnected(false)

      if (err.name === 'TimeoutError' || err.name === 'AbortError') {
        setError('Request timed out \u2013 is the Pico reachable?')
      } else {
        setError('Could not reach the PawDoodle mat.')
      }

      return null
    }
  }, [])

  // ── Poll /status to detect connectivity ──
  useEffect(() => {
    let alive = true

    async function poll() {
      try {
        const res = await fetch(picoURL('/status'), {
          signal: AbortSignal.timeout(4000),
        })
        const data = await res.json()

        if (alive) {
          setConnected(true)
          setTreatsUsed(data.treats_used ?? 0)
          setTreatsMax(data.treats_max ?? 5)
          setError('')
        }
      } catch {
        if (alive) {
          setConnected(false)
        }
      }
    }

    // Check immediately, then on an interval
    poll()
    const id = setInterval(poll, POLL_INTERVAL_MS)

    return () => {
      alive = false
      clearInterval(id)
    }
  }, [])

  // ── Actions that map to the Pico HTTP endpoints ──

  const dispenseTreat = useCallback(async () => {
    const data = await request('/treat')
    if (!data) return data

    if (data.ok) {
      setTreatsUsed(data.used)
      setTreatsMax(data.max)
    }
    return data
  }, [request])

  const playSound = useCallback(async (track, colour) => {
    const params = { track }
    if (colour !== undefined) params.colour = colour
    return request('/play', params)
  }, [request])

  const setVolume = useCallback(
    (v) => request('/volume', { v }),
    [request],
  )

  const stopSound = useCallback(() => request('/stop'), [request])

  const refreshStatus = useCallback(async () => {
    const data = await request('/status')
    if (data) {
      setTreatsUsed(data.treats_used ?? 0)
      setTreatsMax(data.treats_max ?? 5)
    }
    return data
  }, [request])

  const setLimit = useCallback(async (n) => {
    const data = await request('/limit', { n })
    if (data?.ok) setTreatsMax(data.max)
    return data
  }, [request])

  // ── Dismiss error ──
  const dismissError = useCallback(() => setError(''), [])

  return {
    // Connection state (auto-detected)
    connected,
    busy,
    error,
    dismissError,

    // Status
    treatsUsed,
    treatsMax,

    // Actions
    dispenseTreat,
    playSound,     // playSound(trackNumber, colourNumber?)
    setVolume,     // setVolume(0-30)
    stopSound,
    refreshStatus,
    setLimit,
  }
}
