import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { Button } from './Button'
import { cx } from '../../utils/cx'

export function FilePicker({ label, buttonLabel = 'Choose file', accept, multiple = false, onFiles, hint, variant = 'button', icon: Icon = Upload }) {
  const inputRef = useRef(null)
  const [over, setOver] = useState(false)

  function emit(list) {
    const files = [...list]
    if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1))
  }

  const input = (
    <input
      ref={inputRef}
      type="file"
      className="visually-hidden"
      accept={accept}
      multiple={multiple}
      tabIndex={-1}
      aria-hidden="true"
      onChange={(event) => {
        emit(event.target.files)
        event.target.value = ''
      }}
    />
  )
  const open = () => inputRef.current.click()

  if (variant === 'button') {
    return (
      <>
        {input}
        <Button icon={Icon} onClick={open}>{label}</Button>
      </>
    )
  }

  return (
    <div
      className={cx('dropzone', over && 'is-over')}
      data-dropzone
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        emit(event.dataTransfer.files)
      }}
    >
      {input}
      <Icon aria-hidden="true" />
      <strong>{label}</strong>
      {hint && <span className="field-hint">{hint}</span>}
      <Button variant="secondary" onClick={open}>{buttonLabel}</Button>
    </div>
  )
}
