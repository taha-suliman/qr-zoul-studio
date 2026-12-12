import { KeyedError } from '../i18n/keys'

// Local logo processing. Files are read with FileReader/createImageBitmap and
// re-encoded on a canvas in the browser. Nothing is uploaded anywhere.

export const LOGO_ACCEPT = 'image/png,image/jpeg,image/webp'
export const LOGO_MAX_BYTES = 5 * 1024 * 1024
const MAX_EDGE = 512

const ALLOWED_MIME = ['image/png', 'image/jpeg', 'image/webp']

/** Checks the file signature, not just the declared type or extension. */
async function sniffImageType(file: File): Promise<string | null> {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const hex = Array.from(head, (b) => b.toString(16).padStart(2, '0')).join('')
  if (hex.startsWith('89504e470d0a1a0a')) return 'image/png'
  if (hex.startsWith('ffd8ff')) return 'image/jpeg'
  if (hex.startsWith('52494646') && hex.slice(16, 24) === '57454250') return 'image/webp'
  return null
}

export class LogoError extends KeyedError {}

export async function processLogoFile(file: File): Promise<{ src: string; name: string }> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!['png', 'jpg', 'jpeg', 'webp'].includes(ext) || (file.type && !ALLOWED_MIME.includes(file.type))) {
    throw new LogoError('logo.type')
  }
  if (file.size > LOGO_MAX_BYTES) throw new LogoError('logo.size')
  if (file.size === 0) throw new LogoError('logo.empty')
  const sniffed = await sniffImageType(file)
  if (!sniffed) throw new LogoError('logo.invalid')

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new LogoError('logo.unreadable')
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const w = Math.max(1, Math.round(bitmap.width * scale))
  const h = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new LogoError('logo.browser')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  // PNG keeps transparency; it is widely supported inside SVG by image editors.
  return { src: canvas.toDataURL('image/png'), name: file.name }
}

const plateCache = new Map<string, string>()

/** Returns the logo composited on a white rounded plate (cached). */
export async function withWhitePlate(src: string): Promise<string> {
  const cached = plateCache.get(src)
  if (cached) return cached
  const img = new Image()
  img.src = src
  await img.decode()
  const edge = Math.max(img.width, img.height)
  const pad = Math.round(edge * 0.12)
  const size = edge + pad * 2
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.roundRect(0, 0, size, size, size * 0.18)
  ctx.fill()
  ctx.drawImage(img, (size - img.width) / 2, (size - img.height) / 2)
  const out = canvas.toDataURL('image/png')
  if (plateCache.size > 8) plateCache.clear()
  plateCache.set(src, out)
  return out
}
