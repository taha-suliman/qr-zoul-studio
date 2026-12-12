import { AlertCircle, CheckCircle2, Loader2, RotateCcw, ScanLine } from 'lucide-react'
import { useI18n } from '../../i18n'
import type { RenderState } from '../../hooks/useQrRender'
import { cx } from '../ui/controls'

interface Props {
  render: RenderState
  hasPayload: boolean
  waitingMessage: string
  onReset: () => void
  compact?: boolean
  lowContrast: boolean
}

function ScanBadge({ render, stale, lowContrast }: { render: RenderState; stale: boolean; lowContrast: boolean }) {
  const { t } = useI18n()
  if (render.error || !render.composed) return null
  // A perfect digital render can decode at contrast levels real cameras can't handle.
  const s = stale ? 'checking' : render.scan === 'verified' && lowContrast ? 'lowContrast' : render.scan
  const map = {
    checking: { icon: <ScanLine size={14} aria-hidden />, text: t('scan.checking'), cls: 'bg-white text-muted border-line' },
    verified: { icon: <CheckCircle2 size={14} aria-hidden />, text: t('scan.verified'), cls: 'bg-ok-50 text-ok border-ok/20' },
    mismatch: { icon: <AlertCircle size={14} aria-hidden />, text: t('scan.mismatch'), cls: 'bg-sun-100 text-sun-700 border-sun/40' },
    lowContrast: { icon: <AlertCircle size={14} aria-hidden />, text: t('scan.lowContrast'), cls: 'bg-danger-50 text-danger border-danger/20' },
    unreadable: { icon: <AlertCircle size={14} aria-hidden />, text: t('scan.unreadable'), cls: 'bg-danger-50 text-danger border-danger/20' },
  } as const
  const v = map[s ?? 'checking']
  return (
    <span role="status" className={cx('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold', v.cls)}>
      {v.icon}
      {v.text}
    </span>
  )
}

export function PreviewPanel({ render, hasPayload, waitingMessage, onReset, compact, lowContrast }: Props) {
  const { t, errorText } = useI18n()
  const errorMsg = render.error ? errorText(render.error, 'qr.failed') : null
  const stale = render.rendering
  return (
    <div className="flex h-full flex-col">
      <div className={cx('checker relative grid flex-1 place-items-center overflow-hidden rounded-2xl border border-line', compact ? 'h-[176px] p-3' : 'min-h-[300px] p-6 sm:p-8')}>
        {render.url && hasPayload && !render.error ? (
          <img
            src={render.url}
            alt={t('preview.alt')}
            className={cx('w-auto max-w-full object-contain drop-shadow-[0_10px_24px_rgba(13,21,36,0.14)] transition-opacity', stale && 'opacity-60', compact ? 'h-[150px]' : 'h-[clamp(240px,calc(100vh-470px),460px)]')}
          />
        ) : (
          <div className="max-w-[260px] text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl border border-dashed border-line-strong bg-white text-muted">
              {render.error ? <AlertCircle size={22} className="text-danger" aria-hidden /> : <ScanLine size={22} aria-hidden />}
            </div>
            <p className={cx('text-[14px] font-semibold', render.error ? 'text-danger' : 'text-ink')}>
              {render.error ? t('preview.errorTitle') : t('preview.emptyTitle')}
            </p>
            <p className="mt-1 text-[13px] text-muted">{errorMsg ?? waitingMessage}</p>
          </div>
        )}
        {render.rendering && (
          <Loader2 size={18} className="absolute end-3 top-3 animate-spin text-muted" aria-label={t('preview.updating')} />
        )}
      </div>
      <div className={cx('flex flex-wrap items-center justify-between gap-2', compact ? 'mt-2' : 'mt-3')}>
        {hasPayload ? <ScanBadge render={render} stale={stale} lowContrast={lowContrast} /> : <span />}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] font-semibold text-muted hover:bg-paper hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
        >
          <RotateCcw size={13} aria-hidden /> {t('preview.reset')}
        </button>
      </div>
    </div>
  )
}
