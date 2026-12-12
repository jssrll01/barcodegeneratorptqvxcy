import { Component } from 'react'
import { CloudOff, RotateCw, TriangleAlert } from 'lucide-react'
import { Button } from './Button'

const isChunkError = (error) => /dynamically imported module|Importing a module script|ChunkLoadError|Failed to fetch/i.test(String(error && error.message))

export class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidUpdate(previous) {
    if (this.state.error && previous.resetKey !== this.props.resetKey) this.setState({ error: null })
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    const offline = isChunkError(error) && !navigator.onLine
    const Icon = offline ? CloudOff : TriangleAlert
    return (
      <div className="fallback" role="alert">
        <div className="empty-icon"><Icon aria-hidden="true" /></div>
        <h1>{offline ? 'This screen is not saved on this device yet' : 'Barcoder hit an unexpected error'}</h1>
        <p>
          {offline
            ? 'Reconnect once and open this screen. After that it works offline.'
            : 'Your saved codes and settings are untouched. Try again, or reload the app.'}
        </p>
        <code className="fallback-detail mono" data-selectable>{String(error.message || error).slice(0, 160)}</code>
        <div className="row" style={{ display: 'flex', gap: 'var(--s-2)' }}>
          <Button onClick={() => this.setState({ error: null })}>Try again</Button>
          <Button variant="primary" icon={RotateCw} onClick={() => window.location.reload()}>Reload app</Button>
        </div>
      </div>
    )
  }
}
