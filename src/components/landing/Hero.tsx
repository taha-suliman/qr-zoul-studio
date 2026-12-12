import { CheckCircle2, CloudOff, Link2, ShieldCheck, UserX } from 'lucide-react'
import { useI18n } from '../../i18n'
import type { RenderState } from '../../hooks/useQrRender'
import type { Studio } from '../../state/studio'

interface Props {
  studio: Studio
  render: RenderState
  onStart: () => void
}

export function Hero({ studio, render, onStart }: Props) {
  const { t, msg } = useI18n()
  const { state, setType, setContent, payload } = studio
  const url = state.content.url.url
  const showing = state.type === 'url'
  const errorKey = showing ? payload.errors.url : undefined
  const error = errorKey ? msg(errorKey) : undefined

  return (
    <section className="relative overflow-hidden bg-ink text-white" aria-labelledby="hero-title">
      <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:pb-20 md:pt-16">
        <div>
          <h1 id="hero-title" className="font-display text-[clamp(2.4rem,5.4vw,4.1rem)] font-bold leading-[1.02] tracking-[-0.035em] rtl:leading-[1.25]">
            {t('hero.title')}
          </h1>
          <p className="mt-5 max-w-[34rem] text-[17px] leading-relaxed text-white/70">
            {t('hero.sub')}
          </p>

          <form
            className="mt-8 max-w-[34rem]"
            onSubmit={(e) => {
              e.preventDefault()
              onStart()
            }}
          >
            <label htmlFor="hero-url" className="mb-2 block text-[13.5px] font-medium text-white/70">
              {t('hero.try')}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Link2 size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" aria-hidden />
                <input
                  id="hero-url"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck={false}
                  dir="ltr"
                  value={url}
                  placeholder="https://example.com"
                  onChange={(e) => {
                    if (state.type !== 'url') setType('url')
                    setContent('url', { url: e.target.value })
                  }}
                  aria-invalid={!!error}
                  aria-describedby={error ? 'hero-url-error' : undefined}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-3 pl-10 pr-3 text-[15px] text-white placeholder:text-white/35 focus:border-sky focus:outline-none focus:ring-[3px] focus:ring-sky/30"
                />
              </div>
              <button type="submit" className="rounded-xl bg-sky px-5 py-3 text-[15px] font-semibold text-ink transition-colors hover:bg-[#4DBBF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink">
                {t('hero.cta')}
              </button>
            </div>
            {error && url && <p id="hero-url-error" role="alert" className="mt-2 text-[13px] text-[#FF9B8A]">{error}</p>}
          </form>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-white/65">
            <li className="flex items-center gap-2"><UserX size={16} className="text-sun" aria-hidden /> {t('hero.noSignup')}</li>
            <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-sun" aria-hidden /> {t('hero.noUpload')}</li>
            <li className="flex items-center gap-2"><CloudOff size={16} className="text-sun" aria-hidden /> {t('hero.offline')}</li>
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[380px]">
          <div className="rounded-[28px] bg-white p-6 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
            <div className="checker grid aspect-square place-items-center overflow-hidden rounded-2xl">
              {render.url ? (
                <img src={render.url} alt={t('hero.previewAlt')} className="max-h-full max-w-full" />
              ) : (
                <div className="h-3/4 w-3/4 animate-pulse rounded-xl bg-paper" />
              )}
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p dir="auto" className="min-w-0 truncate text-[13px] text-muted" title={render.renderedPayload}>
                {render.renderedPayload ? render.renderedPayload.split(/\r?\n/)[0] : t('hero.waiting')}
              </p>
              {render.scan === 'verified' && (
                <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-ok">
                  <CheckCircle2 size={14} aria-hidden /> {t('hero.scans')}
                </span>
              )}
            </div>
          </div>
          <p className="mt-4 text-center text-[13px] text-white/50">{t('hero.real')}</p>
        </div>
      </div>
    </section>
  )
}
