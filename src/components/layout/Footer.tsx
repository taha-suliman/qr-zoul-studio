import { ExternalLink } from 'lucide-react'
import type { MouseEvent } from 'react'
import logo from '../../assets/zoulcode-logo.png'
import { localizedHref, useI18n } from '../../i18n'
import { SITE } from '../../lib/site'

export function Footer({ navigate }: { navigate: (href: string) => void }) {
  const { t, lang } = useI18n()
  const href = (h: string) => localizedHref(lang, h)
  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    navigate(href)
  }
  const year = new Date().getFullYear()
  const linkCls = 'rounded text-[14px] text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky'

  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_1fr] md:items-center">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <a href={SITE.brandUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky" aria-label={t('footer.brandLink')}>
            <img src={logo} alt={t('footer.logoAlt')} width={220} height={103} className="h-auto w-[200px]" loading="lazy" />
          </a>
          <div className="max-w-sm">
            <p className="font-display text-[18px] font-semibold">{t('footer.madeBy')}</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-white/65">
              {t('footer.tagline')}
            </p>
            <a href={SITE.brandUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 rounded text-[14px] font-semibold text-sky hover:text-[#6CC8F7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky">
              <span dir="ltr">zoulcode.com</span> <ExternalLink size={14} aria-hidden />
            </a>
          </div>
        </div>

        <nav aria-label={t('footer.nav')} className="md:justify-self-end">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 sm:flex sm:flex-wrap sm:gap-x-7">
            <li><a className={linkCls} href={href('/#about')} onClick={(e) => go(e, '/#about')}>{t('footer.about')}</a></li>
            <li><a className={linkCls} href={href('/privacy-policy')} onClick={(e) => go(e, '/privacy-policy')}>{t('footer.privacy')}</a></li>
            <li><a className={linkCls} href={href('/terms')} onClick={(e) => go(e, '/terms')}>{t('footer.terms')}</a></li>
            {SITE.contactEmail && <li><a className={linkCls} href={`mailto:${SITE.contactEmail}`}>{t('footer.contact')}</a></li>}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-5 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>{t('footer.rights', { year })}</p>
          <p>{t('footer.local')}</p>
        </div>
      </div>
    </footer>
  )
}
