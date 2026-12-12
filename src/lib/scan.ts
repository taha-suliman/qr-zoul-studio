// In-browser scan verification. The rendered image is decoded locally and
// compared to the intended payload. Two decoders, both loaded on demand:
//  1. jsQR: small and fast, handles most designs.
//  2. ZXing (WebAssembly, the engine family used by many phone scanner apps):
//     only loaded when jsQR can't confirm, e.g. circular corner styles.
// The WebAssembly file ships with the app. Nothing is fetched from a CDN.
import zxingWasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url'
import { rasterize } from './export'

export type ScanResult = 'verified' | 'mismatch' | 'unreadable'

let jsqrPromise: Promise<typeof import('jsqr').default> | null = null
const loadJsQR = () => (jsqrPromise ??= import('jsqr').then((m) => m.default))

let zxingPromise: Promise<typeof import('zxing-wasm/reader')> | null = null
const loadZXing = () =>
  (zxingPromise ??= import('zxing-wasm/reader').then((m) => {
    m.prepareZXingModule({
      overrides: { locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? zxingWasmUrl : prefix + path) },
      fireImmediately: false,
    })
    return m
  }))

const utf8 = (bytes: ArrayLike<number>, fallback: string) => {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(Array.from(bytes)))
  } catch {
    return fallback
  }
}

async function imageDataFor(svg: string, width: number, height: number, edge: number, surface: string): Promise<ImageData> {
  const scale = edge / Math.max(width, height)
  const w = Math.round(width * scale)
  const h = Math.round(height * scale)
  const canvas = await rasterize(svg, w, h, surface)
  return canvas.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, w, h)
}

export async function verifyScan(svg: string, width: number, height: number, payload: string, surface = '#FFFFFF'): Promise<ScanResult> {
  const image = await imageDataFor(svg, width, height, 720, surface)

  let sawMismatch = false
  try {
    const decode = await loadJsQR()
    const r = decode(image.data, image.width, image.height, { inversionAttempts: 'dontInvert' })
    if (r) {
      if (utf8(r.binaryData, r.data) === payload) return 'verified'
      sawMismatch = true
    }
  } catch {
    /* fall through to ZXing */
  }

  try {
    const { readBarcodes } = await loadZXing()
    const results = await readBarcodes(image, { formats: ['QRCode'], tryHarder: true, tryInvert: false, maxNumberOfSymbols: 1 })
    const r = results.find((x) => x.isValid)
    if (r) return utf8(r.bytes, r.text) === payload ? 'verified' : 'mismatch'
  } catch {
    /* decoder unavailable (e.g. WebAssembly blocked): report what jsQR found */
  }
  return sawMismatch ? 'mismatch' : 'unreadable'
}
