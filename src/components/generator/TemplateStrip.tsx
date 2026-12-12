import { useEffect, useState } from 'react'
import { useI18n } from '../../i18n'
import type { DictKey } from '../../i18n/en'
import { DEFAULT_DESIGN } from '../../lib/defaults'
import { renderDesign } from '../../lib/render'
import { TEMPLATES, type Template } from '../../lib/templates'
import type { DesignConfig } from '../../lib/types'

const SAMPLE = 'https://zoulcode.com'
let thumbCache: Record<string, string> | null = null

/** Thumbnails are rendered by the real engine, so they match what you'll get. */
function useThumbnails() {
  const [thumbs, setThumbs] = useState<Record<string, string>>(thumbCache ?? {})
  useEffect(() => {
    if (thumbCache) return
    let cancelled = false
    ;(async () => {
      const out: Record<string, string> = {}
      for (const t of TEMPLATES) {
        const design = { ...t.apply(DEFAULT_DESIGN), size: 160, logo: { ...DEFAULT_DESIGN.logo, src: null } }
        try {
          const c = await renderDesign(SAMPLE, design, { includeFrame: true })
          out[t.id] = URL.createObjectURL(new Blob([c.svg], { type: 'image/svg+xml' }))
          if (!cancelled) setThumbs({ ...out })
        } catch {
          /* thumbnail is cosmetic */
        }
      }
      thumbCache = out
    })()
    return () => {
      cancelled = true
    }
  }, [])
  return thumbs
}

interface Props {
  onApply: (t: Template) => void
  current: DesignConfig
}

export function TemplateStrip({ onApply }: Props) {
  const { t: tr } = useI18n()
  const thumbs = useThumbnails()
  return (
    <div>
      <h3 className="mb-2.5 text-[13px] font-semibold text-ink">{tr('studio.templates')}</h3>
      <ul className="scrollbar-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-2" aria-label={tr('studio.templates')}>
        {TEMPLATES.map((t) => (
          <li key={t.id} className="shrink-0">
            <button
              type="button"
              onClick={() => onApply(t)}
              className="group flex w-[84px] flex-col items-center gap-1.5 rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <span className="grid h-[76px] w-[76px] place-items-center overflow-hidden rounded-lg border border-line bg-white p-1.5 transition-colors group-hover:border-ink">
                {thumbs[t.id] ? (
                  <img src={thumbs[t.id]} alt="" className="max-h-full max-w-full" width={64} height={64} />
                ) : (
                  <span className="h-full w-full animate-pulse rounded bg-paper" />
                )}
              </span>
              <span className="text-center text-[11.5px] font-medium leading-tight text-muted group-hover:text-ink">{tr(`tpl.${t.id}` as DictKey)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
