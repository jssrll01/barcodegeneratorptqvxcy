let nativePromise = null
let zxingPromise = null
const frameCanvas = document.createElement('canvas')

const normalizeKey = (name) => String(name).toLowerCase().replace(/[^a-z0-9]/g, '')

function loadNative() {
  if (!nativePromise) {
    nativePromise = (async () => {
      if (!('BarcodeDetector' in window)) return null
      try {
        const formats = await window.BarcodeDetector.getSupportedFormats()
        return formats.length > 0 ? new window.BarcodeDetector({ formats }) : null
      } catch {
        return null
      }
    })()
  }
  return nativePromise
}

function loadZxing() {
  if (!zxingPromise) {
    zxingPromise = Promise.all([import('@zxing/library'), import('@zxing/browser')]).then(([lib, browser]) => {
      const reader = new lib.MultiFormatReader()
      reader.setHints(new Map([[lib.DecodeHintType.TRY_HARDER, true]]))
      return { lib, browser, reader }
    })
  }
  return zxingPromise
}

async function decodeNative(source) {
  const detector = await loadNative()
  if (!detector) return undefined
  try {
    const found = await detector.detect(source)
    if (found.length > 0) return { text: found[0].rawValue, format: normalizeKey(found[0].format) }
  } catch {
    // A frame the detector cannot process counts as "no code".
  }
  return null
}

async function decodeZxing(canvas) {
  const { lib, browser, reader } = await loadZxing()
  try {
    const source = new browser.HTMLCanvasElementLuminanceSource(canvas)
    const result = reader.decode(new lib.BinaryBitmap(new lib.HybridBinarizer(source)))
    return { text: result.getText(), format: normalizeKey(lib.BarcodeFormat[result.getBarcodeFormat()]) }
  } catch {
    // The library signals "no code in this frame" with an exception, which is the normal case.
    return null
  } finally {
    reader.reset()
  }
}

function drawScaled(source, width, height, maxSide, canvas) {
  const ratio = Math.min(1, maxSide / Math.max(width, height))
  canvas.width = Math.max(1, Math.round(width * ratio))
  canvas.height = Math.max(1, Math.round(height * ratio))
  canvas.getContext('2d', { willReadFrequently: true }).drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas
}

export async function decodeFrame(video) {
  const native = await decodeNative(video)
  if (native !== undefined) return native
  return decodeZxing(drawScaled(video, video.videoWidth, video.videoHeight, 720, frameCanvas))
}

export async function decodeImageFile(file) {
  const bitmap = await createImageBitmap(file)
  try {
    const canvas = drawScaled(bitmap, bitmap.width, bitmap.height, 1600, document.createElement('canvas'))
    return (await decodeNative(canvas)) || (await decodeZxing(canvas))
  } finally {
    if (bitmap.close) bitmap.close()
  }
}
