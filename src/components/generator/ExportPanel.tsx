import { Check, Download, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../../i18n'
import { buildFilename, createExportBlob, downloadBlob, exportDimensions, FORMAT_INFO } from '../../lib/export'
import type { ComposedSvg } from '../../lib/frame'
import { filenameHint } from '../../lib/qrTypes'
import { renderDesign } from '../../lib/render'
import type { ExportFormat } from '../../lib/types'
import type { Studio } from '../../state/studio'
import { Segmented, Toggle, cx } from '../ui/controls'

interface Props {
  studio: Studio
  composed: ComposedSvg | null
  payload: string
  /** True when the preview reflects the current payload. */
  ready: boolean
}

const SCALES = [1, 2, 3, 4]

export function ExportPanel({ studio, composed, payload, ready }: Props) {
  const { t, errorText } = useI18n()
  const { state, setExport, updateDesign } = studio
  const { format, scale, includeFrame } = state.exportOptions
  const d = state.design
  const [status, setStatus] = useState<{ kind: 'busy' | 'done' | 'error'; text: string } | null>(null)
  const hasFrame = d.frame.style !== 'none'
  const transparencyOk = FORMAT_INFO[format].transparency
  const dims = composed ? exportDimensions(composed, format, scale) : null

  const download = async () => {
    if (!payload) return
    setStatus({ kind: 'busy', text: t('x.preparing') })
    try {
      // Re-render from current settings so the file matches the preview exactly.
      const c = composed && ready ? composed : await renderDesign(payload, d, { includeFrame })
      const blob = await createExportBlob({
        composed: c,
        format,
        scale,
        fallbackBackground: d.frame.style !== 'none' && includeFrame ? d.frame.background : d.colors.background,
      })
      const { width } = exportDimensions(c, format, scale)
      const name = buildFilename(state.type, filenameHint(state.type, state.content[state.type] as unknown as Record<string, unknown>), format, width)
      downloadBlob(blob, name)
      setStatus({ kind: 'done', text: t('x.done', { name }) })
    } catch (e) {
      setStatus({ kind: 'error', text: errorText(e, 'export.failed') })
    }
  }

  return (
    <div className="space-y-4">
      <Segmented<ExportFormat>
        label={t('x.format')}
        value={format}
        onChange={(f) => {
          setExport({ format: f })
          setStatus(null)
        }}
        options={(Object.keys(FORMAT_INFO) as ExportFormat[]).map((f) => ({ value: f, label: FORMAT_INFO[f].label, title: t(`x.${f}`) }))}
      />
      <p className="-mt-2 text-[12.5px] text-muted">{t(`x.${format}`)}</p>

      {format !== 'svg' && (
        <Segmented<string>
          label={t('x.resolution')}
          size="sm"
          value={String(scale)}
          onChange={(v) => setExport({ scale: Number(v) })}
          options={SCALES.map((s) => ({ value: String(s), label: `${s}×`, title: `${d.size * s} px` }))}
        />
      )}

      <div className="space-y-3">
        <Toggle label={t('x.frame')} checked={hasFrame && includeFrame} disabled={!hasFrame} onChange={(v) => setExport({ includeFrame: v })} description={hasFrame ? undefined : t('x.frame.hint')} />
        <Toggle
          label={t('x.transparent')}
          checked={d.colors.transparent && transparencyOk}
          disabled={!transparencyOk}
          onChange={(v) => updateDesign((x) => ({ ...x, colors: { ...x.colors, transparent: v } }))}
          description={transparencyOk ? undefined : t('x.transparent.jpeg')}
        />
      </div>

      <button
        type="button"
        onClick={download}
        disabled={!payload || status?.kind === 'busy'}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-[15px] font-semibold text-white shadow-lift transition-colors hover:bg-ink-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {status?.kind === 'busy' ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Download size={18} aria-hidden />}
        {t('x.download', { format: FORMAT_INFO[format].label })}
        {dims && <span className="font-normal text-white/60">{dims.width}×{dims.height}</span>}
      </button>

      <p aria-live="polite" className={cx('min-h-[1.25rem] text-[12.5px]', status?.kind === 'error' ? 'text-danger' : 'text-muted')}>
        {status?.kind === 'done' && <Check size={14} className="me-1 inline text-ok" aria-hidden />}
        {status && status.kind !== 'busy' ? status.text : !payload ? t('x.fillIn') : ''}
      </p>
    </div>
  )
}
