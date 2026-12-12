export const FONT_OPTIONS = [
  { value: 'OCR-B', label: 'OCR-B', description: 'Clean and easy to read' },
  { value: 'OCR-A', label: 'OCR-A', description: 'Machine-readable style' }
]

export const EXPORT_TYPES = [
  { value: 'png', label: 'PNG' },
  { value: 'svg', label: 'SVG' },
  { value: 'jpeg', label: 'JPEG' }
]

export const EXTENSIONS = { png: 'png', svg: 'svg', jpeg: 'jpg' }

export function defaultOptions(settings) {
  return {
    foreground: settings.defaultForeground,
    background: settings.defaultBackground,
    barWidth: settings.defaultBarWidth,
    height: settings.defaultHeight,
    margin: 4,
    showText: true,
    font: 'OCR-B',
    textPosition: 'below',
    quietZone: true,
    eccLevel: 'M',
    scale: 1
  }
}
