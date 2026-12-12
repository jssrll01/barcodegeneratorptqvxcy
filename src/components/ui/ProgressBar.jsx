import { cx } from '../../utils/cx'

export function ProgressBar({ value, label, warn = false }) {
  const ratio = Math.min(1, Math.max(0, value))
  return (
    <div className={cx('progress', warn && 'progress-warn')} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(ratio * 100)}>
      <div className="progress-fill" style={{ transform: `scaleX(${ratio})` }} />
    </div>
  )
}
