import { useEffect, useRef, useState } from 'react'

export function AnimatedNumber({ value, format = (number) => String(Math.round(number)), duration = 450 }) {
  const [shown, setShown] = useState(value)
  const shownRef = useRef(value)

  useEffect(() => {
    if (document.documentElement.dataset.motion === 'reduce' || shownRef.current === value) {
      shownRef.current = value
      setShown(value)
      return undefined
    }
    const origin = shownRef.current
    const begin = performance.now()
    let frame = 0
    const step = (now) => {
      const progress = Math.min(1, (now - begin) / duration)
      const next = origin + (value - origin) * (1 - (1 - progress) ** 3)
      shownRef.current = next
      setShown(next)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])

  return <span className="mono" style={{ fontVariantNumeric: 'tabular-nums' }}>{format(shown)}</span>
}
