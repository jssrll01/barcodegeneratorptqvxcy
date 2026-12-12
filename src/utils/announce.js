let region = null

export function announce(message) {
  if (!region) {
    region = document.createElement('div')
    region.className = 'visually-hidden'
    region.setAttribute('role', 'status')
    region.setAttribute('aria-live', 'polite')
    document.body.appendChild(region)
  }
  region.textContent = ''
  requestAnimationFrame(() => {
    region.textContent = message
  })
}
