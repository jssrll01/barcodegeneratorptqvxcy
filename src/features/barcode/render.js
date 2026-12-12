import { FORMAT_MAP } from './formats'

let enginePromise = null

function loadEngine() {
  if (!enginePromise) enginePromise = import('bwip-js').then((mod) => mod.default || mod)
  return enginePromise
}

const hex = (color) => String(color).replace('#', '')

export function buildBwipOptions(format, value, options, scale) {
  const unit = options.barWidth * scale
  const margin = options.quietZone ? Math.max(options.margin, format.twoD ? 4 : 10) : options.margin
  const bw = {
    bcid: format.bcid,
    text: value,
    scaleX: unit,
    scaleY: format.id === 'pdf417' ? unit * 3 : unit,
    barcolor: hex(options.foreground),
    backgroundcolor: hex(options.background),
    paddingwidth: margin,
    paddingheight: format.twoD ? margin : Math.min(margin, 6)
  }
  if (format.id === 'qr') bw.eclevel = options.eccLevel
  if (!format.twoD) {
    bw.height = Math.max(4, options.height / (2.835 * options.barWidth))
    bw.includetext = options.showText
    if (options.showText) {
      Object.assign(bw, { textxalign: 'center', textyalign: options.textPosition, textfont: options.font, textsize: 10, textcolor: hex(options.foreground) })
    }
  }
  return bw
}

export async function renderToCanvas(canvas, formatId, value, options, scale = 1) {
  const engine = await loadEngine()
  await engine.toCanvas(canvas, buildBwipOptions(FORMAT_MAP[formatId], value, options, scale))
}

function flatten(canvas, color) {
  const flat = document.createElement('canvas')
  flat.width = canvas.width
  flat.height = canvas.height
  const context = flat.getContext('2d')
  context.fillStyle = color
  context.fillRect(0, 0, flat.width, flat.height)
  context.drawImage(canvas, 0, 0)
  return flat
}

export async function exportBlob(formatId, value, options, type, scale = 1) {
  if (type === 'svg') {
    const engine = await loadEngine()
    const svg = await engine.toSVG(buildBwipOptions(FORMAT_MAP[formatId], value, options, 1))
    return new Blob([svg], { type: 'image/svg+xml' })
  }
  const source = document.createElement('canvas')
  await renderToCanvas(source, formatId, value, options, scale)
  const target = type === 'jpeg' ? flatten(source, options.background) : source
  const mime = type === 'jpeg' ? 'image/jpeg' : 'image/png'
  return new Promise((resolve, reject) => {
    target.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The image could not be created.'))), mime, 0.95)
  })
}

export async function renderToDataUrl(formatId, value, options, scale = 2) {
  const canvas = document.createElement('canvas')
  await renderToCanvas(canvas, formatId, value, options, scale)
  return canvas.toDataURL('image/png')
}

export function describeRenderError(error) {
  const message = String((error && error.message) || error || 'Unknown error')
  return message.replace(/^bwipp\.\w+:\s*/, '').slice(0, 180)
}
