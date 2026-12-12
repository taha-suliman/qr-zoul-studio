import { Frame, Image as ImageIcon, Palette, Shapes, SlidersHorizontal } from 'lucide-react'
import { useCallback } from 'react'
import { useI18n } from '../../i18n'
import type { DictKey } from '../../i18n/en'
import type { ColorConfig, DesignConfig, DotStyle, ErrorLevel, FrameConfig, LogoConfig } from '../../lib/types'
import type { Studio } from '../../state/studio'
import { InfoTip, Segmented, Slider, Toggle } from '../ui/controls'
import { ColorControls } from './ColorSection'
import { FrameControls } from './FrameSection'
import { LogoControls } from './LogoSection'
import { Section } from './Section'
import { CornerDotPicker, CornerSquarePicker, DotPicker } from './ShapePicker'

const DOT_KEY: Record<DotStyle, DictKey> = {
  square: 'dot.square', rounded: 'dot.rounded', dots: 'dot.dots', classy: 'dot.classy',
  'classy-rounded': 'dot.classyRounded', 'extra-rounded': 'dot.extraRounded',
}

export function CustomizePanel({ studio }: { studio: Studio }) {
  const { t } = useI18n()
  const { state, updateDesign, setRemember } = studio
  const d = state.design

  const set = useCallback(<K extends keyof DesignConfig>(key: K, value: DesignConfig[K]) => updateDesign((x) => ({ ...x, [key]: value })), [updateDesign])
  const setColors = useCallback((patch: Partial<ColorConfig>) => updateDesign((x) => ({ ...x, colors: { ...x.colors, ...patch } })), [updateDesign])
  const setFrame = useCallback((patch: Partial<FrameConfig>) => updateDesign((x) => ({ ...x, frame: { ...x.frame, ...patch } })), [updateDesign])
  const setLogo = useCallback(
    (patch: Partial<LogoConfig>, opts?: { raiseErrorLevel?: boolean }) =>
      updateDesign((x) => ({
        ...x,
        logo: { ...x.logo, ...patch },
        // Safe default: a logo covers modules, so use the highest error correction.
        errorLevel: opts?.raiseErrorLevel && (x.errorLevel === 'L' || x.errorLevel === 'M') ? 'H' : x.errorLevel,
      })),
    [updateDesign],
  )

  const frameStyleLabel = d.frame.style === 'none' ? '' : t(`frame.shape.${d.frame.style}` as DictKey)
  const frameSummary = d.frame.style === 'none' ? t('d.frame.none') : d.frame.text ? t('d.frame.summaryText', { style: frameStyleLabel, text: d.frame.text }) : frameStyleLabel

  return (
    <div>
      <Section title={t('d.pattern')} icon={<Shapes size={18} />} summary={t('d.pattern.summary', { style: t(DOT_KEY[d.dots]) })} defaultOpen>
        <DotPicker value={d.dots} onChange={(v) => set('dots', v)} />
        <div className="space-y-2">
          <CornerSquarePicker value={d.cornerSquare} onChange={(v) => set('cornerSquare', v)} />
          {d.cornerSquare === 'dot' && (
            <p className="text-[12.5px] leading-snug text-muted">{t('cs.circleWarn')}</p>
          )}
        </div>
        <CornerDotPicker value={d.cornerDot} onChange={(v) => set('cornerDot', v)} />
      </Section>

      <Section title={t('d.colors')} icon={<Palette size={18} />} summary={d.colors.mode === 'gradient' ? t('d.gradient') : d.colors.foreground}>
        <ColorControls colors={d.colors} onChange={setColors} />
      </Section>

      <Section title={t('d.logo')} icon={<ImageIcon size={18} />} summary={d.logo.src ? (d.logo.enabled ? d.logo.name : t('d.logo.hidden')) : t('d.logo.none')}>
        <LogoControls logo={d.logo} errorLevel={d.errorLevel} onChange={setLogo} />
      </Section>

      <Section title={t('d.frame')} icon={<Frame size={18} />} summary={frameSummary}>
        <FrameControls frame={d.frame} onChange={setFrame} />
      </Section>

      <Section title={t('d.advanced')} icon={<SlidersHorizontal size={18} />} summary={t('d.advanced.summary', { level: d.errorLevel, zone: d.quietZone })}>
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-semibold text-ink" id="ec-label">{t('ec.label')}</span>
            <InfoTip label={t('ec.info')}>{t('ec.infoBody')}</InfoTip>
          </div>
          <Segmented<ErrorLevel>
            label={t('ec.label')}
            hideLabel
            value={d.errorLevel}
            onChange={(v) => set('errorLevel', v)}
            options={(['L', 'M', 'Q', 'H'] as ErrorLevel[]).map((v) => ({ value: v, label: v, title: t(`ec.${v}`) }))}
          />
          <p className="text-[12.5px] text-muted">{t(`ec.${d.errorLevel}`)}</p>
        </div>
        <Slider
          label={t('qz.label')}
          min={0}
          max={8}
          value={d.quietZone}
          onChange={(v) => set('quietZone', v)}
          format={(v) => String(v)}
          hint={d.quietZone < 2 && d.frame.style === 'none' ? t('qz.hintSmall') : t('qz.hint')}
        />
        <Slider label={t('size.label')} min={256} max={2048} step={64} value={d.size} onChange={(v) => set('size', v)} format={(v) => `${v} px`} hint={t('size.hint')} />
        <Toggle
          label={t('remember.label')}
          description={t('remember.desc')}
          checked={state.rememberDesign}
          onChange={setRemember}
        />
      </Section>
    </div>
  )
}
