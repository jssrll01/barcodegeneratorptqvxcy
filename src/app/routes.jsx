import { lazy } from 'react'
import { History, Library, QrCode, ScanLine, Settings } from 'lucide-react'
import {
  AboutSkeleton,
  BatchSkeleton,
  GenerateSkeleton,
  HistorySkeleton,
  LibrarySkeleton,
  NotFoundSkeleton,
  ScanSkeleton,
  SettingsSkeleton
} from '../components/skeletons/PageSkeletons'

const loaders = {
  scan: () => import('../pages/ScanPage'),
  generate: () => import('../pages/GeneratePage'),
  batch: () => import('../pages/BatchPage'),
  history: () => import('../pages/HistoryPage'),
  library: () => import('../pages/LibraryPage'),
  settings: () => import('../pages/SettingsPage'),
  about: () => import('../pages/AboutPage'),
  notfound: () => import('../pages/NotFoundPage')
}

const define = (id, path, section, title, Skeleton) => ({ id, path, section, title, Skeleton, Page: lazy(loaders[id]) })

export const ROUTES = [
  define('scan', '/scan', '/scan', 'Scan', ScanSkeleton),
  define('generate', '/generate', '/generate', 'Generate', GenerateSkeleton),
  define('batch', '/batch', '/generate', 'Batch generator', BatchSkeleton),
  define('history', '/history', '/history', 'History', HistorySkeleton),
  define('library', '/library', '/library', 'Library', LibrarySkeleton),
  define('settings', '/settings', '/settings', 'Settings', SettingsSkeleton),
  define('about', '/about', '/settings', 'About', AboutSkeleton)
]

const NOT_FOUND = define('notfound', '*', '/scan', 'Page not found', NotFoundSkeleton)

export const NAV_ITEMS = [
  { path: '/scan', label: 'Scan', icon: ScanLine },
  { path: '/generate', label: 'Generate', icon: QrCode },
  { path: '/history', label: 'History', icon: History },
  { path: '/library', label: 'Library', icon: Library },
  { path: '/settings', label: 'Settings', icon: Settings }
]

export function matchRoute(path) {
  return ROUTES.find((route) => route.path === path) || NOT_FOUND
}

export function preloadRoute(path) {
  const route = ROUTES.find((item) => item.path === path)
  if (route) loaders[route.id]()
}
