function parseWifi(text) {
  const out = {}
  text.slice(5).split(/(?<!\\);/).forEach((part) => {
    const index = part.indexOf(':')
    if (index > 0) out[part.slice(0, index)] = part.slice(index + 1).replace(/\\([\\;,:"])/g, '$1')
  })
  return { ssid: out.S || '', password: out.P || '', security: out.T || 'nopass', hidden: out.H === 'true' }
}

function parseVcard(text) {
  const out = {}
  text.split(/\r?\n/).forEach((line) => {
    const index = line.indexOf(':')
    if (index < 1) return
    const key = line.slice(0, index).split(';')[0].toUpperCase()
    if (!out[key]) out[key] = line.slice(index + 1).replace(/\\([,;\\])/g, '$1').replace(/\\n/gi, ' ')
  })
  return { name: out.FN || '', phone: out.TEL || '', email: out.EMAIL || '', org: out.ORG || '' }
}

export function classify(raw) {
  const text = raw.trim()
  if (/^https?:\/\/\S+$/i.test(text)) return { type: 'url', href: text }
  if (/^www\.\S+\.\S+$/i.test(text)) return { type: 'url', href: `https://${text}` }
  if (/^WIFI:/i.test(text)) return { type: 'wifi', wifi: parseWifi(text) }
  if (/^BEGIN:VCARD/i.test(text)) return { type: 'vcard', vcard: parseVcard(text) }
  if (/^mailto:/i.test(text)) return { type: 'email', href: text }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return { type: 'email', href: `mailto:${text}` }
  if (/^tel:/i.test(text)) return { type: 'phone', href: text, number: text.slice(4) }
  if (/^\+?\d[\d\s().-]{5,}$/.test(text)) return { type: 'phone', href: `tel:${text.replace(/\s+/g, '')}`, number: text }
  const sms = /^(?:sms|smsto):([^:?]+)[:?]?(.*)$/i.exec(text)
  if (sms) return { type: 'sms', href: `sms:${sms[1]}${sms[2] ? `?body=${encodeURIComponent(sms[2].replace(/^body=/i, ''))}` : ''}` }
  return { type: 'text' }
}

export function contactCard(info, text) {
  if (info.type === 'vcard') return text
  return ['BEGIN:VCARD', 'VERSION:3.0', `FN:${info.number}`, `TEL:${info.number}`, 'END:VCARD'].join('\n')
}
