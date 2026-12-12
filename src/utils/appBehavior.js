let hasUnsavedChanges = false

export function setUnsavedChanges(value) {
  hasUnsavedChanges = Boolean(value)
}

function isEditable(target) {
  return target instanceof Element && Boolean(target.closest('input, textarea, [contenteditable="true"], [data-selectable]'))
}

function insideDropzone(target) {
  return target instanceof Element && Boolean(target.closest('[data-dropzone]'))
}

// These rules make the app feel native. They deter casual access only and are not a security measure.
export function installAppBehavior() {
  document.addEventListener('contextmenu', (event) => {
    if (!isEditable(event.target)) event.preventDefault()
  })

  document.addEventListener('dragstart', (event) => {
    if (event.target instanceof Element && event.target.closest('img, a')) event.preventDefault()
  })
  window.addEventListener('dragover', (event) => {
    if (!insideDropzone(event.target)) {
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'none'
    }
  })
  window.addEventListener('drop', (event) => {
    if (!insideDropzone(event.target)) event.preventDefault()
  })

  window.addEventListener('wheel', (event) => {
    if (event.ctrlKey) event.preventDefault()
  }, { passive: false })
  ;['gesturestart', 'gesturechange', 'gestureend'].forEach((name) => {
    document.addEventListener(name, (event) => event.preventDefault())
  })
  document.addEventListener('touchmove', (event) => {
    if (event.touches.length > 1) event.preventDefault()
  }, { passive: false })

  document.addEventListener('keydown', (event) => {
    const modifier = event.ctrlKey || event.metaKey
    const key = event.key.toLowerCase()
    const zoom = modifier && ['+', '=', '-', '_', '0'].includes(event.key)
    const devtools = event.key === 'F12' || (modifier && event.shiftKey && ['i', 'j', 'c'].includes(key))
    const pageActions = modifier && !event.shiftKey && ['u', 's', 'p'].includes(key)
    if (zoom || devtools || pageActions) event.preventDefault()
  })

  window.addEventListener('beforeunload', (event) => {
    if (hasUnsavedChanges) {
      event.preventDefault()
      event.returnValue = ''
    }
  })
}
