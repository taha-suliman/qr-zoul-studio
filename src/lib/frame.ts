// Composes the final SVG: the QR code, optionally wrapped in a decorative frame.
// The result is used verbatim by the preview and by every export format.
import { QR_UNITS } from './qr'
import type { FrameConfig } from './types'

export interface ComposeInput {
  qrSvg: string
  frame: FrameConfig
  includeFrame: boolean
  transparent: boolean
  /** Output pixel size of the QR square itself. */
  size: number
  /** Optional base64 WOFF2 font embedded so frame text renders identically everywhere. */
  fontBase64?: string | null
  /** Optional base64 WOFF2 Arabic font, used when the frame text contains Arabic letters. */
  arabicFontBase64?: string | null
}

export interface ComposedSvg {
  svg: string
  width: number
  height: number
}

export const FRAME_FONT_FAMILY = 'QRFrameSans'

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** Rough width estimate for a bold sans font, in em. Wide glyphs count more. */
function estimateTextEm(text: string): number {
  let em = 0
  for (const ch of text) {
    if (/[MW@%]/.test(ch)) em += 0.86
    else if (/[A-Z]/.test(ch)) em += 0.66
    else if (/[il.,:;'!|]/.test(ch)) em += 0.28
    else if (ch === ' ') em += 0.26
    else if (ch.codePointAt(0)! > 0x2e80) em += 1 // CJK and emoji
    else em += 0.55
  }
  return em
}

/** Inserts x/y/width/height on the QR's root <svg> so it can be nested. */
function nestQr(qrSvg: string, x: number, y: number): string {
  return qrSvg.replace(/<svg\b([^>]*)>/, (_m, attrs: string) => {
    const cleaned = attrs
      .replace(/\s(width|height|x|y)="[^"]*"/g, '')
      .replace(/\sxmlns(:xlink)?="[^"]*"/g, '')
    return `<svg x="${x}" y="${y}" width="${QR_UNITS}" height="${QR_UNITS}"${cleaned}>`
  })
}

const ARABIC_RANGE = 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F,U+0660-0669'
const LATIN_RANGE = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215'

export const hasArabic = (s: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(s)

function fontStyle(latin?: string | null, arabic?: string | null): string {
  const faces: string[] = []
  if (latin) faces.push(`@font-face{font-family:'${FRAME_FONT_FAMILY}';src:url(data:font/woff2;base64,${latin}) format('woff2');font-weight:100 900;unicode-range:${LATIN_RANGE};}`)
  if (arabic) faces.push(`@font-face{font-family:'${FRAME_FONT_FAMILY}';src:url(data:font/woff2;base64,${arabic}) format('woff2');font-weight:700;unicode-range:${ARABIC_RANGE};}`)
  return faces.length ? `<style>${faces.join('')}</style>` : ''
}

export function composeSvg(input: ComposeInput): ComposedSvg {
  const { qrSvg, frame, includeFrame, transparent, size, fontBase64, arabicFontBase64 } = input
  const k = size / QR_UNITS
  const header = (w: number, h: number) =>
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.round(w * k)}" height="${Math.round(h * k)}" viewBox="0 0 ${w} ${h}">`

  if (!includeFrame || frame.style === 'none') {
    return {
      svg: `${header(QR_UNITS, QR_UNITS)}${nestQr(qrSvg, 0, 0)}</svg>`,
      width: Math.round(size),
      height: Math.round(size),
    }
  }

  const text = frame.text.trim()
  const hasText = text.length > 0
  const bw = frame.borderWidth
  const p = frame.padding
  const isBanner = frame.style === 'banner'
  const radius = frame.style === 'border' ? 0 : frame.radius
  const band = hasText ? (isBanner ? 210 : 170) : 0

  const W = QR_UNITS + 2 * p + 2 * bw
  const H = W + band
  const top = frame.textPosition === 'top'
  const qrX = bw + p
  const qrY = bw + p + (top ? band : 0)

  const parts: string[] = [header(W, H), fontStyle(hasText ? fontBase64 : null, hasText ? arabicFontBase64 : null)]
  const half = bw / 2
  const outer = `x="${half}" y="${half}" width="${W - bw}" height="${H - bw}" rx="${Math.max(radius - half, 0)}"`

  parts.push(
    `<defs><clipPath id="frame-clip"><rect x="0" y="0" width="${W}" height="${H}" rx="${radius}"/></clipPath></defs>`,
  )
  // Frame background (skipped when exporting without background).
  if (!transparent) parts.push(`<rect x="0" y="0" width="${W}" height="${H}" rx="${radius}" fill="${frame.background}"/>`)

  // Banner band, clipped to the rounded outer shape.
  if (isBanner && hasText) {
    const bandY = top ? 0 : H - band - bw
    parts.push(
      `<rect clip-path="url(#frame-clip)" x="0" y="${bandY}" width="${W}" height="${band + bw}" fill="${frame.color}"/>`,
    )
  }

  parts.push(nestQr(qrSvg, qrX, qrY))
  parts.push(`<rect ${outer} fill="none" stroke="${frame.color}" stroke-width="${bw}"/>`)

  if (hasText) {
    const available = W - 2 * bw - 80
    const base = isBanner ? 104 : 92
    const fontSize = Math.max(28, Math.min(base, available / estimateTextEm(text)))
    const bandTop = top ? bw : H - bw - band
    const cy = isBanner ? (top ? (band + bw) / 2 : H - (band + bw) / 2) : bandTop + band / 2 - (top ? -p / 3 : p / 3)
    const fill = frame.textColor
    parts.push(
      `<text x="${W / 2}" y="${cy}" text-anchor="middle" dominant-baseline="central" ${hasArabic(text) ? 'direction="rtl" unicode-bidi="plaintext" ' : ''}font-family="'${FRAME_FONT_FAMILY}', 'Segoe UI', Tahoma, Roboto, Helvetica, Arial, sans-serif" font-weight="700" font-size="${fontSize.toFixed(1)}" ${hasArabic(text) ? '' : `letter-spacing="${(fontSize * 0.01).toFixed(2)}" `} fill="${fill}">${escapeXml(text)}</text>`,
    )
  }

  parts.push('</svg>')
  return { svg: parts.join(''), width: Math.round(W * k), height: Math.round(H * k) }
}
