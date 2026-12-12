import { CircleAlert } from 'lucide-react'
import { useRouter } from '../app/Router'
import { PageHeader } from '../components/PageHeader'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'

export default function NotFoundPage() {
  const router = useRouter()
  return (
    <div className="page-inner">
      <PageHeader title="Page not found" />
      <EmptyState icon={CircleAlert} title="This screen does not exist" description="The address may be mistyped or from an older version. Your saved data is untouched." action={<Button variant="primary" onClick={() => router.navigate('/scan', { replace: true })}>Go to Scan</Button>} />
    </div>
  )
}
