import { forwardRef } from 'react'
import { Check, LoaderCircle } from 'lucide-react'
import { cx } from '../../utils/cx'

export const Button = forwardRef(function Button(
  { variant = 'secondary', size = 'md', icon: Icon, iconOnly = false, loading = false, success = false, label, children, className, type = 'button', disabled, ...rest },
  ref
) {
  let glyph = null
  if (loading) glyph = <LoaderCircle className="spin" aria-hidden="true" />
  else if (success) glyph = <Check className="check-pop" aria-hidden="true" />
  else if (Icon) glyph = <Icon aria-hidden="true" />

  return (
    <button
      ref={ref}
      type={type}
      className={cx('btn', `btn-${variant}`, size !== 'md' && `btn-${size}`, iconOnly && 'btn-icon', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-label={iconOnly ? label : undefined}
      {...rest}
    >
      {glyph}
      {!iconOnly && children}
    </button>
  )
})
