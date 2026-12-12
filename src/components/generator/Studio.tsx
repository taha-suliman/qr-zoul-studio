import { Download, PenLine, Palette } from 'lucide-react'
import { useState } from 'react'
import { localizeFrameText, useI18n } from '../../i18n'
import type { DictKey } from '../../i18n/en'
import type { MsgKey } from '../../i18n/keys'
import type { RenderState } from '../../hooks/useQrRender'
import { assessContrast } from '../../lib/color'
import { DEFAULT_DESIGN } from '../../lib/defaults'
import type { Studio as StudioApi } from '../../state/studio'
import { ContentForm, TypePicker } from '../content/ContentPanel'
import { CustomizePanel } from '../studio/CustomizePanel'
import { cx } from '../ui/controls'
import { ExportPanel } from './ExportPanel'
import { PreviewPanel } from './PreviewPanel'
import { TemplateStrip } from './TemplateStrip'

type Tab = 'content' | 'design' | 'export'

interface Props {
  studio: StudioApi
  render: RenderState
}

function PanelHeading({ children, sub }: { children: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">{children}</h2>
      {sub && <p className="mt-0.5 text-[13px] text-muted">{sub}</p>}
    </div>
  )
}

export function Studio({ studio, render }: Props) {
  const { t, msg, lang } = useI18n()
  const [tab, setTab] = useState<Tab>('content')
  const { state, payload, setType, updateDesign } = studio
  const firstError = Object.values(payload.errors)[0]
  const ready = render.renderedPayload === payload.payload && !render.rendering

  const reset = () => updateDesign((d) => ({ ...DEFAULT_DESIGN, frame: { ...DEFAULT_DESIGN.frame, text: localizeFrameText(DEFAULT_DESIGN.frame.text, lang) }, logo: { ...DEFAULT_DESIGN.logo, src: d.logo.src, name: d.logo.name } }))

  const preview = (compact: boolean) => (
    <PreviewPanel
      render={render}
      hasPayload={!!payload.payload}
      waitingMessage={firstError ? msg(firstError as MsgKey) : t('preview.waiting')}
      onReset={reset}
      compact={compact}
      lowContrast={assessContrast(state.design.colors).level === 'bad'}
    />
  )

  const tabs: { id: Tab; label: string; icon: typeof PenLine }[] = [
    { id: 'content', label: t('studio.tab.content'), icon: PenLine },
    { id: 'design', label: t('studio.tab.design'), icon: Palette },
    { id: 'export', label: t('studio.tab.download'), icon: Download },
  ]

  return (
    <div className="rounded-[20px] border border-line bg-white shadow-panel lg:grid lg:overflow-hidden lg:h-[clamp(720px,calc(100vh-112px),960px)] lg:grid-cols-[minmax(300px,340px)_minmax(0,1fr)_minmax(320px,372px)]">
      {/* Mobile: sticky compact preview + tabs */}
      <div className="sticky top-16 z-20 rounded-t-[20px] border-b border-line bg-white/95 px-4 pb-3 pt-4 backdrop-blur lg:hidden">
        {preview(true)}
        <div role="tablist" aria-label={t('studio.tabs')} className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-[#EDF1F6] p-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={cx(
                'flex items-center justify-center gap-1.5 rounded-lg py-2 text-[13.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600',
                tab === id ? 'bg-white text-ink shadow-[0_1px_2px_rgba(13,21,36,0.12)]' : 'text-muted',
              )}
            >
              <Icon size={15} aria-hidden /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Left: content */}
      <div id="panel-content" role="tabpanel" aria-labelledby="tab-content" className={cx('scrollbar-thin overflow-y-auto border-line p-5 lg:block lg:border-e', tab !== 'content' && 'hidden')}>
        <PanelHeading sub={t('studio.content.sub')}>{t('studio.tab.content')}</PanelHeading>
        <TypePicker value={state.type} onChange={setType} />
        <div className="mt-5 border-t border-line pt-5">
          <h3 className="mb-4 text-[14px] font-semibold text-ink">{t(`type.${state.type}.label` as DictKey)}: <span className="font-normal text-muted">{t(`type.${state.type}.desc` as DictKey)}</span></h3>
          <ContentForm studio={studio} payload={payload} />
        </div>
      </div>

      {/* Center: preview, templates, export */}
      <div className={cx('scrollbar-thin flex-col overflow-y-auto bg-[#FAFBFC] lg:flex', tab !== 'export' && 'hidden')}>
        <div className="hidden flex-1 flex-col p-6 lg:flex">{preview(false)}</div>
        <div id="panel-export" role="tabpanel" aria-labelledby="tab-export" className="grid gap-6 border-t border-line bg-white p-5 xl:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0">
            <TemplateStrip current={state.design} onApply={(tpl) => updateDesign((d) => { const n = tpl.apply(d); return { ...n, frame: { ...n.frame, text: localizeFrameText(n.frame.text, lang) } } })} />
          </div>
          <div>
            <h3 className="mb-2.5 text-[13px] font-semibold text-ink">{t('x.title')}</h3>
            <ExportPanel studio={studio} composed={render.composed} payload={payload.payload} ready={ready} />
          </div>
        </div>
      </div>

      {/* Right: customization */}
      <div id="panel-design" role="tabpanel" aria-labelledby="tab-design" className={cx('scrollbar-thin overflow-y-auto border-line lg:block lg:border-s', tab !== 'design' && 'hidden')}>
        <div className="px-5 pt-5">
          <PanelHeading sub={t('studio.design.sub')}>{t('studio.tab.design')}</PanelHeading>
        </div>
        <div className="border-t border-line">
          <CustomizePanel studio={studio} />
        </div>
      </div>
    </div>
  )
}
