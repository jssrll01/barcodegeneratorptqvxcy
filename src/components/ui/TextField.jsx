import { forwardRef, useId } from 'react'
import { CircleAlert } from 'lucide-react'
import { cx } from '../../utils/cx'

export const TextField = forwardRef(function TextField(
  { label, hint, error, multiline = false, mono = false, icon: Icon, action, className, id, ...rest },
  ref
) {
  const generated = useId()
  const fieldId = id || generated
  const messageId = `${fieldId}-message`
  const Tag = multiline ? 'textarea' : 'input'

  return (
    <div className={cx('field', className)}>
      {label && <label htmlFor={fieldId} className="field-label">{label}</label>}
      <div className={cx('input-wrap', error && 'has-error')}>
        {Icon && <Icon className="input-icon" aria-hidden="true" />}
        <Tag
          ref={ref}
          id={fieldId}
          className={cx('input', mono && 'mono', multiline && 'textarea')}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          {...rest}
        />
        {action}
      </div>
      {error ? (
        <p id={messageId} className="field-error" role="alert"><CircleAlert aria-hidden="true" />{error}</p>
      ) : (
        hint && <p id={messageId} className="field-hint">{hint}</p>
      )}
    </div>
  )
})
