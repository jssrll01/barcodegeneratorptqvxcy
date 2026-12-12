let locks = 0

export function lockScroll() {
  if (locks++ === 0) {
    document.documentElement.classList.add('scroll-locked')
    const root = document.getElementById('root')
    if (root) root.inert = true
  }
}

export function unlockScroll() {
  locks = Math.max(0, locks - 1)
  if (locks === 0) {
    document.documentElement.classList.remove('scroll-locked')
    const root = document.getElementById('root')
    if (root) root.inert = false
  }
}
