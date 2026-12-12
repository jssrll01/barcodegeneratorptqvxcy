const bus = new EventTarget()

export function emitAppEvent(name, detail) {
  bus.dispatchEvent(new CustomEvent(name, { detail }))
}

export function onAppEvent(name, handler) {
  const listener = (event) => handler(event.detail)
  bus.addEventListener(name, listener)
  return () => bus.removeEventListener(name, listener)
}
