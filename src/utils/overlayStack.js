const stack = []
let listening = false

function onKeyDown(event) {
  if (event.key === 'Escape' && stack.length > 0) {
    event.preventDefault()
    stack[stack.length - 1]()
  }
}

export function registerOverlay(close) {
  if (!listening) {
    window.addEventListener('keydown', onKeyDown)
    listening = true
  }
  stack.push(close)
  return () => {
    const index = stack.indexOf(close)
    if (index >= 0) stack.splice(index, 1)
  }
}

export function closeTopOverlay() {
  if (stack.length === 0) return false
  stack[stack.length - 1]()
  return true
}
