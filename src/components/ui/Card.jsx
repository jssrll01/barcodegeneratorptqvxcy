import { cx } from '../../utils/cx'

export function Card({ tone = 'secondary', as: Tag = 'section', title, className, children, ...rest }) {
  return (
    <Tag className={cx('card', `card-${tone}`, className)} {...rest}>
      {title && <h2 className="card-title">{title}</h2>}
      {children}
    </Tag>
  )
}
