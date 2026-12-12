export function gtinCheckDigit(body) {
  let sum = 0
  for (let index = 0; index < body.length; index += 1) {
    const digit = Number(body[body.length - 1 - index])
    sum += index % 2 === 0 ? digit * 3 : digit
  }
  return String((10 - (sum % 10)) % 10)
}

function gtin(bodyLength, label) {
  return (raw) => {
    const value = raw.trim()
    if (!value) return { empty: true }
    if (!/^\d+$/.test(value)) return { error: `${label} accepts digits only.` }
    if (value.length !== bodyLength && value.length !== bodyLength + 1) {
      return { error: `${label} needs ${bodyLength} digits, or ${bodyLength + 1} with the check digit. You entered ${value.length}.` }
    }
    const body = value.slice(0, bodyLength)
    const check = gtinCheckDigit(body)
    if (value.length === bodyLength + 1 && value[bodyLength] !== check) {
      return { error: `The check digit is ${value[bodyLength]} but should be ${check}. Remove the last digit to have it calculated.` }
    }
    return { value: body + check, note: value.length === bodyLength ? `Check digit ${check} added.` : '' }
  }
}

function expandUpce(six) {
  const [a, b, c, d, e, f] = six
  if ('012'.includes(f)) return `${a}${b}${f}00` + `00${c}${d}${e}`
  if (f === '3') return `${a}${b}${c}00` + `000${d}${e}`
  if (f === '4') return `${a}${b}${c}${d}0` + `0000${e}`
  return `${a}${b}${c}${d}${e}` + `0000${f}`
}

function upce(raw) {
  const value = raw.trim()
  if (!value) return { empty: true }
  if (!/^\d+$/.test(value)) return { error: 'UPC-E accepts digits only.' }
  if (value.length !== 7 && value.length !== 8) return { error: `UPC-E needs 7 digits, or 8 with the check digit. You entered ${value.length}.` }
  if (value[0] !== '0' && value[0] !== '1') return { error: 'UPC-E must start with 0 or 1.' }
  const body = value.slice(0, 7)
  const check = gtinCheckDigit(body[0] + expandUpce(body.slice(1)))
  if (value.length === 8 && value[7] !== check) return { error: `The check digit is ${value[7]} but should be ${check}. Remove the last digit to have it calculated.` }
  return { value: body + check, note: value.length === 7 ? `Check digit ${check} added.` : '' }
}

function text(label, max, pattern, patternMessage, transform = (value) => value) {
  return (raw) => {
    const value = transform(raw.trim())
    if (!value) return { empty: true }
    if (value.length > max) return { error: `${label} holds up to ${max} characters. This value has ${value.length}.` }
    if (pattern && !pattern.test(value)) return { error: patternMessage }
    return { value }
  }
}

export const FORMATS = [
  { id: 'qr', label: 'QR Code', bcid: 'qrcode', twoD: true, description: 'Text, links, Wi-Fi, contacts', hint: 'Up to 1800 characters.', validate: text('QR Code', 1800) },
  { id: 'code128', label: 'Code 128', bcid: 'code128', twoD: false, description: 'Letters, digits and symbols', hint: 'Printable ASCII characters, up to 80.', validate: text('Code 128', 80, /^[\x20-\x7e]+$/, 'Code 128 accepts printable ASCII only: letters, digits, punctuation and space.') },
  { id: 'code39', label: 'Code 39', bcid: 'code39', twoD: false, description: 'Capital letters, digits, a few symbols', hint: 'A to Z, 0 to 9, space and - . $ / + %, up to 40.', validate: text('Code 39', 40, /^[A-Z0-9\-. $\/+%]+$/, 'Code 39 accepts A to Z, 0 to 9, space and - . $ / + % only.', (value) => value.toUpperCase()) },
  { id: 'ean13', label: 'EAN-13', bcid: 'ean13', twoD: false, description: 'Retail products worldwide', hint: '12 digits, or 13 with the check digit.', validate: gtin(12, 'EAN-13') },
  { id: 'ean8', label: 'EAN-8', bcid: 'ean8', twoD: false, description: 'Small retail packages', hint: '7 digits, or 8 with the check digit.', validate: gtin(7, 'EAN-8') },
  { id: 'upca', label: 'UPC-A', bcid: 'upca', twoD: false, description: 'Retail products in North America', hint: '11 digits, or 12 with the check digit.', validate: gtin(11, 'UPC-A') },
  { id: 'upce', label: 'UPC-E', bcid: 'upce', twoD: false, description: 'Compressed UPC for small packages', hint: '7 digits starting with 0 or 1, or 8 with the check digit.', validate: upce },
  { id: 'itf14', label: 'ITF-14', bcid: 'itf14', twoD: false, description: 'Cartons and shipping cases', hint: '13 digits, or 14 with the check digit.', validate: gtin(13, 'ITF-14') },
  { id: 'codabar', label: 'Codabar', bcid: 'rationalizedCodabar', twoD: false, description: 'Libraries, blood banks, parcels', hint: 'Digits and - $ : / . +, optional A to D start and stop letters.', validate: text('Codabar', 40, /^[A-D]?[0-9\-$:\/.+]+[A-D]?$/, 'Codabar accepts digits and - $ : / . + with optional A to D at the start and end.', (value) => value.toUpperCase()) },
  { id: 'datamatrix', label: 'Data Matrix', bcid: 'datamatrix', twoD: true, description: 'Compact 2D code for small parts', hint: 'Up to 1500 characters.', validate: text('Data Matrix', 1500) },
  { id: 'pdf417', label: 'PDF417', bcid: 'pdf417', twoD: true, description: 'Stacked 2D code for tickets and IDs', hint: 'Up to 1000 characters.', validate: text('PDF417', 1000) }
]

export const FORMAT_MAP = Object.fromEntries(FORMATS.map((format) => [format.id, format]))
export const FORMAT_OPTIONS = FORMATS.map((format) => ({ value: format.id, label: format.label, description: format.description }))

export const SCAN_KEY_TO_FORMAT = {
  qrcode: 'qr', code128: 'code128', code39: 'code39', ean13: 'ean13', ean8: 'ean8', upca: 'upca', upce: 'upce', itf: 'itf14', codabar: 'codabar', datamatrix: 'datamatrix', pdf417: 'pdf417'
}

const SCAN_ONLY_LABELS = { aztec: 'Aztec', code93: 'Code 93', maxicode: 'MaxiCode', rss14: 'GS1 DataBar', rssexpanded: 'GS1 DataBar Expanded' }

export const formatLabel = (id) => (FORMAT_MAP[id] ? FORMAT_MAP[id].label : SCAN_ONLY_LABELS[id] || String(id || 'Code'))

export function validateValue(formatId, raw) {
  const format = FORMAT_MAP[formatId]
  if (!format) return { error: 'Choose a format.' }
  return { error: '', note: '', empty: false, ...format.validate(String(raw || '')) }
}
