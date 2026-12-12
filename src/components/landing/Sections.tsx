// Landing content below the generator. Lazy-loaded since it's below the fold.
import { BadgeCheck, Download, Eye, HeartHandshake, Layers, ShieldCheck, Wand2 } from 'lucide-react'
import { useI18n } from '../../i18n'
import type { DictKey } from '../../i18n/en'
import { SITE } from '../../lib/site'

const FEATURES = [
  { icon: Layers, n: 1 },
  { icon: Wand2, n: 2 },
  { icon: Download, n: 3 },
  { icon: Eye, n: 4 },
  { icon: ShieldCheck, n: 5 },
  { icon: HeartHandshake, n: 6 },
] as const

export function Features() {
  const { t } = useI18n()
  return (
    <section id="features" tabIndex={-1} aria-labelledby="features-title" className="scroll-mt-20 bg-white py-20 focus:outline-none">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 id="features-title" className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
            {t('feat.title')}
          </h2>
          <p className="mt-4 text-[17px] leading-relaxed text-muted">
            {t('feat.sub')}
          </p>
        </div>
        <ul className="mt-12 grid gap-px overflow-hidden border-y border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, n }) => (
            <li key={n} className="bg-white py-8 sm:px-8 sm:max-lg:odd:ps-0 lg:[&:nth-child(3n+1)]:ps-0">
              <Icon size={22} strokeWidth={1.8} className="text-sky-700" aria-hidden />
              <h3 className="mt-4 text-[17px] font-semibold text-ink">{t(`feat.${n}.t` as DictKey)}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{t(`feat.${n}.b` as DictKey)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const STEPS = [1, 2, 3] as const

export function HowItWorks() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="how-title" className="bg-paper py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <h2 id="how-title" className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] text-ink">{t('how.title')}</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((n) => (
            <li key={n} className="relative">
              <span className="font-display text-[56px] font-bold leading-none tracking-[-0.04em] text-sky-700/25" aria-hidden>{n}</span>
              <h3 className="mt-3 text-[18px] font-semibold text-ink"><span className="sr-only">{t('how.step', { n })} </span>{t(`how.${n}.t` as DictKey)}</h3>
              <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-muted">{t(`how.${n}.b` as DictKey)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const FACTS = [1, 2, 3, 4, 5] as const

export function PrivacySection({ onPolicy }: { onPolicy: () => void }) {
  const { t } = useI18n()
  return (
    <section id="privacy" tabIndex={-1} aria-labelledby="privacy-title" className="scroll-mt-20 bg-white py-20 focus:outline-none">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 sm:px-6 md:grid-cols-2 md:items-start">
        <div>
          <h2 id="privacy-title" className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
            {t('priv.title')}
          </h2>
          <p className="mt-4 max-w-md text-[17px] leading-relaxed text-muted">
            {t('priv.sub')}
          </p>
          <button type="button" onClick={onPolicy} className="mt-6 rounded text-[15px] font-semibold text-sky-700 underline decoration-sky/40 underline-offset-4 hover:decoration-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600">
            {t('priv.read')}
          </button>
        </div>
        <ul className="space-y-4 rounded-2xl border border-line bg-paper p-6 sm:p-8">
          {FACTS.map((n) => (
            <li key={n} className="flex gap-3 text-[15px] leading-relaxed text-ink">
              <BadgeCheck size={20} className="mt-0.5 shrink-0 text-ok" aria-hidden />
              {t(`priv.f${n}` as DictKey)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const FAQS = [1, 2, 3, 4, 5, 6, 7] as const

export function Faq() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="faq-title" className="bg-paper py-20">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6">
        <h2 id="faq-title" className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] text-ink">{t('faq.title')}</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {FAQS.map((n) => (
            <details key={n} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded py-4 text-[16.5px] font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 [&::-webkit-details-marker]:hidden">
                {t(`faq.${n}.q` as DictKey)}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line-strong text-muted transition-transform group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="pb-5 pe-10 text-[15px] leading-relaxed text-muted">{t(`faq.${n}.a` as DictKey)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function About() {
  const { t } = useI18n()
  return (
    <section id="about" tabIndex={-1} aria-labelledby="about-title" className="scroll-mt-20 bg-white py-20 focus:outline-none">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6">
        <h2 id="about-title" className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] text-ink">{t('about.title')}</h2>
        <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-muted">
          <p>
            {t('about.p1.before')}{' '}
            <a href={SITE.brandUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-sky-700 underline decoration-sky/40 underline-offset-4 hover:decoration-sky-700">
              ZoulCode
            </a>
            {t('about.p1.after')}
          </p>
          <p>
            {t('about.p2')}
          </p>
        </div>
      </div>
    </section>
  )
}

export function LandingRest({ navigate }: { navigate: (href: string) => void }) {
  return (
    <>
      <Features />
      <HowItWorks />
      <PrivacySection onPolicy={() => navigate('/privacy-policy')} />
      <Faq />
      <About />
    </>
  )
}
