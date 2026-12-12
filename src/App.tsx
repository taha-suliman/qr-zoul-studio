import { lazy, Suspense, useEffect } from 'react'
import { Studio } from './components/generator/Studio'
import { Hero } from './components/landing/Hero'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { useQrRender } from './hooks/useQrRender'
import { useRoute, type Route } from './hooks/useRoute'
import { LangProvider, localizeFrameText, useI18n, type Lang } from './i18n'
import type { DictKey } from './i18n/en'
import { useStudio } from './state/studio'

// Below-the-fold and secondary content is loaded on demand.
const Sections = lazy(() => import('./components/landing/Sections').then((m) => ({ default: m.LandingRest })))
const PrivacyPolicy = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPolicy })))
const Terms = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.Terms })))
const NotFound = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.NotFound })))

const TITLE_KEY: Record<Route, DictKey> = { home: 'site.title', privacy: 'title.privacy', terms: 'title.terms', notfound: 'title.notfound' }
const DESC_KEY: Record<Route, DictKey> = { home: 'seo.description', privacy: 'seo.privacyDescription', terms: 'seo.termsDescription', notfound: 'seo.description' }

export default function App() {
  const { route, lang, navigate, switchLang } = useRoute()
  return (
    <LangProvider lang={lang}>
      <Shell route={route} lang={lang} navigate={navigate} switchLang={switchLang} />
    </LangProvider>
  )
}

function Shell({ route, lang, navigate, switchLang }: { route: Route; lang: Lang; navigate: (href: string) => void; switchLang: (l: Lang) => void }) {
  const { t, dir } = useI18n()
  const studio = useStudio()
  const { state, payload, updateDesign } = studio
  const render = useQrRender(payload.payload, state.design, state.exportOptions.includeFrame)

  // Document language, direction, title and description follow the route.
  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = dir
    document.title = t(TITLE_KEY[route])
    document.querySelector('meta[name="description"]')?.setAttribute('content', t(DESC_KEY[route]))
    let robots = document.querySelector('meta[name="robots"]')
    if (route === 'notfound') {
      if (!robots) {
        robots = document.createElement('meta')
        robots.setAttribute('name', 'robots')
        document.head.appendChild(robots)
      }
      robots.setAttribute('content', 'noindex')
    } else robots?.remove()
  }, [lang, dir, route, t])

  // Built-in frame texts ("Scan me" etc.) follow the language; custom texts are left alone.
  useEffect(() => {
    updateDesign((d) => {
      const text = localizeFrameText(d.frame.text, lang)
      return text === d.frame.text ? d : { ...d, frame: { ...d.frame, text } }
    })
  }, [lang, updateDesign])

  // Honor a #section in the initial URL once content has mounted.
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (hash && route === 'home') setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 300)
  }, [route])

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Header navigate={navigate} switchLang={switchLang} route={route} />
      <main id="main" className="flex-1">
        {route === 'home' ? (
          <>
            <Hero studio={studio} render={render} onStart={() => navigate('/#generator')} />
            <section id="generator" tabIndex={-1} aria-label={t('studio.region')} className="scroll-mt-16 px-3 py-6 focus:outline-none sm:px-5 lg:py-6">
              <div className="mx-auto max-w-[1440px]">
                <Studio studio={studio} render={render} />
              </div>
            </section>
            <Suspense fallback={<div className="h-96" />}>
              <Sections navigate={navigate} />
            </Suspense>
          </>
        ) : (
          <Suspense fallback={<div className="h-96" />}>
            {route === 'privacy' && <PrivacyPolicy />}
            {route === 'terms' && <Terms />}
            {route === 'notfound' && <NotFound onHome={() => navigate('/')} />}
          </Suspense>
        )}
      </main>
      <Footer navigate={navigate} />
    </div>
  )
}
