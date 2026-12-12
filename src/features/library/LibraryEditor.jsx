import { useEffect, useRef, useState } from 'react'
import { CopyPlus, Pencil, Trash2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Sheet } from '../../components/ui/Dialog'
import { Select } from '../../components/ui/Select'
import { TextField } from '../../components/ui/TextField'
import { Toggle } from '../../components/ui/Toggle'
import { formatLabel } from '../barcode/formats'

const parseTags = (text) => [...new Set(text.split(/[,\n]/).map((tag) => tag.trim().slice(0, 24)).filter(Boolean))].slice(0, 10)

export function LibraryEditor({ item, collections, onClose, onSave, onDelete, onDuplicate, onRegenerate, canRegenerate }) {
  const last = useRef(item)
  if (item) last.current = item
  const current = item || last.current
  const [label, setLabel] = useState('')
  const [note, setNote] = useState('')
  const [tags, setTags] = useState('')
  const [collectionId, setCollectionId] = useState('')
  const [favorite, setFavorite] = useState(false)

  useEffect(() => {
    if (!item) return
    setLabel(item.label)
    setNote(item.note)
    setTags(item.tags.join(', '))
    setCollectionId(item.collectionId)
    setFavorite(item.favorite)
  }, [item])

  if (!current) return null

  return (
    <Sheet
      open={Boolean(item)}
      onClose={onClose}
      title="Saved code"
      description={`${formatLabel(current.format)}: ${current.value.slice(0, 80)}`}
      footer={
        <>
          <Button variant="danger" icon={Trash2} onClick={() => onDelete(current)}>Delete</Button>
          <Button variant="primary" onClick={() => onSave(current.id, { label: label.trim(), note: note.trim(), tags: parseTags(tags), collectionId, favorite })}>Save changes</Button>
        </>
      }
    >
      <div className="stack">
        <TextField label="Label" value={label} onChange={(event) => setLabel(event.target.value)} maxLength={80} />
        <TextField label="Notes" multiline value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} />
        <TextField label="Tags" value={tags} onChange={(event) => setTags(event.target.value)} hint="Separate tags with commas. Up to 10." />
        <Select label="Collection" value={collectionId} onChange={setCollectionId} options={[{ value: '', label: 'No collection' }, ...collections.map((c) => ({ value: c.id, label: c.name }))]} />
        <Toggle label="Favorite" checked={favorite} onChange={setFavorite} />
        <div className="row">
          {canRegenerate && <Button icon={Pencil} onClick={() => onRegenerate(current)}>Edit and regenerate</Button>}
          <Button icon={CopyPlus} onClick={() => onDuplicate(current)}>Duplicate</Button>
        </div>
      </div>
    </Sheet>
  )
}
