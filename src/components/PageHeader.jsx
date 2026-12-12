import { ArrowLeft } from 'lucide-react'
import { Button } from './ui/Button'
import { ConnectionBadge } from './ConnectionBadge'
import { useRouter } from '../app/Router'

export function PageHeader({ title, description, actions, backTo }) {
  const router = useRouter()
  return (
    <header>
      {backTo && (
        <Button className="page-back" variant="ghost" size="sm" icon={ArrowLeft} onClick={() => router.back(backTo)}>
          Back
        </Button>
      )}
      <div className="page-header">
        <div>
          <h1 className="page-title">{title}</h1>
          {description && <p className="page-desc">{description}</p>}
        </div>
        <div className="page-actions">
          {actions}
          <ConnectionBadge />
        </div>
      </div>
    </header>
  )
}
