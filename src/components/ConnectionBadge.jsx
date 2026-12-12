import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { cx } from '../utils/cx'

export function ConnectionBadge() {
  const online = useOnlineStatus()
  return (
    <span className={cx('conn', !online && 'is-offline')} role="status">
      <span className="conn-dot" aria-hidden="true" />
      {online ? 'Online' : 'Offline'}
    </span>
  )
}
