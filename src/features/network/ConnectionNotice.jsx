import { useEffect, useRef } from 'react'
import { useToast } from '../../components/ui/Toast'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'

export function ConnectionNotice() {
  const online = useOnlineStatus()
  const toast = useToast()
  const previous = useRef(online)

  useEffect(() => {
    if (previous.current === online) return
    previous.current = online
    if (online) toast.show({ title: 'Back online', tone: 'success' })
    else toast.show({ title: 'You are offline', message: 'Scanning, generating and saved codes keep working without a connection.', tone: 'info' })
  }, [online, toast])

  return null
}
