import { describe, expect, it } from 'vitest'
import { ar } from './ar'
import { en } from './en'
import { localizeFrameText, localizedHref, stripLang, translate } from './index'
import { resolve } from '../hooks/useRoute'

describe('dictionaries', () => {
  it('Arabic has exactly the English keys', () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort())
  })
  it('keeps {params} identical in both languages', () => {
    const params = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join()
    for (const k of Object.keys(en) as (keyof typeof en)[]) expect(params(ar[k]), k).toBe(params(en[k]))
  })
  it('has no empty strings', () => {
    for (const k of Object.keys(en) as (keyof typeof en)[]) {
      expect(en[k].trim(), k).not.toBe('')
      expect(ar[k].trim(), k).not.toBe('')
    }
  })
  it('interpolates', () => {
    expect(translate('ar', 'x.download', { format: 'PNG' })).toContain('PNG')
  })
})

describe('routes and frame text', () => {
  it('resolves language prefixes', () => {
    expect(resolve('/')).toEqual({ route: 'home', lang: 'en' })
    expect(resolve('/ar')).toEqual({ route: 'home', lang: 'ar' })
    expect(resolve('/ar/')).toEqual({ route: 'home', lang: 'ar' })
    expect(resolve('/ar/privacy-policy')).toEqual({ route: 'privacy', lang: 'ar' })
    expect(resolve('/terms')).toEqual({ route: 'terms', lang: 'en' })
    expect(resolve('/ar/nope').route).toBe('notfound')
    expect(resolve('/arabic').route).toBe('notfound')
  })
  it('builds localized hrefs', () => {
    expect(localizedHref('ar', '/')).toBe('/ar')
    expect(localizedHref('ar', '/#features')).toBe('/ar#features')
    expect(localizedHref('ar', '/terms')).toBe('/ar/terms')
    expect(localizedHref('en', '/terms')).toBe('/terms')
    expect(stripLang('/ar/terms')).toEqual({ lang: 'ar', path: '/terms' })
  })
  it('swaps built-in frame texts only', () => {
    expect(localizeFrameText('Scan me', 'ar')).toBe('امسحني')
    expect(localizeFrameText('امسح هنا', 'en')).toBe('Scan here')
    expect(localizeFrameText('My shop', 'ar')).toBe('My shop')
  })
})
