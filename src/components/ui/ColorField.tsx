import { useEffect, useId, useState } from 'react'
import { useI18n } from '../../i18n'
import { normalizeHex } from '../../lib/color'
import { cx } from './controls'

export const DARK_PRESETS = ['#000000', '#0D1524', '#1F2937', '#0B3D91', '#0B6FA8', '#065F46', '#5B21B6', '#9D174D', '#C2410C', '#7A5A12']
export const LIGHT_PRESETS = ['#FFFFFF', '#F5F7FA', '#F0FDF7', '#EAF7FE', '#FFFBEF', '#FFF1F2', '#F5F3FF', '#FEF3C7']

interface ColorFieldProps {
  label: string
  value: string
  onChange: (hex: string) => void
  presets?: string[]
}

/** Native color picker + HEX input + preset swatches. */
export function ColorField({ label, value, onChange, presets }: ColorFieldProps) {
  const { t } = useI18n()
  const id = useId()
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const invalid = normalizeHex(draft) === null

  const commit = (v: string) => {
    const n = normalizeHex(v)
    if (n) onChange(n)
  }

  return (
    <div className="space-y-2">
      <label htmlFor={`${id}-hex`} className="text-[13px] font-semibold text-ink">{label}</label>
      <div className="flex items-center gap-2">
        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-line-strong shadow-inner" style={{ background: value }}>
          <input
            type="color"
            aria-label={t('color.pick', { label })}
            value={value.toLowerCase()}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </span>
        <div className="relative flex-1">
          <input
            id={`${id}-hex`}
            value={draft}
            spellCheck={false}
            maxLength={7}
            dir="ltr"
            onChange={(e) => {
              setDraft(e.target.value)
              commit(e.target.value)
            }}
            onBlur={() => setDraft(value)}
            aria-invalid={invalid}
            className={cx(
              'w-full rounded-lg border bg-white px-3 py-[7px] font-[ui-monospace,SFMono-Regular,Menlo,monospace] text-[13.5px] uppercase tracking-wide text-ink focus:outline-none focus:ring-[3px]',
              invalid ? 'border-danger focus:ring-danger/20' : 'border-line-strong focus:border-sky-600 focus:ring-sky/25',
            )}
          />
        </div>
      </div>
      {presets && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('color.presets', { label })}>
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p)}
              aria-label={t('color.use', { hex: p })}
              aria-pressed={value.toUpperCase() === p}
              className={cx(
                'h-6 w-6 rounded-md border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1',
                value.toUpperCase() === p ? 'border-ink ring-2 ring-ink ring-offset-1' : 'border-black/10',
              )}
              style={{ background: p }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
