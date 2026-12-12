let audio = null

export function beep() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') audio.resume()
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    const now = audio.currentTime
    oscillator.type = 'sine'
    oscillator.frequency.value = 880
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.25, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start()
    oscillator.stop(now + 0.16)
  } catch {
    // Audio is optional feedback: a blocked or missing audio device must not break scanning.
  }
}

export function vibrate(pattern = 40) {
  try {
    if (navigator.vibrate) navigator.vibrate(pattern)
  } catch {
    // Vibration is optional and unsupported on many devices.
  }
}

export function scanFeedback(settings) {
  if (settings.sound) beep()
  if (settings.haptics) vibrate(40)
}
