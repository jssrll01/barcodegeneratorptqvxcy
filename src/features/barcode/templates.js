const escapeWifi = (value) => value.replace(/([\\;,:"])/g, '\\$1')
const escapeCard = (value) => value.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n')
const clean = (fields, key) => String(fields[key] || '').trim()

export const CONTENT_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'url', label: 'Web address' },
  { value: 'wifi', label: 'Wi-Fi network' },
  { value: 'vcard', label: 'Contact card' },
  { value: 'sms', label: 'Text message' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone number' }
]

export const TEMPLATE_FIELDS = {
  url: [{ key: 'url', label: 'Web address', hint: 'Example: example.com', inputMode: 'url', required: true }],
  wifi: [
    { key: 'ssid', label: 'Network name', required: true },
    { key: 'password', label: 'Password' },
    { key: 'security', label: 'Security', type: 'select', options: [{ value: 'WPA', label: 'WPA or WPA2' }, { value: 'WEP', label: 'WEP' }, { value: 'nopass', label: 'No password' }] },
    { key: 'hidden', label: 'Hidden network', type: 'toggle' }
  ],
  vcard: [
    { key: 'name', label: 'Full name', required: true },
    { key: 'phone', label: 'Phone', inputMode: 'tel' },
    { key: 'email', label: 'Email', inputMode: 'email' },
    { key: 'org', label: 'Organization' },
    { key: 'url', label: 'Website', inputMode: 'url' }
  ],
  sms: [
    { key: 'phone', label: 'Phone number', required: true, inputMode: 'tel' },
    { key: 'message', label: 'Message', type: 'textarea' }
  ],
  email: [
    { key: 'address', label: 'Email address', required: true, inputMode: 'email' },
    { key: 'subject', label: 'Subject' },
    { key: 'body', label: 'Message', type: 'textarea' }
  ],
  phone: [{ key: 'phone', label: 'Phone number', required: true, inputMode: 'tel' }]
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE = /^\+?[\d][\d\s().-]{2,}$/

const BUILDERS = {
  url: (f) => {
    const raw = clean(f, 'url')
    return /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`
  },
  wifi: (f) => {
    const security = f.security || 'WPA'
    const password = security === 'nopass' ? '' : `P:${escapeWifi(String(f.password || ''))};`
    return `WIFI:T:${security};S:${escapeWifi(clean(f, 'ssid'))};${password}${f.hidden ? 'H:true;' : ''};`
  },
  vcard: (f) => {
    const name = clean(f, 'name')
    const parts = name.split(/\s+/)
    const last = parts.length > 1 ? parts.pop() : ''
    const lines = ['BEGIN:VCARD', 'VERSION:3.0', `N:${escapeCard(last)};${escapeCard(parts.join(' '))};;;`, `FN:${escapeCard(name)}`]
    if (clean(f, 'org')) lines.push(`ORG:${escapeCard(clean(f, 'org'))}`)
    if (clean(f, 'phone')) lines.push(`TEL:${clean(f, 'phone')}`)
    if (clean(f, 'email')) lines.push(`EMAIL:${clean(f, 'email')}`)
    if (clean(f, 'url')) lines.push(`URL:${clean(f, 'url')}`)
    lines.push('END:VCARD')
    return lines.join('\n')
  },
  sms: (f) => `SMSTO:${clean(f, 'phone').replace(/\s+/g, '')}:${String(f.message || '')}`,
  email: (f) => {
    const params = []
    if (clean(f, 'subject')) params.push(`subject=${encodeURIComponent(clean(f, 'subject'))}`)
    if (clean(f, 'body')) params.push(`body=${encodeURIComponent(String(f.body))}`)
    return `mailto:${clean(f, 'address')}${params.length ? `?${params.join('&')}` : ''}`
  },
  phone: (f) => `tel:${clean(f, 'phone').replace(/\s+/g, '')}`
}

export function buildTemplate(type, fields) {
  const defs = TEMPLATE_FIELDS[type] || []
  const touched = defs.some((def) => def.type !== 'toggle' && def.type !== 'select' && clean(fields, def.key))
  if (!touched) return { value: '', errors: {} }

  const errors = {}
  defs.forEach((def) => {
    if (def.required && !clean(fields, def.key)) errors[def.key] = `${def.label} is required.`
  })
  if (type === 'wifi' && (fields.security || 'WPA') !== 'nopass' && !fields.password) errors.password = 'Enter the password, or choose No password.'
  if (type === 'email' && clean(fields, 'address') && !EMAIL.test(clean(fields, 'address'))) errors.address = 'Enter an email address like name@example.com.'
  if (type === 'vcard' && clean(fields, 'email') && !EMAIL.test(clean(fields, 'email'))) errors.email = 'Enter an email address like name@example.com.'
  if ((type === 'sms' || type === 'phone') && clean(fields, 'phone') && !PHONE.test(clean(fields, 'phone'))) errors.phone = 'Enter digits, optionally starting with +.'
  if (type === 'url' && !errors.url) {
    try {
      new URL(BUILDERS.url(fields))
    } catch {
      errors.url = 'This does not look like a web address.'
    }
  }
  if (Object.keys(errors).length > 0) return { value: '', errors }
  return { value: BUILDERS[type](fields), errors }
}
