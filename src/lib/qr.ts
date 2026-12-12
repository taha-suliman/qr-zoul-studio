// QR rendering: qr-code-styling generates the code as SVG, then frame.ts composes
// the final image. The same SVG drives the live preview and every export.
import QRCodeStyling, { type Options } from 'qr-code-styling'
import qrcode from 'qrcode-generator'
import { KeyedError } from '../i18n/keys'
import { mergeShapes } from './svgMerge'
import type { DesignConfig, ErrorLevel } from './types'

/** Internal coordinate size of the QR square (independent of output pixels). */
export const QR_UNITS = 1000

/**
 * qr-code-styling feeds strings to qrcode-generator, which keeps only the low
 * byte of each character. Pre-encoding as UTF-8 "binary string" makes Unicode
 * (Arabic, CJK, emoji…) encode correctly; scanners decode it as UTF-8.
 */
export function toUtf8BinaryString(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let out = ''
  for (const b of bytes) out += String.fromCharCode(b)
  return out
}

type QrMode = 'Numeric' | 'Alphanumeric' | 'Byte'

function detectMode(data: string): QrMode {
  if (/^[0-9]*$/.test(data)) return 'Numeric'
  if (/^[0-9A-Z $%*+\-./:]*$/.test(data)) return 'Alphanumeric'
  return 'Byte'
}

export class QrCapacityError extends KeyedError {
  constructor() {
    super('qr.capacity')
    this.name = 'QrCapacityError'
  }
}

/** Returns the module count (e.g. 25 for version 2). Throws QrCapacityError when the data doesn't fit. */
export function getModuleCount(binaryData: string, level: ErrorLevel): number {
  try {
    const qr = qrcode(0, level)
    qr.addData(binaryData, detectMode(binaryData))
    qr.make()
    return qr.getModuleCount()
  } catch {
    throw new QrCapacityError()
  }
}

/**
 * qr-code-styling paints colors through clip paths made of one shape per module.
 * Browsers anti-alias each clip shape separately, which leaves faint hairline
 * seams between touching modules. Each clip path is merged into one filled
 * path, which renders seamlessly and is friendlier to Illustrator and Inkscape.
 */
export function flattenClipPaths(svg: string): string {
  const clips = new Map<string, string>()
  let out = svg.replace(/<clipPath id="([^"]+)">([\s\S]*?)<\/clipPath>/g, (_m, id: string, body: string) => {
    clips.set(id, body)
    return ''
  })
  out = out.replace(/<rect\b([^>]*?)clip-path="url\(['"]?#([^'")]+)['"]?\)"([^>]*?)\/?>(?:<\/rect>)?/g, (m, a: string, id: string, b: string) => {
    const body = clips.get(id)
    if (body === undefined) return m
    const fill = /fill="([^"]+)"/.exec(a + b)?.[1] ?? '#000'
    const merged = mergeShapes(body)
    if (merged) return `<path fill="${fill}"${merged.evenOdd ? ' fill-rule="evenodd"' : ''} d="${merged.d}"/>`
    // Fallback: separate shapes with a hairline stroke to hide seams.
    return `<g fill="${fill}" stroke="${fill}" stroke-width="1.5" stroke-linejoin="round">${body.replace(/clip-rule=/g, 'fill-rule=')}</g>`
  })
  return out.replace(/<defs>\s*<\/defs>/g, '')
}

const deg2rad =(d: number) => (d * Math.PI) / 180

export interface RenderedQr {
  /** Standalone <svg> element markup, QR_UNITS × QR_UNITS. */
  svg: string
  moduleCount: number
}

/** Renders the bare QR code (no frame) as an SVG string. */
export async function renderQrSvg(payload: string, design: DesignConfig, transparent: boolean): Promise<RenderedQr> {
  const data = toUtf8BinaryString(payload)
  const moduleCount = getModuleCount(data, design.errorLevel)
  const qz = design.quietZone
  const margin = Math.round((qz * QR_UNITS) / (moduleCount + 2 * qz))

  const { colors, logo } = design
  const gradient =
    colors.mode === 'gradient'
      ? {
          type: colors.gradient.kind,
          rotation: deg2rad(colors.gradient.rotation),
          colorStops: [
            { offset: 0, color: colors.gradient.from },
            { offset: 1, color: colors.gradient.to },
          ],
        }
      : undefined

  const fg = colors.foreground
  const cornerSquareColor = colors.customCorners ? colors.cornerSquare : fg
  const cornerDotColor = colors.customCorners ? colors.cornerDot : fg
  const useLogo = logo.enabled && !!logo.src

  const options: Options = {
    type: 'svg',
    width: QR_UNITS,
    height: QR_UNITS,
    margin,
    data,
    image: useLogo ? (logo.src as string) : undefined,
    qrOptions: { typeNumber: 0, errorCorrectionLevel: design.errorLevel, mode: detectMode(data) },
    imageOptions: {
      saveAsBlob: false, // the logo is already a local data URL
      hideBackgroundDots: logo.hideDots,
      imageSize: logo.size,
      margin: logo.margin,
    },
    dotsOptions: { type: design.dots, color: fg, gradient },
    cornersSquareOptions: {
      type: design.cornerSquare,
      color: cornerSquareColor,
      gradient: colors.customCorners ? undefined : gradient,
    },
    cornersDotOptions: {
      type: design.cornerDot,
      color: cornerDotColor,
      gradient: colors.customCorners ? undefined : gradient,
    },
    backgroundOptions: { color: transparent ? '' : colors.background },
  }

  const instance = new QRCodeStyling(options)
  const blob = await instance.getRawData('svg')
  if (!blob) throw new Error('The QR code could not be rendered.')
  const text = blob instanceof Blob ? await blob.text() : String(blob)
  const svg = flattenClipPaths(text.replace(/^<\?xml[^>]*>\s*/, ''))
  return { svg, moduleCount }
}
