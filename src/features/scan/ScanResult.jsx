import { useMemo, useState } from 'react'
import { Contact, Copy, ExternalLink, Mail, MessageSquare, Phone, Save, Search, Wifi } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { useToast } from '../../components/ui/Toast'
import { useStoredState } from '../../hooks/useStoredState'
import { STORAGE_KEYS } from '../../services/storage'
import { EMPTY_LIST, makeLibraryItem } from '../../services/records'
import { copyText, downloadText } from '../../utils/download'
import { formatLabel } from '../barcode/formats'
import { classify, contactCard } from './resultActions'

const TYPE_LABELS = { url: 'Link', wifi: 'Wi-Fi network', vcard: 'Contact', email: 'Email', phone: 'Phone number', sms: 'Text message', text: 'Text' }
const PRIMARY = { url: [ExternalLink, 'Open link'], phone: [Phone, 'Call'], email: [Mail, 'Write email'], sms: [MessageSquare, 'Send text'] }

export function ScanResult({ result }) {
  const toast = useToast()
  const [library, setLibrary] = useStoredState(STORAGE_KEYS.library, EMPTY_LIST)
  const [copied, setCopied] = useState('')
  const info = useMemo(() => classify(result.text), [result.text])
  const primary = PRIMARY[info.type]
  const time = new Intl.DateTimeFormat(undefined, { timeStyle: 'medium' }).format(new Date(result.at))

  async function copy(text, key) {
    if (await copyText(text)) {
      setCopied(key)
      setTimeout(() => setCopied(''), 1600)
    } else toast.show({ title: 'Copy was blocked', message: 'Press and hold the value to select and copy it.', tone: 'warning' })
  }

  function save() {
    if (library.some((item) => item.value === result.text && item.format === result.format)) {
      toast.show({ title: 'Already in your library', tone: 'info' })
      return
    }
    setLibrary((list) => [makeLibraryItem({ format: result.format, value: result.text, source: 'scan' }), ...list])
    toast.show({ title: 'Saved to library', tone: 'success' })
  }

  return (
    <Card tone="primary" className="result-in">
      <div className="stack">
        <div className="row">
          <span className="chip chip-accent">{formatLabel(result.format)}</span>
          <span className="chip">{TYPE_LABELS[info.type]}</span>
          <span className="field-hint">{time}</span>
        </div>

        {info.type === 'wifi' ? (
          <dl className="detail-list">
            <dt>Network</dt><dd>{info.wifi.ssid}</dd>
            <dt>Security</dt><dd>{info.wifi.security === 'nopass' ? 'None' : info.wifi.security}</dd>
            {info.wifi.password && (<><dt>Password</dt><dd className="mono">{info.wifi.password}</dd></>)}
            {info.wifi.hidden && (<><dt>Hidden</dt><dd>Yes</dd></>)}
          </dl>
        ) : (
          <p className="result-value" data-selectable>{result.text}</p>
        )}

        {info.type === 'vcard' && (
          <dl className="detail-list">
            {info.vcard.name && (<><dt>Name</dt><dd>{info.vcard.name}</dd></>)}
            {info.vcard.phone && (<><dt>Phone</dt><dd>{info.vcard.phone}</dd></>)}
            {info.vcard.email && (<><dt>Email</dt><dd>{info.vcard.email}</dd></>)}
            {info.vcard.org && (<><dt>Organization</dt><dd>{info.vcard.org}</dd></>)}
          </dl>
        )}

        <div className="action-grid">
          {primary && (
            <a className="btn btn-primary full" href={info.href} target={info.type === 'url' ? '_blank' : undefined} rel="noopener noreferrer">
              {(() => { const Icon = primary[0]; return <Icon aria-hidden="true" /> })()}
              {primary[1]}
            </a>
          )}
          {info.type === 'wifi' && info.wifi.password && (
            <Button className="full" variant="primary" icon={Wifi} success={copied === 'password'} onClick={() => copy(info.wifi.password, 'password')}>
              {copied === 'password' ? 'Password copied' : 'Copy Wi-Fi password'}
            </Button>
          )}
          {(info.type === 'vcard' || info.type === 'phone') && (
            <Button icon={Contact} onClick={() => downloadText(contactCard(info, result.text), 'contact.vcf', 'text/vcard')}>Add contact</Button>
          )}
          <Button icon={Copy} success={copied === 'value'} onClick={() => copy(result.text, 'value')}>{copied === 'value' ? 'Copied' : 'Copy'}</Button>
          {info.type !== 'wifi' && info.type !== 'vcard' && (
            <a className="btn btn-secondary" href={`https://duckduckgo.com/?q=${encodeURIComponent(result.text)}`} target="_blank" rel="noopener noreferrer">
              <Search aria-hidden="true" />Search
            </a>
          )}
          <Button icon={Save} onClick={save}>Save</Button>
        </div>
        {info.type === 'wifi' && <p className="field-hint">Browsers cannot join Wi-Fi for you. Copy the password and join from your device settings.</p>}
      </div>
    </Card>
  )
}
