import { useI18n } from '../../i18n'
import type { DictKey } from '../../i18n/en'
import { contrastRatio } from '../../lib/color'
import { DEFAULT_FRAME } from '../../lib/defaults'
import type { FrameConfig, FrameStyle } from '../../lib/types'
import { ColorField } from '../ui/ColorField'
import { Segmented, Slider, TextField, cx } from '../ui/controls'

interface Props {
  frame: FrameConfig
  onChange: (patch: Partial<FrameConfig>) => void
}

interface Preset {
  id: string
  label: DictKey
  style: FrameStyle
  /** Dictionary key of the default frame text ('' = no text). */
  textKey: DictKey | ''
}

const PRESETS: Preset[] = [
  { id: 'none', label: 'frame.p.none', style: 'none', textKey: '' },
  { id: 'border', label: 'frame.p.border', style: 'border', textKey: '' },
  { id: 'rounded', label: 'frame.p.rounded', style: 'rounded', textKey: '' },
  { id: 'scanme', label: 'frame.p.scanme', style: 'banner', textKey: 'frame.text.scanme' },
  { id: 'visit', label: 'frame.p.visit', style: 'banner', textKey: 'frame.text.visit' },
  { id: 'here', label: 'frame.p.here', style: 'rounded', textKey: 'frame.text.here' },
  { id: 'custom', label: 'frame.p.custom', style: 'banner', textKey: '' },
]

function PresetGlyph({ style, text }: { style: FrameStyle; text: boolean }) {
  const r = style === 'border' ? 0 : 6
  const h = text ? 40 : 32
  return (
    <svg viewBox={`0 0 32 ${h}`} width="28" height={(28 * h) / 32} aria-hidden>
      {style !== 'none' && <rect x="1.5" y="1.5" width="29" height={h - 3} rx={r} fill="none" stroke="currentColor" strokeWidth="2" />}
      {style === 'banner' && text && <path d={`M1.5 ${h - 11}h29v${8 - r}a${r} ${r} 0 0 1 -${r} ${r}h-${29 - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}z`} fill="currentColor" />}
      <rect x="9" y="8" width="14" height="14" rx="1.5" fill="currentColor" opacity={style === 'none' ? 1 : 0.35} />
      {style !== 'banner' && text && <rect x="9" y={h - 9} width="14" height="2.6" rx="1.3" fill="currentColor" />}
    </svg>
  )
}

/** Picks a readable text color for the chosen shape (banner text sits on the frame color). */
function autoTextColor(style: FrameStyle, f: FrameConfig): string {
  const surface = style === 'banner' ? f.color : f.background
  if (style !== 'banner' && contrastRatio(f.color, surface) >= 3) return f.color
  return contrastRatio('#FFFFFF', surface) >= contrastRatio('#0D1524', surface) ? '#FFFFFF' : '#0D1524'
}

export function FrameControls({ frame, onChange }: Props) {
  const { t } = useI18n()
  // Preset texts are compared in the current language (texts are re-localized when the language changes).
  const presetText = (p: Preset) => (p.textKey ? t(p.textKey) : '')
  const isPreset = (text: string) => PRESETS.some((q) => q.textKey && presetText(q) === text)
  const isActive = (p: Preset) =>
    p.id === 'custom'
      ? frame.style === 'banner' && !PRESETS.some((q) => q.id !== 'custom' && q.style === 'banner' && presetText(q) === frame.text)
      : frame.style === p.style && (p.style === 'none' || frame.text === presetText(p))

  const choose = (p: Preset) => {
    if (p.style === 'none') return onChange({ style: 'none' })
    const base = frame.style === 'none' ? { ...DEFAULT_FRAME } : frame
    onChange({ ...base, style: p.style, textColor: autoTextColor(p.style, base), text: p.id === 'custom' ? (frame.text && !isPreset(frame.text) ? frame.text : t('frame.text.custom')) : presetText(p) })
  }

  return (
    <>
      <div role="radiogroup" aria-label={t('frame.group')} className="grid grid-cols-4 gap-1.5">
        {PRESETS.map((p) => {
          const active = isActive(p)
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => choose(p)}
              className={cx(
                'flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[11px] font-medium leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600',
                active ? 'border-ink text-ink shadow-[0_0_0_1px_#0D1524]' : 'border-line text-muted hover:border-line-strong hover:text-ink',
              )}
            >
              <span className="grid h-9 place-items-center"><PresetGlyph style={p.style} text={p.textKey !== '' || p.id === 'custom'} /></span>
              {t(p.label)}
            </button>
          )
        })}
      </div>

      {frame.style !== 'none' && (
        <div className="space-y-5">
          <TextField
            label={t('frame.text')}
            optional
            maxLength={40}
            value={frame.text}
            onValue={(text) => onChange({ text })}
            hint={t('frame.text.hint')}
          />
          {frame.text.trim() && (
            <Segmented<FrameConfig['textPosition']>
              label={t('frame.textPos')}
              size="sm"
              value={frame.textPosition}
              onChange={(textPosition) => onChange({ textPosition })}
              options={[
                { value: 'bottom', label: t('frame.below') },
                { value: 'top', label: t('frame.above') },
              ]}
            />
          )}
          <Segmented<FrameStyle>
            label={t('frame.shape')}
            size="sm"
            value={frame.style}
            onChange={(style) => onChange({ style, textColor: autoTextColor(style, frame) })}
            options={[
              { value: 'border', label: t('frame.shape.border') },
              { value: 'rounded', label: t('frame.shape.rounded') },
              { value: 'banner', label: t('frame.shape.banner') },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <ColorField label={t('frame.color')} value={frame.color} onChange={(color) => onChange({ color })} />
            <ColorField label={t('frame.bg')} value={frame.background} onChange={(background) => onChange({ background })} />
          </div>
          {frame.text.trim() && <ColorField label={t('frame.textColor')} value={frame.textColor} onChange={(textColor) => onChange({ textColor })} />}
          {frame.style !== 'border' && <Slider label={t('frame.radius')} min={0} max={120} value={frame.radius} onChange={(radius) => onChange({ radius })} />}
          <Slider label={t('frame.padding')} min={0} max={140} value={frame.padding} onChange={(padding) => onChange({ padding })} />
          <Slider label={t('frame.border')} min={4} max={40} value={frame.borderWidth} onChange={(borderWidth) => onChange({ borderWidth })} />
        </div>
      )}
    </>
  )
}
