import { useDeferredValue, useMemo, useState } from 'react'
import { FileJson, FileSpreadsheet, History, ListChecks, Search, Trash2 } from 'lucide-react'
import { useRouter } from '../app/Router'
import { PageHeader } from '../components/PageHeader'
import { AnimatedNumber } from '../components/ui/AnimatedNumber'
import { Button } from '../components/ui/Button'
import { Checkbox } from '../components/ui/Checkbox'
import { useDialogs } from '../components/ui/Confirm'
import { EmptyState } from '../components/ui/EmptyState'
import { Segmented } from '../components/ui/RadioGroup'
import { Select } from '../components/ui/Select'
import { TextField } from '../components/ui/TextField'
import { useToast } from '../components/ui/Toast'
import { setDraft } from '../features/barcode/draft'
import { FORMAT_MAP, formatLabel } from '../features/barcode/formats'
import { HistoryRow } from '../features/history/HistoryRow'
import { useStoredState } from '../hooks/useStoredState'
import { EMPTY_LIST, makeLibraryItem, newestFirst } from '../services/records'
import { STORAGE_KEYS } from '../services/storage'
import { downloadText } from '../utils/download'
import { formatStamp, toCsv } from '../utils/format'

const PAGE = 50
const SOURCES = [{ value: 'all', label: 'All' }, { value: 'scan', label: 'Scanned' }, { value: 'generate', label: 'Generated' }]
const SORT_OPTIONS = [{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Oldest first' }, { value: 'value', label: 'Value A to Z' }, { value: 'format', label: 'Format' }]
const SORTS = {
  newest: newestFirst,
  oldest: (a, b) => newestFirst(b, a),
  value: (a, b) => a.value.localeCompare(b.value),
  format: (a, b) => formatLabel(a.format).localeCompare(formatLabel(b.format))
}

export default function HistoryPage() {
  const router = useRouter()
  const toast = useToast()
  const dialogs = useDialogs()
  const [history, setHistory] = useStoredState(STORAGE_KEYS.history, EMPTY_LIST)
  const [library, setLibrary] = useStoredState(STORAGE_KEYS.library, EMPTY_LIST)
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('all')
  const [format, setFormat] = useState('all')
  const [sort, setSort] = useState('newest')
  const [shown, setShown] = useState(PAGE)
  const [selecting, setSelecting] = useState(false)
  const [selected, setSelected] = useState(() => new Set())
  const deferredQuery = useDeferredValue(query)

  const formatOptions = useMemo(
    () => [{ value: 'all', label: 'All formats' }, ...[...new Set(history.map((item) => item.format))].map((id) => ({ value: id, label: formatLabel(id) }))],
    [history]
  )

  const rows = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase()
    return history
      .filter((item) => (source === 'all' || item.source === source) && (format === 'all' || item.format === format))
      .filter((item) => !needle || item.value.toLowerCase().includes(needle) || formatLabel(item.format).toLowerCase().includes(needle))
      .sort(SORTS[sort])
  }, [history, deferredQuery, source, format, sort])

  const visible = rows.slice(0, shown)

  function toggle(id) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function removeItems(ids) {
    const removed = history.filter((item) => ids.has(item.id))
    if (removed.length === 0) return
    setHistory((list) => list.filter((item) => !ids.has(item.id)))
    setSelected(new Set())
    setSelecting(false)
    toast.show({
      title: removed.length === 1 ? 'Entry deleted' : `${removed.length} entries deleted`,
      tone: 'info',
      action: { label: 'Undo', onAction: () => setHistory((list) => [...removed, ...list].sort(newestFirst)) }
    })
  }

  async function clearAll() {
    const ok = await dialogs.confirm({ title: 'Delete all history?', message: `This removes ${history.length} entries. You can undo right after.`, confirmLabel: 'Delete all', tone: 'danger' })
    if (ok) removeItems(new Set(history.map((item) => item.id)))
  }

  function regenerate(item) {
    if (!FORMAT_MAP[item.format]) {
      toast.show({ title: `${formatLabel(item.format)} can be scanned but not generated`, tone: 'info' })
      return
    }
    setDraft({ format: item.format, value: item.value })
    router.navigate('/generate', { replace: true })
  }

  function saveToLibrary(item) {
    if (library.some((entry) => entry.value === item.value && entry.format === item.format)) {
      toast.show({ title: 'Already in your library', tone: 'info' })
      return
    }
    setLibrary((list) => [makeLibraryItem({ format: item.format, value: item.value, source: item.source }), ...list])
    toast.show({ title: 'Saved to library', tone: 'success' })
  }

  const exportCsv = () => downloadText(toCsv(['time', 'source', 'format', 'value'], rows.map((item) => [item.createdAt, item.source, formatLabel(item.format), item.value])), 'barcoder-history.csv', 'text/csv')
  const exportJson = () => downloadText(JSON.stringify(rows, null, 2), 'barcoder-history.json', 'application/json')
  const clearFilters = () => { setQuery(''); setSource('all'); setFormat('all') }

  return (
    <div className="page-inner">
      <PageHeader
        title="History"
        description="Codes you scanned or exported, newest first."
        actions={history.length > 0 && <Button size="sm" icon={ListChecks} aria-pressed={selecting} onClick={() => { setSelecting(!selecting); setSelected(new Set()) }}>{selecting ? 'Done' : 'Select'}</Button>}
      />

      {history.length === 0 ? (
        <EmptyState icon={History} title="Nothing in history yet" description="Scans and exported codes are listed here. Scan a code or generate one to start." action={<Button variant="primary" onClick={() => router.navigate('/scan', { replace: true })}>Open scanner</Button>} />
      ) : (
        <>
          <div className="toolbar">
            <TextField className="grow" label="Search" icon={Search} type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
            <Select label="Format" value={format} onChange={setFormat} options={formatOptions} />
            <Select label="Sort" value={sort} onChange={setSort} options={SORT_OPTIONS} />
          </div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <Segmented value={source} onChange={setSource} options={SOURCES} label="Source" />
            <span className="field-hint"><AnimatedNumber value={rows.length} /> of {history.length} shown</span>
          </div>

          {selecting && (
            <div className="bulk-bar">
              <Checkbox checked={visible.length > 0 && visible.every((item) => selected.has(item.id))} indeterminate={selected.size > 0 && !visible.every((item) => selected.has(item.id))} label={`${selected.size} selected`} onChange={(all) => setSelected(all ? new Set(visible.map((item) => item.id)) : new Set())} />
              <Button variant="danger" size="sm" icon={Trash2} disabled={selected.size === 0} onClick={() => removeItems(selected)}>Delete</Button>
            </div>
          )}

          {rows.length === 0 ? (
            <EmptyState icon={Search} title="No entries match" description="Try a different search, or clear the filters." action={<Button onClick={clearFilters}>Clear filters</Button>} />
          ) : (
            <ul className="list stack stagger" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 'var(--s-2)' }}>
              {visible.map((item, index) => (
                <HistoryRow key={item.id} item={item} selecting={selecting} selected={selected.has(item.id)} onToggle={toggle} onRegenerate={regenerate} onSave={saveToLibrary} onDelete={(entry) => removeItems(new Set([entry.id]))} style={{ '--i': index }} />
              ))}
            </ul>
          )}
          {shown < rows.length && <Button onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, rows.length - shown)} more</Button>}

          <div className="row">
            <Button icon={FileSpreadsheet} onClick={exportCsv}>Export CSV</Button>
            <Button icon={FileJson} onClick={exportJson}>Export JSON</Button>
            <Button variant="danger" icon={Trash2} onClick={clearAll}>Delete all</Button>
          </div>
          <p className="field-hint">Latest entry: {formatStamp(history[0].createdAt)}. History keeps up to the limit set in Settings.</p>
        </>
      )}
    </div>
  )
}
