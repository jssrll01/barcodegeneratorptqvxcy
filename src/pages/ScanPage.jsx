import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, Flashlight, FlashlightOff, Image as ImageIcon, Play, ScanLine, SwitchCamera, VideoOff } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { FilePicker } from '../components/ui/FilePicker'
import { Segmented } from '../components/ui/RadioGroup'
import { Skeleton } from '../components/ui/Skeleton'
import { Slider } from '../components/ui/Slider'
import { useToast } from '../components/ui/Toast'
import { SCAN_KEY_TO_FORMAT, formatLabel } from '../features/barcode/formats'
import { decodeImageFile } from '../features/scan/decoder'
import { ScanResult } from '../features/scan/ScanResult'
import { useCamera } from '../features/scan/useCamera'
import { useScanLoop } from '../features/scan/useScanLoop'
import { useSettings } from '../features/settings/SettingsContext'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { scanFeedback } from '../services/feedback'
import { appendHistory, makeId } from '../services/records'
import { announce } from '../utils/announce'

const MODES = [{ value: 'continuous', label: 'Continuous' }, { value: 'single', label: 'Single' }]

const STATES = {
  intro: { icon: Camera, title: 'Allow the camera to scan', text: 'Barcoder needs the camera to read codes. Video is processed on this device and is never recorded or uploaded.', action: 'Allow camera' },
  denied: { icon: CameraOff, title: 'Camera access is blocked', text: 'Allow the camera for this site in your browser settings, then try again. You can still scan from an image.', action: 'Try again' },
  nocamera: { icon: VideoOff, title: 'No camera found', text: 'This device has no camera the browser can use. Scan from an image instead.', action: 'Try again' },
  busy: { icon: VideoOff, title: 'The camera is in use', text: 'Close other apps or tabs that use the camera, then try again.', action: 'Try again' },
  insecure: { icon: CameraOff, title: 'The camera needs a secure connection', text: 'Open Barcoder over HTTPS. The deployed site and the installed app already do.', action: null },
  error: { icon: CameraOff, title: 'The camera could not start', text: 'Check that no other app is using it, then try again.', action: 'Try again' }
}

