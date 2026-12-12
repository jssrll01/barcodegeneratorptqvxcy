import { useDeferredValue, useMemo, useState } from 'react'
import { Folder, FolderPlus, Library, ListChecks, Pencil, Search, Star, Trash2 } from 'lucide-react'
import { useRouter } from '../app/Router'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { Checkbox } from '../components/ui/Checkbox'
import { useDialogs } from '../components/ui/Confirm'
import { EmptyState } from '../components/ui/EmptyState'
import { Select } from '../components/ui/Select'
import { TextField } from '../components/ui/TextField'
import { useToast } from '../components/ui/Toast'
import { setDraft } from '../features/barcode/draft'
import { FORMAT_MAP, formatLabel } from '../features/barcode/formats'
import { defaultOptions } from '../features/barcode/options'
import { LibraryEditor } from '../features/library/LibraryEditor'
import { Thumb } from '../features/library/Thumb'
import { useSettings } from '../features/settings/SettingsContext'
import { useStoredState } from '../hooks/useStoredState'
import { EMPTY_LIST, makeId, newestFirst } from '../services/records'
import { STORAGE_KEYS } from '../services/storage'
import { cx } from '../utils/cx'

const PAGE = 24
const SORT_OPTIONS = [{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Oldest first' }, { value: 'label', label: 'Label A to Z' }]
const SORTS = {
  newest: newestFirst,
  oldest: (a, b) => newestFirst(b, a),
  label: (a, b) => (a.label || a.value).localeCompare(b.label || b.value)
}

function collectionError(name, collections, selfId) {
  const value = name.trim()
  if (!value) return 'Enter a name.'
  if (value.length > 40) return 'Use 40 characters or fewer.'
  if (collections.some((c) => c.id !== selfId && c.name.toLowerCase() === value.toLowerCase())) return 'A collection with this name already exists.'
  return ''
}

export default function LibraryPage() {
  const router = useRouter()
  const toast = useToast()
  const dialogs = useDialogs()
  const { settings } = useSettings()
  const [library, setLibrary] = useStoredState(STORAGE_KEYS.library, EMPTY_LIST)
  const [collections, setCollections] = useStoredState(STORAGE_KEYS.collections, EMPTY_LIST)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')
  const [shown, setShown] = useState(PAGE)
  const [selecting, setSelecting] = useState(false)
  const [selected, setSelected] = useState(() => new Set())
  const [editingId, setEditingId] = useState(null)
  const deferredQuery = useDeferredValue(query)
  const fallback = useMemo(() => defaultOptions(settings), [settings])
  const activeCollection = collections.find((c) => c.id === filter)

  const rows = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase()
    return library
      .filter((item) => filter === 'all' || (filter === 'favorites' ? item.favorite : item.collectionId === filter))
      .filter((item) => !needle || [item.label, item.value, item.note, item.tags.join(' '), formatLabel(item.format)].join(' ').toLowerCase().includes(needle))
      .sort(SORTS[sort])
  }, [library, deferredQuery, filter, sort])
  const visible = rows.slice(0, shown)
  const editing = library.find((item) => item.id === editingId) || null

  const patch = (id, changes) => setLibrary((list) => list.map((item) => (item.id === id ? { ...item, ...changes, updatedAt: new Date().toISOString() } : item)))

  function toggle(id) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function removeItems(ids) {
    const removed = library.filter((item) => ids.has(item.id))
    if (removed.length === 0) return
    setLibrary((list) => list.filter((item) => !ids.has(item.id)))
    setSelected(new Set())
    setSelecting(false)
    setEditingId(null)
    toast.show({ title: removed.length === 1 ? 'Code deleted' : `${removed.length} codes deleted`, tone: 'info', action: { label: 'Undo', onAction: () => setLibrary((list) => [...removed, ...list].sort(newestFirst)) } })
  }

  function duplicate(item) {
    const now = new Date().toISOString()
    setLibrary((list) => [{ ...item, id: makeId(), label: item.label ? `${item.label} copy` : '', favorite: false, createdAt: now, updatedAt: now }, ...list])
    setEditingId(null)
    toast.show({ title: 'Code duplicated', tone: 'success' })
  }

  function regenerate(item) {
    setDraft({ format: item.format, value: item.value, options: item.options || undefined })
    router.navigate('/generate', { replace: true })
  }

  async function addCollection() {
    const name = await dialogs.prompt({ title: 'New collection', inputLabel: 'Name', confirmLabel: 'Create', validate: (value) => collectionError(value, collections) })
    if (name === null) return
    const entry = { id: makeId(), name: name.trim() }
    setCollections((list) => [...list, entry])
    setFilter(entry.id)
  }

  async function renameCollection() {
    const name = await dialogs.prompt({ title: 'Rename collection', inputLabel: 'Name', defaultValue: activeCollection.name, confirmLabel: 'Rename', validate: (value) => collectionError(value, collections, activeCollection.id) })
    if (name !== null) setCollections((list) => list.map((c) => (c.id === activeCollection.id ? { ...c, name: name.trim() } : c)))
  }

  async function removeCollection() {
    const ok = await dialogs.confirm({ title: `Delete "${activeCollection.name}"?`, message: 'The codes inside stay in your library without a collection.', confirmLabel: 'Delete collection', tone: 'danger' })
    if (!ok) return
    setLibrary((list) => list.map((item) => (item.collectionId === activeCollection.id ? { ...item, collectionId: '' } : item)))
    setCollections((list) => list.filter((c) => c.id !== activeCollection.id))
    setFilter('all')
  }

  function moveSelected(collectionId) {
    setLibrary((list) => list.map((item) => (selected.has(item.id) ? { ...item, collectionId } : item)))
    toast.show({ title: `${selected.size} moved`, tone: 'success' })
    setSelected(new Set())
    setSelecting(false)
  }

  const chips = [{ id: 'all', name: 'All', icon: Library }, { id: 'favorites', name: 'Favorites', icon: Star }, ...collections.map((c) => ({ id: c.id, name: c.name, icon: Folder }))]

  return (
    <div className="page-inner">
      <PageHeader
        title="Library"
        description="Codes you saved, with notes, tags and collections."
        actions={library.length > 0 && <Button size="sm" icon={ListChecks} aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setSelected(new Set()) }}>{selecting ? 'Done' : 'Select'}</Button>}
      />

      {library.length === 0 ? (
        <EmptyState icon={Library} title="No saved codes yet" description="Save a generated code from the preview, or save a scan result, and it will be kept here for next time." action={<Button variant="primary" onClick={() => router.navigate('/generate', { replace: true })}>Generate a code</Button>} />
      ) : (
        <>
          <div className="toolbar">
            <TextField className="grow" label="Search" icon={Search} type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
            <Select label="Sort" value={sort} onChange={setSort} options={SORT_OPTIONS} />
          </div>
          <div className="chip-row" role="group" aria-label="Collections">
            {chips.map(({ id, name, icon: Icon }) => (
              <button key={id} type="button" className="filter-chip" aria-pressed={filter === id} onClick={() => { setFilter(id); setShown(PAGE) }}><Icon aria-hidden="true" />{name}</button>
            ))}
            <Button size="sm" variant="ghost" icon={FolderPlus} onClick={addCollection}>New collection</Button>
          </div>
          {activeCollection && (
            <div className="row">
              <Button size="sm" icon={Pencil} onClick={renameCollection}>Rename</Button>
              <Button size="sm" variant="danger" icon={Trash2} onClick={removeCollection}>Delete collection</Button>
            </div>
          )}

          {selecting && (
            <div className="bulk-bar">
              <Checkbox checked={visible.length > 0 && visible.every((item) => selected.has(item.id))} indeterminate={selected.size > 0 && !visible.every((item) => selected.has(item.id))} label={`${selected.size} selected`} onChange={(all) => setSelected(all ? new Set(visible.map((item) => item.id)) : new Set())} />
              <Select placeholder="Move to" value={null} onChange={moveSelected} options={[{ value: '', label: 'No collection' }, ...collections.map((c) => ({ value: c.id, label: c.name }))]} disabled={selected.size === 0} />
              <Button variant="danger" size="sm" icon={Trash2} disabled={selected.size === 0} onClick={() => removeItems(selected)}>Delete</Button>
            </div>
          )}

          {rows.length === 0 ? (
            <EmptyState icon={Search} title="No saved codes match" description="Try a different search or collection." action={<Button onClick={() => { setQuery(''); setFilter('all') }}>Show everything</Button>} />
          ) : (
            <div className="grid-cards stagger">
              {visible.map((item, index) => {
                const generatable = Boolean(FORMAT_MAP[item.format])
                const isSelected = selected.has(item.id)
                return (
                  <div key={item.id} className={cx('lib-card', isSelected && 'is-selected')} style={{ '--i': index }}>
                    <button type="button" className="lib-main" onClick={() => (selecting ? toggle(item.id) : setEditingId(item.id))} aria-label={`${selecting ? 'Select' : 'Open'} ${item.label || item.value}`}>
                      <div className="lib-thumb">{generatable ? <Thumb format={item.format} value={item.value} options={{ ...fallback, ...(item.options || {}) }} /> : <span className="chip">{formatLabel(item.format)}</span>}</div>
                      <div className="list-main">
                        <div className="list-title">{item.label || item.value}</div>
                        <div className="list-meta">{formatLabel(item.format)}{item.tags.length > 0 ? ` · ${item.tags.join(', ')}` : ''}</div>
                      </div>
                    </button>
                    <div className="lib-foot">
                      {selecting ? <Checkbox checked={isSelected} onChange={() => toggle(item.id)} label="Select" /> : <Button iconOnly size="sm" variant="ghost" icon={Star} className={item.favorite ? 'is-fav' : undefined} label={item.favorite ? 'Remove from favorites' : 'Add to favorites'} aria-pressed={item.favorite} onClick={() => patch(item.id, { favorite: !item.favorite })} />}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          {shown < rows.length && <Button onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, rows.length - shown)} more</Button>}
        </>
      )}

      <LibraryEditor
        item={editing}
        collections={collections}
        canRegenerate={editing ? Boolean(FORMAT_MAP[editing.format]) : false}
        onClose={() => setEditingId(null)}
        onSave={(id, changes) => { patch(id, changes); setEditingId(null) }}
        onDelete={(item) => removeItems(new Set([item.id]))}
        onDuplicate={duplicate}
        onRegenerate={regenerate}
      />
    </div>
  )
}
