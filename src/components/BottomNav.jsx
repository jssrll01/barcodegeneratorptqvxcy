import { NAV_ITEMS, preloadRoute } from '../app/routes'
import { useRouter } from '../app/Router'

export function BottomNav({ section }) {
  const { navigate } = useRouter()

  function onClick(event, path) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    navigate(path, { replace: true })
  }

  return (
    <nav className="nav" aria-label="Primary">
      <div className="nav-brand">
        <img className="logo" src="/icon.svg" alt="Barcoder" width="40" height="40" />
      </div>
      {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
        <a
          key={path}
          href={path}
          className="nav-item"
          aria-current={section === path ? 'page' : undefined}
          onPointerEnter={() => preloadRoute(path)}
          onPointerDown={() => preloadRoute(path)}
          onClick={(event) => onClick(event, path)}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  )
}
