import { memo } from 'react'
import { Pencil, QrCode, ScanLine, Star, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Checkbox } from '../../components/ui/Checkbox'
import { cx } from '../../utils/cx'
import { formatStamp } from '../../utils/format'
import { formatLabel } from '../barcode/formats'

export const HistoryRow = memo(function HistoryRow({ item, selecting, selected, onToggle, onRegenerate, onSave, onDelete }) {
  const Icon = item.source === 'scan' ? ScanLine : QrCode
  return (
    <li className={cx('list-row', selected && 'is-selected')}>
      {selecting ? <Checkbox checked={selected} onChange={() => onToggle(item.id)} label="" /> : <Icon aria-hidden="true" />}
      <div className="list-main">
        <div className="list-title" data-selectable>{item.value}</div>
        <div className="list-meta">{item.source === 'scan' ? 'Scanned' : 'Generated'} · {formatLabel(item.format)} · {formatStamp(item.createdAt)}</div>
      </div>
      {!selecting && (
        <div className="list-actions">
          <Button iconOnly size="sm" variant="ghost" icon={Pencil} label="Edit and regenerate" onClick={() => onRegenerate(item)} />
          <Button iconOnly size="sm" variant="ghost" icon={Star} label="Save to library" onClick={() => onSave(item)} />
          <Button iconOnly size="sm" variant="ghost" icon={Trash2} label="Delete" onClick={() => onDelete(item)} />
        </div>
      )}
    </li>
  )
})
