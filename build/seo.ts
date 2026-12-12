// Build-time SEO: generates one static, crawlable HTML file per page and language
// (/, /ar, /privacy-policy, /ar/privacy-policy, /terms, /ar/terms), plus sitemap.xml and robots.txt.
// The domain comes from one place: the SITE_URL environment variable (or Vercel's production URL).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { Plugin } from 'vite'
import { ar } from '../src/i18n/ar.ts'
import { en } from '../src/i18n/en.ts'
import { LEGAL } from '../src/i18n/legal.ts'

type Lang = 'en' | 'ar'
type PageId = 'home' | 'privacy' | 'terms'
const DICT: Record<Lang, Record<string, string>> = { en, ar }
const PATH: Record<PageId, string> = { home: '', privacy: '/privacy-policy', terms: '/terms' }
const BRAND_URL = 'https://zoulcode.com'
const PLACEHOLDER = 'https://your-domain.com'

export function resolveSiteUrl(): string {
  const raw = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : PLACEHOLDER)
  return raw.replace(/\/+$/, '')
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const jsonLd = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`

function pagePath(lang: Lang, page: PageId): string {
  const base = PATH[page]
  if (lang === 'en') return base || '/'
  return `/ar${base}`
}

const TITLE: Record<PageId, string> = { home: 'site.title', privacy: 'title.privacy', terms: 'title.terms' }
const DESC: Record<PageId, string> = { home: 'seo.description', privacy: 'seo.privacyDescription', terms: 'seo.termsDescription' }

function head(site: string, lang: Lang, page: PageId): string {
  const d = DICT[lang]
  const other: Lang = lang === 'en' ? 'ar' : 'en'
  const url = site + pagePath(lang, page)
  const title = d[TITLE[page]]
  const desc = d[DESC[page]]
  const og = lang === 'en' ? 'en_US' : 'ar_AR'
  const ogOther = lang === 'en' ? 'ar_AR' : 'en_US'
  const image = `${site}/og-image.png`
  const out = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="en" href="${site}${pagePath('en', page)}" />`,
    `<link rel="alternate" hreflang="ar" href="${site}${pagePath('ar', page)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${site}${pagePath('en', page)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(lang === 'en' ? 'QR Studio by ZoulCode' : 'QR Studio من ZoulCode')}" />`,
    `<meta property="og:locale" content="${og}" />`,
    `<meta property="og:locale:alternate" content="${ogOther}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(page === 'home' ? d['seo.ogDescription'] : desc)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(lang === 'en' ? 'QR Studio: free custom QR code generator' : 'QR Studio: مولّد رموز QR مجاني ومخصص')}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(page === 'home' ? d['seo.twitterDescription'] : desc)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ]
  void other
  if (page === 'home') {
    const faq = [1, 2, 3, 4, 5, 6, 7].map((n) => ({
      '@type': 'Question',
      name: d[`faq.${n}.q`],
      acceptedAnswer: { '@type': 'Answer', text: d[`faq.${n}.a`] },
    }))
    out.push(
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'QR Studio',
        url,
        inLanguage: lang,
        description: d['seo.appDescription'],
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: [1, 2, 3, 4, 5, 6].map((n) => d[`feat.${n}.t`]),
        creator: { '@type': 'Organization', name: 'ZoulCode', url: BRAND_URL },
      }),
      jsonLd({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: faq }),
    )
  } else {
    out.push(
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        url,
        inLanguage: lang,
        isPartOf: { '@type': 'WebSite', name: 'QR Studio', url: `${site}${pagePath(lang, 'home')}` },
      }),
    )
  }
  return out.join('\n    ')
}

/** Crawlable fallback content. The app replaces it as soon as JavaScript runs. */
function body(lang: Lang, page: PageId): string {
  const d = DICT[lang]
  const prefix = lang === 'ar' ? '/ar' : ''
  const nav = `<nav><a href="${prefix || '/'}">${esc(d['nav.generator'])}</a> · <a href="${prefix}/privacy-policy">${esc(d['footer.privacy'])}</a> · <a href="${prefix}/terms">${esc(d['footer.terms'])}</a> · <a href="${lang === 'en' ? '/ar' + PATH[page] : PATH[page] || '/'}" hreflang="${lang === 'en' ? 'ar' : 'en'}">${esc(d['lang.switchText'])}</a></nav>`
  let main: string
  if (page === 'home') {
    main = `<h1>${esc(d['hero.title'].replace(/\u00A0/g, ' '))}</h1><p>${esc(d['hero.sub'])}</p>
