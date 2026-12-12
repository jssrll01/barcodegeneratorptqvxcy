import { useEffect, useRef } from 'react'
import { decodeFrame } from './decoder'

export function useScanLoop({ videoRef, active, onResult }) {
  const handler = useRef(onResult)
  handler.current = onResult

  useEffect(() => {
    if (!active) return undefined
    let stopped = false
    let timer = 0

    async function tick() {
      const video = videoRef.current
      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        try {
          const found = await decodeFrame(video)
          if (found && !stopped) handler.current(found)
        } catch {
          // One bad frame must not stop the scanner.
        }
      }
      if (!stopped) timer = setTimeout(tick, 160)
    }
    tick()

    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [active, videoRef])
}
