import { Languages, Menu, X } from 'lucide-react'
import { useEffect, useState, type MouseEvent } from 'react'
import { ROUTE_PATH, type Route } from '../../hooks/useRoute'
import logo from '../../assets/zoulcode-logo.png'
import { localizedHref, useI18n, type Lang } from '../../i18n'
import type { DictKey } from '../../i18n/en'
import { SITE } from '../../lib/site'
import { cx } from '../ui/controls'

const NAV: { href: string; label: DictKey }[] = [
  { href: '/#generator', label: 'nav.generator' },
  { href: '/#features', label: 'nav.features' },
  { href: '/#about', label: 'nav.about' },
  { href: '/#privacy', label: 'nav.privacy' },
]

export function Header({ navigate, switchLang, route }: { navigate: (href: string) => void; switchLang: (lang: Lang) => void; route: Route }) {
  const { t, lang } = useI18n()
  const other: Lang = lang === 'ar' ? 'en' : 'ar'
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    setOpen(false)
    navigate(href)
  }

  return (
    <header className={cx('sticky top-0 z-40 bg-ink text-white transition-shadow', scrolled && 'shadow-[0_1px_0_rgba(255,255,255,0.06),0_8px_24px_-12px_rgba(0,0,0,0.5)]')}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-ink">
        {t('nav.skip')}
      </a>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-4 px-4 max-sm:gap-2.5 sm:px-6">
        <a href={localizedHref(lang, '/')} onClick={(e) => go(e, '/')} className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky" aria-label={t('nav.homeLabel')}>
          <img src={logo} alt="" width={102} height={48} className="h-12 w-auto max-[400px]:h-10" />
          <span className="h-6 w-px bg-white/15" aria-hidden />
          <span className="whitespace-nowrap font-display text-[17px] font-semibold tracking-[-0.01em] max-[400px]:text-[15px]">{SITE.name}</span>
        </a>

        <nav aria-label={t('nav.main')} className="ms-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={localizedHref(lang, n.href)} onClick={(e) => go(e, n.href)} className="rounded-md px-3 py-2 text-[14px] font-medium text-white/75 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky">
                  {t(n.label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href={localizedHref(lang, '/#generator')}
          onClick={(e) => go(e, '/#generator')}
          className="ms-auto hidden rounded-lg bg-sky px-4 py-2 text-[14px] font-semibold text-ink transition-colors hover:bg-[#4DBBF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink sm:inline-flex md:ms-2"
        >
          {t('nav.cta')}
        </a>

        <a
          href={localizedHref(other, route === 'notfound' ? '/' : ROUTE_PATH[route])}
          hrefLang={other}
          lang={other}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return
            e.preventDefault()
            setOpen(false)
            switchLang(other)
          }}
          aria-label={t('lang.switchLabel')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-[14px] font-semibold text-white/90 transition-colors max-sm:px-2.5 hover:border-white/40 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky max-sm:ms-auto"
        >
          <Languages size={16} aria-hidden className="max-sm:hidden" />
          {t('lang.switchText')}
        </a>

        <button
          type="button"
          className="rounded-md p-2 text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? t('nav.menuClose') : t('nav.menuOpen')}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label={t('nav.main')} className="border-t border-white/10 px-4 pb-4 md:hidden">
          <ul className="pt-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={localizedHref(lang, n.href)} onClick={(e) => go(e, n.href)} className="block rounded-md px-2 py-3 text-[15px] font-medium text-white/85 hover:bg-white/5">
                  {t(n.label)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
