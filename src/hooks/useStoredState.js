import { useCallback, useEffect, useRef, useState } from 'react'
import { readItem, subscribe, writeItem } from '../services/storage'

// The fallback must be a stable constant so it does not retrigger effects.
export function useStoredState(name, fallback) {
  const [value, setValue] = useState(() => readItem(name, fallback))
  const latest = useRef(value)

  useEffect(
    () =>
      subscribe(name, (next) => {
        const resolved = next === undefined ? fallback : next
        latest.current = resolved
        setValue(resolved)
      }),
    [name, fallback]
  )

  const update = useCallback(
    (next) => {
      const resolved = typeof next === 'function' ? next(latest.current) : next
      latest.current = resolved
      setValue(resolved)
      writeItem(name, resolved)
    },
    [name]
  )

  return [value, update]
}
