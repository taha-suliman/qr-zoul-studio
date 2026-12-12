// Tiny dependency-free i18n: typed dictionaries, {param} interpolation, language-aware routes.
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { ar } from './ar'
import { en, type DictKey } from './en'
import { KeyedError, type MsgKey } from './keys'

export type Lang = 'en' | 'ar'
export const LANGS: Lang[] = ['en', 'ar']
export const DEFAULT_LANG: Lang = 'en'

const DICTS: Record<Lang, Record<DictKey, string>> = { en, ar }

export const DIR: Record<Lang, 'ltr' | 'rtl'> = { en: 'ltr', ar: 'rtl' }

export type Params = Record<string, string | number>

export function translate(lang: Lang, key: DictKey, params?: Params): string {
  const s = DICTS[lang][key] ?? en[key]
  return params ? s.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`)) : s
}

export interface I18n {
  lang: Lang
  dir: 'ltr' | 'rtl'
  t: (key: DictKey, params?: Params) => string
  /** Translates a message key coming from the engine (validation, errors). */
  msg: (key: MsgKey, params?: Params) => string
  /** Translates any thrown value (KeyedError or Error) into display text. */
  errorText: (e: unknown, fallback: MsgKey) => string
}

const Ctx = createContext<I18n | null>(null)

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const value = useMemo<I18n>(() => {
    const t = (key: DictKey, params?: Params) => translate(lang, key, params)
    return {
      lang,
      dir: DIR[lang],
      t,
      msg: (key, params) => t(key, params),
      errorText: (e, fallback) => (e instanceof KeyedError ? t(e.key, e.params) : t(fallback)),
    }
  }, [lang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n(): I18n {
  const v = useContext(Ctx)
  if (!v) throw new Error('useI18n must be used inside <LangProvider>')
  return v
}

// ---- Frame text presets, kept in sync when the language changes ----
const FRAME_TEXT_KEYS = ['frame.text.scanme', 'frame.text.visit', 'frame.text.here', 'frame.text.custom'] as const

/** If `text` is one of the built-in frame texts (in any language), returns it in `lang`. */
export function localizeFrameText(text: string, lang: Lang): string {
  for (const k of FRAME_TEXT_KEYS) {
    if (LANGS.some((l) => DICTS[l][k] === text)) return DICTS[lang][k]
  }
  return text
}

// ---- Routes ----
export function stripLang(path: string): { lang: Lang; path: string } {
  const m = /^\/ar(\/.*)?$/.exec(path)
  if (m) return { lang: 'ar', path: m[1] || '/' }
  return { lang: 'en', path }
}

/** Prefixes a site path (with optional #hash) for a language. '/' + 'ar' → '/ar'. */
export function localizedHref(lang: Lang, href: string): string {
  const [path, hash] = href.split('#')
  const base = path || '/'
  const full = lang === 'ar' ? (base === '/' ? '/ar' : `/ar${base}`) : base
  return hash ? `${full}#${hash}` : full
}
