import { useCallback, useEffect, useRef, useState } from 'react'

function mapError(error) {
  const name = error && error.name
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied'
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') return 'nocamera'
  if (name === 'NotReadableError' || name === 'AbortError' || name === 'TrackStartError') return 'busy'
  return 'error'
}

export function useCamera(videoRef, { facing, deviceId, onDevice }) {
  const [status, setStatus] = useState('intro')
  const [devices, setDevices] = useState([])
  const [caps, setCaps] = useState({ torch: false, zoom: null, focus: false })
  const [torchOn, setTorchOn] = useState(false)
  const [zoom, setZoomValue] = useState(1)
  const streamRef = useRef(null)
  const activeRef = useRef(deviceId || '')
  const prefsRef = useRef({ facing, onDevice })
  const resumeRef = useRef(false)
  const mountedRef = useRef(true)
  prefsRef.current = { facing, onDevice }

  const stop = useCallback(() => {
    if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setTorchOn(false)
  }, [videoRef])

  const start = useCallback(
    async (requestedId) => {
      if (!window.isSecureContext) return setStatus('insecure')
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return setStatus('nocamera')
      stop()
      setStatus('starting')
      let wanted = requestedId === undefined ? activeRef.current : requestedId

      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const video = wanted ? { deviceId: { exact: wanted } } : { facingMode: { ideal: prefsRef.current.facing } }
          const stream = await navigator.mediaDevices.getUserMedia({ video: { ...video, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
          const element = videoRef.current
          if (!mountedRef.current || !element) {
            stream.getTracks().forEach((track) => track.stop())
            return undefined
          }
          streamRef.current = stream
          element.srcObject = stream
          await element.play()
          const track = stream.getVideoTracks()[0]
          const capabilities = track.getCapabilities ? track.getCapabilities() : {}
          const current = track.getSettings ? track.getSettings() : {}
          setCaps({
            torch: Boolean(capabilities.torch),
            zoom: capabilities.zoom ? { min: capabilities.zoom.min, max: capabilities.zoom.max, step: capabilities.zoom.step || 0.1 } : null,
            focus: Array.isArray(capabilities.focusMode) && capabilities.focusMode.includes('single-shot')
          })
          setZoomValue(current.zoom || (capabilities.zoom ? capabilities.zoom.min : 1))
          activeRef.current = current.deviceId || wanted
          setDevices((await navigator.mediaDevices.enumerateDevices()).filter((device) => device.kind === 'videoinput'))
          setStatus('live')
          return undefined
        } catch (error) {
          if (wanted && (error.name === 'OverconstrainedError' || error.name === 'NotFoundError')) {
            wanted = ''
            continue
          }
          stop()
          setStatus(mapError(error))
          return undefined
        }
      }
      return undefined
    },
    [stop, videoRef]
  )

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      stop()
    }
  }, [stop])

  useEffect(() => {
    function onVisibility() {
      if (document.hidden) {
        resumeRef.current = Boolean(streamRef.current)
        stop()
      } else if (resumeRef.current) {
        resumeRef.current = false
        start()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [start, stop])

  const track = () => (streamRef.current ? streamRef.current.getVideoTracks()[0] : null)

  const toggleTorch = useCallback(async () => {
    const active = track()
    if (!active) return
    try {
      await active.applyConstraints({ advanced: [{ torch: !torchOn }] })
      setTorchOn(!torchOn)
    } catch {
      setCaps((current) => ({ ...current, torch: false }))
    }
  }, [torchOn])

  const setZoom = useCallback(async (value) => {
    const active = track()
    setZoomValue(value)
    if (!active) return
    try {
      await active.applyConstraints({ advanced: [{ zoom: value }] })
    } catch {
      setCaps((current) => ({ ...current, zoom: null }))
    }
  }, [])

  const focusAt = useCallback(async (x, y) => {
    const active = track()
    if (!active) return
    try {
      await active.applyConstraints({ advanced: [{ focusMode: 'single-shot', pointsOfInterest: [{ x, y }] }] })
    } catch {
      // Tap to focus is a bonus: devices that refuse it keep their continuous autofocus.
    }
  }, [])

  const switchCamera = useCallback(() => {
    if (devices.length < 2) return
    const index = devices.findIndex((device) => device.deviceId === activeRef.current)
    const next = devices[(index + 1) % devices.length].deviceId
    if (prefsRef.current.onDevice) prefsRef.current.onDevice(next)
    start(next)
  }, [devices, start])

  return { status, devices, caps, torchOn, zoom, start, stop, toggleTorch, setZoom, focusAt, switchCamera }
}
