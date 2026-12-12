// Debounced rendering of the composed SVG plus a background scan check.
import { useEffect, useRef, useState } from 'react'
import type { ComposedSvg } from '../lib/frame'
import { KeyedError } from '../i18n/keys'
import { renderDesign } from '../lib/render'
import type { ScanResult } from '../lib/scan'
import type { DesignConfig } from '../lib/types'

export interface RenderState {
  composed: ComposedSvg | null
  /** Payload that produced `composed` (may lag behind while typing). */
  renderedPayload: string
  url: string | null
  rendering: boolean
  /** Engine error as a message key; translated where it's displayed. */
  error: KeyedError | null
  scan: ScanResult | 'checking' | null
}

export function useQrRender(payload: string, design: DesignConfig, includeFrame: boolean, delay = 90): RenderState {
  const [state, setState] = useState<RenderState>({
    composed: null, renderedPayload: '', url: null, rendering: false, error: null, scan: null,
  })
  const seq = useRef(0)
  const urlRef = useRef<string | null>(null)

  useEffect(() => {
    if (!payload) {
      setState((s) => ({ ...s, rendering: false, error: null, scan: null }))
      return
    }
    const id = ++seq.current
    // Only show a spinner if rendering is noticeably slow.
    const spinner = window.setTimeout(() => {
      if (id === seq.current) setState((s) => ({ ...s, rendering: true }))
    }, 250)

    const timer = window.setTimeout(async () => {
      try {
        const composed = await renderDesign(payload, design, { includeFrame })
        window.clearTimeout(spinner)
        if (id !== seq.current) return
        const url = URL.createObjectURL(new Blob([composed.svg], { type: 'image/svg+xml' }))
        const prev = urlRef.current
        urlRef.current = url
        setState({ composed, renderedPayload: payload, url, rendering: false, error: null, scan: 'checking' })
        if (prev) setTimeout(() => URL.revokeObjectURL(prev), 1000)

        const { verifyScan } = await import('../lib/scan')
        // Transparent designs are checked on white, the most common printing surface.
        const result = await verifyScan(composed.svg, composed.width, composed.height, payload, '#FFFFFF')
        if (id === seq.current) setState((s) => ({ ...s, scan: result }))
      } catch (e) {
        if (id !== seq.current) return
        const error = e instanceof KeyedError ? e : new KeyedError('qr.failed')
        setState((s) => ({ ...s, rendering: false, error, scan: null }))
      } finally {
        window.clearTimeout(spinner)
      }
    }, delay)

    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(spinner)
    }
  }, [payload, design, includeFrame, delay])

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
  }, [])

  return state
}