<h2>${esc(d['feat.title'])}</h2><ul>${[1, 2, 3, 4, 5, 6].map((n) => `<li><strong>${esc(d[`feat.${n}.t`])}</strong> ${esc(d[`feat.${n}.b`])}</li>`).join('')}</ul>
<h2>${esc(d['how.title'])}</h2><ol>${[1, 2, 3].map((n) => `<li><strong>${esc(d[`how.${n}.t`])}</strong> ${esc(d[`how.${n}.b`])}</li>`).join('')}</ol>
<h2>${esc(d['faq.title'])}</h2>${[1, 2, 3, 4, 5, 6, 7].map((n) => `<h3>${esc(d[`faq.${n}.q`])}</h3><p>${esc(d[`faq.${n}.a`])}</p>`).join('')}`
  } else {
    const doc = LEGAL[lang][page]
    main = `<h1>${esc(doc.title)}</h1><p>${esc(doc.intro)}</p>${doc.sections.map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`).join('')}`
  }
  return `<div class="seo-static">${nav}<main>${main}</main><noscript><p>${esc(lang === 'en' ? 'QR Studio creates QR codes in your browser, so it needs JavaScript. Please enable JavaScript to continue.' : 'يُنشئ QR Studio رموز QR داخل متصفحك، لذلك يحتاج إلى JavaScript. يرجى تفعيله للمتابعة.')}</p></noscript></div>`
}

const START = '<!--seo:head-->'
const END = '<!--/seo:head-->'
const R_START = '<!--seo:root-->'
const R_END = '<!--/seo:root-->'

function render(template: string, site: string, lang: Lang, page: PageId): string {
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  let html = template
    .replace(/<html[^>]*>/, `<html lang="${lang}" dir="${dir}">`)
    .replace(new RegExp(`${START}[\\s\\S]*?${END}`), `${START}\n    ${head(site, lang, page)}\n    ${END}`)
    .replace(new RegExp(`${R_START}[\\s\\S]*?${R_END}`), `${R_START}${body(lang, page)}${R_END}`)
  html = html.split(PLACEHOLDER).join(site)
  return html
}

export function seoPlugin(): Plugin {
  const site = resolveSiteUrl()
  return {
    name: 'qr-studio-seo',
    // Dev server and build both get the English home head/body.
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => render(html, site, 'en', 'home'),
    },
    closeBundle: {
      order: 'pre',
      handler() {
        if (process.env.NODE_ENV === 'test') return
        const dist = join(process.cwd(), 'dist')
        let template: string
        try {
          template = readFileSync(join(dist, 'index.html'), 'utf8')
        } catch {
          return
        }
        const pages: PageId[] = ['home', 'privacy', 'terms']
        const urls: string[] = []
        for (const lang of ['en', 'ar'] as Lang[]) {
          for (const page of pages) {
            const html = render(template, site, lang, page)
            const path = pagePath(lang, page)
            const file = path === '/' ? join(dist, 'index.html') : join(dist, path, 'index.html')
            mkdirSync(dirname(file), { recursive: true })
            writeFileSync(file, html)
            urls.push(path)
          }
        }
        const loc = (p: string) => `${site}${p === '/' ? '/' : p}`
        const alt = (page: PageId) =>
          `<xhtml:link rel="alternate" hreflang="en" href="${loc(pagePath('en', page))}"/><xhtml:link rel="alternate" hreflang="ar" href="${loc(pagePath('ar', page))}"/><xhtml:link rel="alternate" hreflang="x-default" href="${loc(pagePath('en', page))}"/>`
        const lastmod = new Date().toISOString().slice(0, 10)
        const entries = (['en', 'ar'] as Lang[]).flatMap((lang) =>
          pages.map(
            (page) =>
              `  <url><loc>${loc(pagePath(lang, page))}</loc><lastmod>${lastmod}</lastmod><changefreq>${page === 'home' ? 'monthly' : 'yearly'}</changefreq><priority>${page === 'home' ? (lang === 'en' ? '1.0' : '0.9') : '0.3'}</priority>${alt(page)}</url>`,
          ),
        )
        writeFileSync(
          join(dist, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
        )
        writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)
        if (site === PLACEHOLDER) console.warn('\n[seo] SITE_URL is not set: canonical, hreflang, sitemap and og:image use the placeholder domain. Set SITE_URL before deploying.\n')
        else console.log(`[seo] Generated ${urls.length} pages for ${site}`)
      },
    },
  }
}
