import { cx } from '../../utils/cx'

export function Skeleton({ width, height = '1rem', radius, className, style }) {
  return <span aria-hidden="true" className={cx('skeleton', className)} style={{ width, height, borderRadius: radius, ...style }} />
}
