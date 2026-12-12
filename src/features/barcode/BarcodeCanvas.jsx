import { useEffect, useRef } from 'react'
import { formatLabel } from './formats'
import { describeRenderError, renderToCanvas } from './render'

export function BarcodeCanvas({ format, value, options, scale = 1, className, onStatus }) {
  const canvasRef = useRef(null)
  const optionsRef = useRef(options)
  const statusRef = useRef(onStatus)
  optionsRef.current = options
  statusRef.current = onStatus
  const styleKey = JSON.stringify(options)

  useEffect(() => {
    let current = true
    renderToCanvas(canvasRef.current, format, value, optionsRef.current, scale)
      .then(() => current && statusRef.current && statusRef.current({ ok: true }))
      .catch((error) => current && statusRef.current && statusRef.current({ ok: false, message: describeRenderError(error) }))
    return () => {
      current = false
    }
  }, [format, value, styleKey, scale])

  return <canvas ref={canvasRef} className={className} role="img" aria-label={`${formatLabel(format)} code for ${value.slice(0, 60)}`} />
}
