import type { ReactNode } from 'react'
import { useI18n } from '../i18n'
import { LEGAL, type LegalDoc } from '../i18n/legal'

function LegalLayout({ doc, children }: { doc: LegalDoc; children?: ReactNode }) {
  return (
    <article className="mx-auto max-w-[720px] px-4 py-16 sm:px-6">
      <h1 className="font-display text-[clamp(2rem,4vw,2.8rem)] font-bold tracking-[-0.03em] text-ink rtl:leading-[1.3]">{doc.title}</h1>
      <p className="mt-2 text-[14px] text-muted">{doc.updated}</p>
      <div className="legal mt-10">
        <p>{doc.intro}</p>
        {doc.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            <p>{s.p}</p>
          </section>
        ))}
        {children}
      </div>
    </article>
  )
}

export function PrivacyPolicy() {
  const { lang } = useI18n()
  return <LegalLayout doc={LEGAL[lang].privacy} />
}

export function Terms() {
  const { lang } = useI18n()
  return <LegalLayout doc={LEGAL[lang].terms} />
}

export function NotFound({ onHome }: { onHome: () => void }) {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-[720px] px-4 py-24 text-center sm:px-6">
      <h1 className="font-display text-[clamp(2rem,4vw,2.8rem)] font-bold tracking-[-0.03em] text-ink rtl:leading-[1.3]">{t('nf.title')}</h1>
      <p className="mt-3 text-muted">{t('nf.body')}</p>
      <button type="button" onClick={onHome} className="mt-8 rounded-xl bg-ink px-5 py-3 font-semibold text-white hover:bg-ink-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2">
        {t('nf.cta')}
      </button>
    </div>
  )
}
