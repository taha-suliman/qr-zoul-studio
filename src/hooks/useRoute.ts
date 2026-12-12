// Minimal client-side routing (no router dependency). The language is part of the URL:
// /… is English, /ar/… is Arabic, so every language has its own crawlable address.
import { useCallback, useEffect, useState } from 'react'
import { localizedHref, stripLang, type Lang } from '../i18n'

export type Route = 'home' | 'privacy' | 'terms' | 'notfound'

const PATHS: Record<string, Route> = { '/': 'home', '/privacy-policy': 'privacy', '/terms': 'terms' }

export const ROUTE_PATH: Record<Exclude<Route, 'notfound'>, string> = { home: '/', privacy: '/privacy-policy', terms: '/terms' }

interface Resolved { route: Route; lang: Lang }

export function resolve(pathname: string): Resolved {
  const clean = pathname.replace(/\/+$/, '') || '/'
  const { lang, path } = stripLang(clean)
  return { route: PATHS[path] ?? 'notfound', lang }
}

export function useRoute() {
  const [state, setState] = useState<Resolved>(() => resolve(window.location.pathname))

  useEffect(() => {
    const onPop = () => setState(resolve(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  /** Navigates to a path in the current language (e.g. '/#features'). */
  const go = useCallback((href: string, lang: Lang) => {
    const full = localizedHref(lang, href)
    const [path, hash] = full.split('#')
    if (path !== window.location.pathname.replace(/\/+$/, '') && path !== window.location.pathname) {
      window.history.pushState(null, '', full)
      setState(resolve(path))
      window.scrollTo(0, 0)
    } else if (hash) {
      window.history.replaceState(null, '', `#${hash}`)
    }
    if (hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hash)
        if (el) {
          el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
          el.focus({ preventScroll: true })
        }
      })
    }
  }, [])

  const navigate = useCallback((href: string) => go(href, state.lang), [go, state.lang])

  /** Switches language while staying on the same page. */
  const switchLang = useCallback(
    (lang: Lang) => {
      const base = state.route === 'notfound' ? '/' : ROUTE_PATH[state.route]
      go(base, lang)
    },
    [go, state.route],
  )

  return { route: state.route, lang: state.lang, navigate, switchLang }
}
