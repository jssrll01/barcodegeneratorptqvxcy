import { contrastRatio, hexToRgb } from '../../utils/color'

const brightness = (hex) => {
  const rgb = hexToRgb(hex)
  return rgb ? (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000 : 0
}

export function checkReadability(formatId, options, value) {
  const twoD = formatId === 'qr' || formatId === 'datamatrix' || formatId === 'pdf417'
  const notes = []
  const ratio = contrastRatio(options.foreground, options.background)

  if (ratio < 3) notes.push({ level: 'error', text: `Contrast is ${ratio.toFixed(1)} to 1. Scanners need at least 3 to 1, and 5 to 1 or more is safer.` })
  else if (ratio < 5) notes.push({ level: 'warning', text: `Contrast is ${ratio.toFixed(1)} to 1. It should scan, but darker bars on a lighter background are more reliable.` })

  if (brightness(options.foreground) > brightness(options.background)) {
    notes.push({ level: 'warning', text: 'Light bars on a dark background are inverted. Many scanners cannot read inverted codes.' })
  }
  if (options.barWidth < 2) notes.push({ level: 'warning', text: `${twoD ? 'Modules' : 'Bars'} of 1 px can blur when printed small or shown on a low-resolution screen.` })
  if (!twoD && options.height < 40) notes.push({ level: 'warning', text: 'Short bars are hard to aim at. Use a height of 40 or more.' })
  if (!options.quietZone && options.margin < (twoD ? 4 : 10)) notes.push({ level: 'warning', text: `The empty border is under the recommended ${twoD ? 4 : 10} modules. Turn on the quiet zone.` })
  if (formatId === 'qr' && value.length > 600) notes.push({ level: 'warning', text: 'This much data makes a dense QR code. Print it larger or shorten the content.' })

  return notes.length ? notes : [{ level: 'ok', text: 'Contrast, size and quiet zone look good for scanning.' }]
}
