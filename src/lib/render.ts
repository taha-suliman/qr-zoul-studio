// One rendering pipeline for preview and export: QR → (logo plate) → frame → SVG.
import frameFontUrl from '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url'
import arabicFontUrl from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2?url'
import { composeSvg, hasArabic, type ComposedSvg } from './frame'
import { withWhitePlate } from './logo'
import { renderQrSvg } from './qr'
import type { DesignConfig } from './types'

const fontPromises = new Map<string, Promise<string | null>>()

/** Loads a frame font (bundled with the app, same origin) as base64, once. */
function loadFont(url: string): Promise<string | null> {
  let fontPromise = fontPromises.get(url)
  if (!fontPromise) {
    fontPromise = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('font'))))
      .then((buf) => {
        const bytes = new Uint8Array(buf)
        let bin = ''
        for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
        return btoa(bin)
      })
      .catch(() => {
        fontPromises.delete(url)
        return null // falls back to system sans-serif
      })
    fontPromises.set(url, fontPromise)
  }
  return fontPromise
}

export interface RenderOptions {
  includeFrame: boolean
}

export async function renderDesign(payload: string, design: DesignConfig, opts: RenderOptions): Promise<ComposedSvg> {
  const transparent = design.colors.transparent
  let effective = design
  if (design.logo.enabled && design.logo.src && design.logo.background === 'white') {
    const plated = await withWhitePlate(design.logo.src)
    effective = { ...design, logo: { ...design.logo, src: plated } }
  }
  const needsFont = opts.includeFrame && design.frame.style !== 'none' && design.frame.text.trim().length > 0
  const [qr, font, arabicFont] = await Promise.all([
    renderQrSvg(payload, effective, transparent),
    needsFont ? loadFont(frameFontUrl) : Promise.resolve(null),
    needsFont && hasArabic(design.frame.text) ? loadFont(arabicFontUrl) : Promise.resolve(null),
  ])
  return composeSvg({
    qrSvg: qr.svg,
    frame: design.frame,
    includeFrame: opts.includeFrame,
    transparent,
    size: design.size,
    fontBase64: font,
    arabicFontBase64: arabicFont,
  })
}
