import { useEffect } from 'react'
import { useToast } from '../../components/ui/Toast'
import { onStorageError } from '../../services/storage'

// Errors can happen while settings load, before this component mounts, so they are queued.
let sink = null
const backlog = []

onStorageError((error) => {
  if (sink) sink(error)
  else backlog.push(error)
})

const MESSAGES = {
  quota: { title: 'Storage is full', message: 'Barcoder could not save your latest change. Delete old history or export a backup, then try again.', tone: 'error' },
  corrupted: { title: 'A saved item was unreadable', message: 'A backup copy was kept and defaults were restored for that item.', tone: 'warning' },
  unavailable: { title: 'Storage is not available', message: 'Changes will not persist. Check that private browsing is off and site data is allowed.', tone: 'warning' }
}

export function StorageNotice() {
  const toast = useToast()

  useEffect(() => {
    const show = (error) => toast.show(MESSAGES[error.type] || MESSAGES.unavailable)
    backlog.splice(0).forEach(show)
    sink = show
    return () => {
      sink = null
    }
  }, [toast])

  return null
}
