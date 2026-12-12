import { useCallback, useState } from 'react'
import { BarcodeCanvas } from '../barcode/BarcodeCanvas'

export function Thumb({ format, value, options }) {
  const [failed, setFailed] = useState(false)
  const onStatus = useCallback((status) => setFailed(!status.ok), [])
  return (
    <>
      <div style={{ display: failed ? 'none' : 'block' }}>
        <BarcodeCanvas format={format} value={value} options={options} onStatus={onStatus} />
      </div>
      {failed && <span className="field-hint">Cannot draw this value in this format.</span>}
    </>
  )
}
