import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

function PrintSheet({ job }) {
  const { sheet, items, caption } = job
  const perPage = sheet.cols * sheet.rows
  const pages = []
  for (let index = 0; index < items.length; index += perPage) pages.push(items.slice(index, index + perPage))
  const gridStyle = {
    gridTemplateColumns: `repeat(${sheet.cols}, ${sheet.cellW}mm)`,
    gridAutoRows: `${sheet.cellH}mm`,
    columnGap: `${sheet.gapX}mm`,
    rowGap: `${sheet.gapY}mm`,
    padding: `${sheet.top}mm 0 0 ${sheet.left}mm`,
    justifyContent: sheet.center ? 'center' : 'start'
  }

  return (
    <div className="print-root" aria-hidden="true">
      {pages.map((page, pageIndex) => (
        <div key={pageIndex} className="print-page" style={gridStyle}>
          {page.map((item, index) => (
            <figure key={index} className="print-cell">
              <img src={item.src} alt="" />
              {caption && <figcaption>{item.caption}</figcaption>}
            </figure>
          ))}
        </div>
      ))}
    </div>
  )
}

export function usePrint() {
  const [job, setJob] = useState(null)
  const start = useCallback((next) => setJob(next), [])

  useEffect(() => {
    if (!job) return undefined
    let cancelled = false
    const finish = () => setJob(null)
    const fallback = setTimeout(finish, 60000)

    async function run() {
      const images = [...document.querySelectorAll('.print-root img')]
      await Promise.all(images.map((image) => image.decode().catch(() => undefined)))
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      if (cancelled) return
      window.addEventListener('afterprint', finish, { once: true })
      window.print()
    }
    run()

    return () => {
      cancelled = true
      clearTimeout(fallback)
      window.removeEventListener('afterprint', finish)
    }
  }, [job])

  return [start, job ? createPortal(<PrintSheet job={job} />, document.body) : null]
}