export default function ScanPage() {
  const { settings, update } = useSettings()
  const toast = useToast()
  const wide = useMediaQuery('(min-width: 900px)')
  const videoRef = useRef(null)
  const camera = useCamera(videoRef, { facing: settings.cameraFacing, deviceId: settings.cameraDeviceId, onDevice: (id) => update({ cameraDeviceId: id }) })
  const [mode, setMode] = useState(settings.scanMode)
  const [paused, setPaused] = useState(false)
  const [result, setResult] = useState(null)
  const [count, setCount] = useState(0)
  const [focusPoint, setFocusPoint] = useState(null)
  const [decoding, setDecoding] = useState(false)
  const settingsRef = useRef(settings)
  const modeRef = useRef(mode)
  const last = useRef({ text: '', at: 0 })
  settingsRef.current = settings
  modeRef.current = mode
  const { start } = camera

  useEffect(() => {
    let active = true
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: 'camera' })
        .then((state) => {
          if (active && state.state === 'granted') start()
        })
        .catch(() => undefined)
    }
    return () => {
      active = false
    }
  }, [start])

  const handleFound = useCallback((found, source = 'camera') => {
    const current = settingsRef.current
    const now = Date.now()
    if (source === 'camera' && found.text === last.current.text && now - last.current.at < current.scanCooldown) return
    last.current = { text: found.text, at: now }
    const format = SCAN_KEY_TO_FORMAT[found.format] || found.format
    setResult({ id: makeId(), text: found.text, format, at: new Date().toISOString() })
    setCount((total) => total + 1)
    scanFeedback(current)
    announce(`Scanned ${formatLabel(format)}: ${found.text.slice(0, 120)}`)
    if (current.saveScansToHistory) appendHistory({ source: 'scan', format, value: found.text }, current.historyLimit)
    if (source === 'camera' && modeRef.current === 'single') setPaused(true)
  }, [])

  useScanLoop({ videoRef, active: camera.status === 'live' && !paused, onResult: handleFound })

  async function scanImage([file]) {
    setDecoding(true)
    try {
      const found = await decodeImageFile(file)
      if (found) handleFound(found, 'image')
      else toast.show({ title: 'No code found', message: 'Try a sharper photo with the whole code in view.', tone: 'warning' })
    } catch {
      toast.show({ title: 'That image could not be read', message: 'Use a JPEG, PNG or WebP photo.', tone: 'error' })
    } finally {
      setDecoding(false)
    }
  }

  function onStagePointer(event) {
    if (camera.status !== 'live' || !camera.caps.focus) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    setFocusPoint({ x, y, key: Date.now() })
    camera.focusAt(x, y)
    setTimeout(() => setFocusPoint(null), 900)
  }

  function changeMode(next) {
    setMode(next)
    if (next === 'continuous') setPaused(false)
  }

  const state = STATES[camera.status]
  const live = camera.status === 'live'

  return (
    <div className="page-inner">
      <PageHeader title="Scan" description="Point the camera at a barcode or QR code. Everything is decoded on this device." />
      <div className="scan-layout">
        <div className="stack">
          <div className="scan-stage" onPointerDown={onStagePointer}>
            <video ref={videoRef} playsInline muted autoPlay aria-label="Camera preview" />
            {live && !paused && (<><div className="scan-frame" /><div className="scan-window"><div className="scan-line" /></div></>)}
            {live && focusPoint && <span key={focusPoint.key} className="focus-ring" style={{ left: `${focusPoint.x * 100}%`, top: `${focusPoint.y * 100}%` }} />}
            {camera.status === 'starting' && <Skeleton className="scan-skeleton" height="100%" radius="0" />}
            {state && (
              <div className="scan-state" role="status">
                <div className="empty-icon"><state.icon aria-hidden="true" /></div>
                <h2>{state.title}</h2>
                <p>{state.text}</p>
                {state.action && <Button variant="primary" icon={Camera} onClick={() => start()}>{state.action}</Button>}
              </div>
            )}
          </div>

          {live && (
            <div className="stack">
              <div className="row">
                {camera.caps.torch && <Button icon={camera.torchOn ? Flashlight : FlashlightOff} aria-pressed={camera.torchOn} onClick={camera.toggleTorch}>{camera.torchOn ? 'Torch on' : 'Torch'}</Button>}
                {camera.devices.length > 1 && <Button icon={SwitchCamera} onClick={camera.switchCamera}>Switch camera</Button>}
                {paused && <Button variant="primary" icon={Play} onClick={() => setPaused(false)}>Scan again</Button>}
              </div>
              {camera.caps.zoom && <Slider label="Zoom" min={camera.caps.zoom.min} max={camera.caps.zoom.max} step={camera.caps.zoom.step} value={camera.zoom} onChange={camera.setZoom} format={(v) => `${Number(v).toFixed(1)}x`} />}
            </div>
          )}

          <Segmented label="Scan mode" value={mode} onChange={changeMode} options={MODES} />
          <FilePicker
            variant={wide ? 'dropzone' : 'button'}
            icon={ImageIcon}
            label={decoding ? 'Reading image' : 'Scan from an image'}
            buttonLabel="Choose image"
            accept="image/*"
            hint="Drop a photo or screenshot here."
            onFiles={scanImage}
          />
        </div>

        <div className="stack">
          {result ? (
            <ScanResult key={result.id} result={result} />
          ) : (
            <Card tone="secondary">
              <EmptyState icon={ScanLine} title="Waiting for a code" description="Hold a barcode or QR code inside the frame. Results appear here and are saved to History." />
            </Card>
          )}
          <p className="field-hint">Scanned this session: <AnimatedNumber value={count} /></p>
        </div>
      </div>
    </div>
  )
}
