import { ImagePlus, Loader2, ShieldCheck, Trash2 } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { useI18n } from '../../i18n'
import { LOGO_ACCEPT, processLogoFile } from '../../lib/logo'
import type { ErrorLevel, LogoConfig } from '../../lib/types'
import { Segmented, Slider, Toggle, cx } from '../ui/controls'

interface Props {
  logo: LogoConfig
  errorLevel: ErrorLevel
  onChange: (patch: Partial<LogoConfig>, opts?: { raiseErrorLevel?: boolean }) => void
}

export function LogoControls({ logo, errorLevel, onChange }: Props) {
  const { t, errorText } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    setBusy(true)
    try {
      const { src, name } = await processLogoFile(file)
      onChange({ src, name, enabled: true }, { raiseErrorLevel: true })
    } catch (e) {
      setError(errorText(e, 'logo.failed'))
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    void handleFile(e.dataTransfer.files[0])
  }

  return (
    <>
      <input ref={inputRef} type="file" accept={LOGO_ACCEPT} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void handleFile(e.target.files?.[0])} />

      {logo.src ? (
        <div className="flex items-center gap-3 rounded-xl border border-line bg-paper p-3">
          <div className="checker grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white">
            <img src={logo.src} alt={t('logo.alt')} className="max-h-12 max-w-12 object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-semibold text-ink" title={logo.name}>{logo.name || t('logo.default')}</p>
            <div className="mt-1 flex gap-3">
              <button type="button" onClick={() => inputRef.current?.click()} className="text-[12.5px] font-semibold text-sky-700 hover:text-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded">{t('logo.replace')}</button>
              <button type="button" onClick={() => onChange({ src: null, name: '' })} className="inline-flex items-center gap-1 rounded text-[12.5px] font-semibold text-danger hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600">
                <Trash2 size={13} aria-hidden /> {t('logo.remove')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          disabled={busy}
          className={cx(
            'flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600',
            dragging ? 'border-sky-600 bg-sky-50' : 'border-line-strong bg-paper hover:border-[#B5C0CF]',
          )}
        >
          {busy ? <Loader2 className="animate-spin text-muted" size={22} aria-hidden /> : <ImagePlus className="text-muted" size={22} aria-hidden />}
          <span className="text-[13.5px] font-semibold text-ink">{busy ? t('logo.processing') : t('logo.upload')}</span>
          <span className="text-[12.5px] text-muted">{t('logo.uploadHint')}</span>
        </button>
      )}

      {error && <p role="alert" className="text-[13px] text-danger">{error}</p>}

      <p className="flex items-start gap-2 text-[12.5px] leading-snug text-muted">
        <ShieldCheck size={15} className="mt-px shrink-0 text-ok" aria-hidden />
        {t('logo.local')}
      </p>

      {logo.src && (
        <div className="space-y-5">
          <Toggle label={t('logo.show')} checked={logo.enabled} onChange={(enabled) => onChange({ enabled }, { raiseErrorLevel: enabled })} />
          <Slider label={t('logo.sizeLabel')} min={0.15} max={0.4} step={0.01} value={logo.size} onChange={(size) => onChange({ size })} format={(v) => `${Math.round(v * 100)}%`} hint={t('logo.sizeHint')} />
          <Slider label={t('logo.space')} min={0} max={30} step={1} value={logo.margin} onChange={(margin) => onChange({ margin })} format={(v) => `${v}`} />
          <Segmented<LogoConfig['background']>
            label={t('logo.bg')}
            value={logo.background}
            onChange={(background) => onChange({ background })}
            options={[
              { value: 'transparent', label: t('logo.bg.transparent') },
              { value: 'white', label: t('logo.bg.white') },
            ]}
          />
          <Toggle label={t('logo.clear')} description={t('logo.clear.desc')} checked={logo.hideDots} onChange={(hideDots) => onChange({ hideDots })} />
          {logo.enabled && (errorLevel === 'L' || errorLevel === 'M') && (
            <p role="status" className="rounded-lg bg-sun-100 px-3 py-2.5 text-[12.5px] leading-snug text-sun-700">
              {t('logo.ecWarn', { level: errorLevel })}
            </p>
          )}
        </div>
      )}
    </>
  )
}
