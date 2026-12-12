import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { Button } from './Button'
import { Modal } from './Dialog'
import { TextField } from './TextField'

const DialogContext = createContext(null)

export const useDialogs = () => useContext(DialogContext)

export function DialogProvider({ children }) {
  const [config, setConfig] = useState(null)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const resolver = useRef(null)

  const ask = useCallback(
    (next) =>
      new Promise((resolve) => {
        resolver.current = resolve
        setText(next.defaultValue || '')
        setError('')
        setConfig(next)
        setOpen(true)
      }),
    []
  )

  const api = useMemo(
    () => ({
      confirm: (options) => ask({ kind: 'confirm', ...options }),
      alert: (options) => ask({ kind: 'alert', ...options }),
      prompt: (options) => ask({ kind: 'prompt', ...options })
    }),
    [ask]
  )

  function finish(result) {
    setOpen(false)
    const resolve = resolver.current
    resolver.current = null
    if (resolve) resolve(result)
  }

  function cancel() {
    finish(config.kind === 'prompt' ? null : false)
  }

  function submit(event) {
    event?.preventDefault()
    if (config.kind === 'prompt') {
      const problem = config.validate ? config.validate(text) : ''
      if (problem) {
        setError(problem)
        return
      }
      finish(text)
      return
    }
    finish(true)
  }

  const danger = config && config.tone === 'danger'

  return (
    <DialogContext.Provider value={api}>
      {children}
      {config && (
        <Modal
          open={open}
          onClose={cancel}
          size="sm"
          title={config.title}
          description={config.message}
          footer={
            <>
              {config.kind !== 'alert' && <Button variant="ghost" onClick={cancel}>{config.cancelLabel || 'Cancel'}</Button>}
              <Button variant={danger ? 'danger' : 'primary'} onClick={submit} data-autofocus={config.kind === 'prompt' ? undefined : true}>
                {config.confirmLabel || (config.kind === 'alert' ? 'OK' : 'Confirm')}
              </Button>
            </>
          }
        >
          {config.kind === 'prompt' && (
            <form onSubmit={submit}>
              <TextField
                data-autofocus
                label={config.inputLabel}
                value={text}
                error={error}
                onChange={(event) => {
                  setText(event.target.value)
                  setError('')
                }}
              />
            </form>
          )}
        </Modal>
      )}
    </DialogContext.Provider>
  )
}
