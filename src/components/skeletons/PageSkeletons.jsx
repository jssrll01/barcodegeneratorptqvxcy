import { Skeleton } from '../ui/Skeleton'

function Header() {
  return (
    <div className="page-header">
      <div className="stack" style={{ gap: 'var(--s-2)' }}>
        <Skeleton width="9rem" height="2rem" />
        <Skeleton width="16rem" height="1rem" />
      </div>
    </div>
  )
}

function Rows({ count = 5, height = '4rem' }) {
  return (
    <div className="stack">
      {Array.from({ length: count }, (_, index) => <Skeleton key={index} height={height} radius="var(--r-m)" />)}
    </div>
  )
}

function Shell({ label, children }) {
  return (
    <div className="page-inner" role="status" aria-busy="true" aria-label={`Loading ${label}`}>
      <Header />
      {children}
    </div>
  )
}

export const ScanSkeleton = () => (
  <Shell label="scanner">
    <Skeleton height="min(58dvh, 28rem)" radius="var(--r-l)" />
    <div className="row">
      <Skeleton width="7rem" height="2.5rem" radius="var(--r-m)" />
      <Skeleton width="7rem" height="2.5rem" radius="var(--r-m)" />
    </div>
  </Shell>
)

export const GenerateSkeleton = () => (
  <Shell label="generator">
    <div className="split">
      <Rows count={5} height="3.5rem" />
      <Skeleton height="18rem" radius="var(--r-l)" />
    </div>
  </Shell>
)

export const BatchSkeleton = () => (
  <Shell label="batch generator">
    <Skeleton height="10rem" radius="var(--r-m)" />
    <Rows count={3} />
  </Shell>
)

export const HistorySkeleton = () => (
  <Shell label="history">
    <Skeleton height="2.75rem" radius="var(--r-m)" />
    <Rows count={6} />
  </Shell>
)

export const LibrarySkeleton = () => (
  <Shell label="library">
    <Skeleton height="2.75rem" radius="var(--r-m)" />
    <div className="grid-cards">
      {Array.from({ length: 6 }, (_, index) => <Skeleton key={index} height="9rem" radius="var(--r-l)" />)}
    </div>
  </Shell>
)

export const SettingsSkeleton = () => (
  <Shell label="settings">
    <Rows count={4} height="7rem" />
  </Shell>
)

export const AboutSkeleton = () => (
  <Shell label="about">
    <Skeleton width="4rem" height="4rem" radius="var(--r-l)" />
    <Rows count={3} height="3rem" />
  </Shell>
)

export const NotFoundSkeleton = () => (
  <Shell label="page">
    <Skeleton height="8rem" radius="var(--r-l)" />
  </Shell>
)
