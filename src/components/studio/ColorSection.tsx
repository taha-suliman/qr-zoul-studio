import { AlertTriangle, RotateCcw } from 'lucide-react'
import { useI18n } from '../../i18n'
import { assessContrast } from '../../lib/color'
import { DEFAULT_DESIGN } from '../../lib/defaults'
import type { ColorConfig, GradientConfig } from '../../lib/types'
import { ColorField, DARK_PRESETS, LIGHT_PRESETS } from '../ui/ColorField'
import { Segmented, Slider, Toggle, cx } from '../ui/controls'

interface Props {
  colors: ColorConfig
  onChange: (patch: Partial<ColorConfig>) => void
}

export function ColorControls({ colors, onChange }: Props) {
  const { t, msg } = useI18n()
  const setGradient = (patch: Partial<GradientConfig>) => onChange({ gradient: { ...colors.gradient, ...patch } })
  const report = assessContrast(colors)
  const g = colors.gradient
  const previewBg =
    g.kind === 'linear' ? `linear-gradient(${g.rotation + 90}deg, ${g.from}, ${g.to})` : `radial-gradient(circle, ${g.from}, ${g.to})`

  return (
    <>
      <Segmented<ColorConfig['mode']>
        label={t('c.codeColor')}
        value={colors.mode}
        onChange={(mode) => onChange({ mode })}
        options={[
          { value: 'solid', label: t('c.solid') },
          { value: 'gradient', label: t('d.gradient') },
        ]}
      />

      {colors.mode === 'solid' ? (
        <ColorField label={t('c.fg')} value={colors.foreground} onChange={(foreground) => onChange({ foreground })} presets={DARK_PRESETS} />
      ) : (
        <div className="space-y-4">
          <div className="h-3 rounded-full border border-black/5" style={{ background: previewBg }} aria-hidden />
          <div className="grid grid-cols-2 gap-3">
            <ColorField label={t('c.start')} value={g.from} onChange={(from) => setGradient({ from })} />
            <ColorField label={t('c.end')} value={g.to} onChange={(to) => setGradient({ to })} />
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('c.presets')}>
            {GRADIENT_PRESETS.map(([from, to]) => (
              <button
                key={from + to}
                type="button"
                aria-label={t('c.presetAria', { from, to })}
                onClick={() => setGradient({ from, to })}
                className="h-6 w-10 rounded-md border border-black/10 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1"
                style={{ background: `linear-gradient(90deg, ${from}, ${to})` }}
              />
            ))}
          </div>
          <Segmented<GradientConfig['kind']>
            label={t('c.gradType')}
            size="sm"
            value={g.kind}
            onChange={(kind) => setGradient({ kind })}
            options={[
              { value: 'linear', label: t('c.linear') },
              { value: 'radial', label: t('c.radial') },
            ]}
          />
          {g.kind === 'linear' && (
            <Slider label={t('c.direction')} min={0} max={360} step={5} value={g.rotation} onChange={(rotation) => setGradient({ rotation })} format={(v) => `${v}°`} />
          )}
        </div>
      )}

      <div className="space-y-3">
        <Toggle
          label={t('c.transparent')}
          description={t('c.transparent.desc')}
          checked={colors.transparent}
          onChange={(transparent) => onChange({ transparent })}
        />
        {!colors.transparent && (
          <ColorField label={t('c.bg')} value={colors.background} onChange={(background) => onChange({ background })} presets={LIGHT_PRESETS} />
        )}
      </div>

      <div className="space-y-3 border-t border-line pt-4">
        <Toggle
          label={t('c.corners')}
          description={t('c.corners.desc')}
          checked={colors.customCorners}
          onChange={(customCorners) => onChange({ customCorners })}
        />
        {colors.customCorners && (
          <div className="grid grid-cols-2 gap-3">
            <ColorField label={t('c.cornerSquare')} value={colors.cornerSquare} onChange={(cornerSquare) => onChange({ cornerSquare })} />
            <ColorField label={t('c.cornerDot')} value={colors.cornerDot} onChange={(cornerDot) => onChange({ cornerDot })} />
          </div>
        )}
      </div>

      {report.message && (
        <p role="status" className={cx('flex gap-2 rounded-lg px-3 py-2.5 text-[12.5px] leading-snug', report.level === 'bad' ? 'bg-danger-50 text-danger' : 'bg-sun-100 text-sun-700')}>
          <AlertTriangle size={15} className="mt-px shrink-0" aria-hidden />
          <span>{t('c.contrast', { message: msg(report.message), ratio: report.ratio.toFixed(1) })}</span>
        </p>
      )}

      <button
        type="button"
        onClick={() => onChange({ ...DEFAULT_DESIGN.colors })}
        className="inline-flex items-center gap-1.5 rounded text-[13px] font-semibold text-sky-700 hover:text-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        <RotateCcw size={14} aria-hidden /> {t('c.reset')}
      </button>
    </>
  )
}

const GRADIENT_PRESETS: [string, string][] = [
  ['#0B6FA8', '#0D1524'],
  ['#0369A1', '#0B3D91'],
  ['#C2410C', '#9D174D'],
  ['#5B21B6', '#2E1065'],
  ['#047857', '#0B3D91'],
  ['#1D4ED8', '#BE185D'],
  ['#7A5A12', '#3D2C05'],
]
