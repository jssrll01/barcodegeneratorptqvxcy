import { PageHeader } from '../components/PageHeader'
import { Card } from '../components/ui/Card'
import { useOnlineStatus } from '../hooks/useOnlineStatus'

export default function AboutPage() {
  const online = useOnlineStatus()
  return (
    <div className="page-inner">
      <PageHeader title="About" backTo="/settings" />
      <Card tone="primary">
        <div className="stack">
          <div className="about-head">
            <img className="logo" src="/icon.svg" alt="" width="64" height="64" />
            <div>
              <h2 className="card-title" style={{ margin: 0 }}>Barcoder</h2>
              <p className="field-hint">Version 1.0.0 · {online ? 'Online' : 'Offline'}</p>
            </div>
          </div>
          <p>Barcoder generates and scans QR codes and barcodes. It runs entirely in your browser and works without a connection once installed.</p>
        </div>
      </Card>
      <Card tone="secondary" title="Privacy">
        <ul className="bullets">
          <li>There are no accounts and no servers. Nothing you scan or create leaves this device.</li>
          <li>Camera video is decoded in memory and is never recorded or uploaded.</li>
          <li>History, saved codes and settings live in local storage. Use backup in Settings to move them.</li>
          <li>Clearing site data in your browser also removes everything Barcoder stored.</li>
        </ul>
      </Card>
      <Card tone="flat" title="Supported formats">
        <p className="field-hint">QR Code, Code 128, Code 39, EAN-13, EAN-8, UPC-A, UPC-E, ITF-14, Codabar, Data Matrix and PDF417 can be generated. The scanner also reads Aztec, Code 93 and GS1 DataBar when the browser supports them.</p>
      </Card>
    </div>
  )
}
