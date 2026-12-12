// Local export: SVG as-is, raster formats drawn from the same SVG on a canvas.
import { KeyedError } from '../i18n/keys'
import type { ComposedSvg } from './frame'
import type { ExportFormat, QrType } from './types'

export const MAX_EXPORT_EDGE = 8192

const MIME: Record<ExportFormat, string> = {
  png: 'image/png',
  svg: 'image/svg+xml',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
}

export const FORMAT_INFO: Record<ExportFormat, { label: string; transparency: boolean }> = {
  png: { label: 'PNG', transparency: true },
  svg: { label: 'SVG', transparency: true },
  jpeg: { label: 'JPEG', transparency: false },
  webp: { label: 'WebP', transparency: true },
}

export function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export async function loadSvgImage(svg: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    return img
  } finally {
    // Safe to revoke after decode; the bitmap is retained by the element.
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
}

/** Draws the SVG on a canvas of the given pixel size. */
export async function rasterize(svg: string, width: number, height: number, solidBackground?: string): Promise<HTMLCanvasElement> {
  const img = await loadSvgImage(svg)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new KeyedError('export.canvas')
  if (solidBackground) {
    ctx.fillStyle = solidBackground
    ctx.fillRect(0, 0, width, height)
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)
  return canvas
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new KeyedError('export.encode'))), mime, quality)
  })
}

export interface ExportRequest {
  composed: ComposedSvg
  format: ExportFormat
  scale: number
  /** Used to fill JPEG output (which has no transparency). */
  fallbackBackground: string
}

export function exportDimensions(composed: ComposedSvg, format: ExportFormat, scale: number): { width: number; height: number } {
  if (format === 'svg') return { width: composed.width, height: composed.height }
  let w = Math.round(composed.width * scale)
  let h = Math.round(composed.height * scale)
  const over = Math.max(w, h) / MAX_EXPORT_EDGE
  if (over > 1) {
    w = Math.round(w / over)
    h = Math.round(h / over)
  }
  return { width: w, height: h }
}

export async function createExportBlob(req: ExportRequest): Promise<Blob> {
  const { composed, format, scale } = req
  if (format === 'svg') {
    const doc = `<?xml version="1.0" encoding="UTF-8"?>\n${composed.svg}`
    return new Blob([doc], { type: MIME.svg })
  }
  const { width, height } = exportDimensions(composed, format, scale)
  const canvas = await rasterize(composed.svg, width, height, format === 'jpeg' ? req.fallbackBackground : undefined)
  const quality = format === 'jpeg' ? 0.95 : format === 'webp' ? 0.95 : undefined
  const blob = await canvasToBlob(canvas, MIME[format], quality)
  if (blob.type !== MIME[format]) {
    throw new KeyedError('export.unsupported', { format: FORMAT_INFO[format].label })
  }
  return blob
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

function slugify(value: string, max = 32): string {
  return value
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/g, '')
}

/** e.g. qr-url-zoulcode-com-1024px.png */
export function buildFilename(type: QrType, hint: string, format: ExportFormat, width: number): string {
  const slug = slugify(hint)
  const ext = format === 'jpeg' ? 'jpg' : format
  return ['qr', type, slug, format === 'svg' ? '' : `${width}px`].filter(Boolean).join('-') + `.${ext}`
}
