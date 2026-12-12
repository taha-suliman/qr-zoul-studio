# QR Studio by ZoulCode

A free, private QR code generator. Create, customize and download QR codes entirely in the browser. No accounts, no backend, no tracking.

Made by [ZoulCode](https://zoulcode.com).

## Features

- **10 QR types**: Website, Text, Wi-Fi, Contact (vCard 3.0), Email (mailto), Phone (tel), SMS (SMSTO), WhatsApp (wa.me), Location (geo: or Google Maps link), Event (iCalendar VEVENT).
- **Customization studio**: 6 module styles, 3 corner-square styles, 2 corner-dot styles, solid or gradient colors (linear/radial, adjustable direction), custom corner colors, transparent background, logo upload (PNG/JPG/WebP up to 5 MB), frames with custom text, error correction L/M/Q/H, quiet zone, size.
- **10 templates**: Classic Black, Minimal White, Midnight, Ocean Blue, Emerald, Royal Purple, Sunset Gradient, Luxury Gold, Modern Corporate, Creative Colorful.
- **Exports**: PNG, SVG, JPEG and WebP at 1×–4× resolution (up to 8192 px), with or without the frame and background.
- **Live scan check**: every preview is decoded in the browser (jsQR first, then ZXing compiled to WebAssembly) and compared to the intended content. Contrast and logo-size warnings are built in.
- **Privacy**: no network requests beyond the app's own static files. Fonts, icons and the decoder ship with the app.
- **PWA**: installable and works offline after the first visit.

## How preview and export stay identical

One pipeline (`src/lib/render.ts`) produces a single SVG: `qr-code-styling` renders the code, `flattenClipPaths` merges each color layer into one seamless vector path, and `frame.ts` adds the optional frame with an embedded font. The preview displays that SVG. SVG export saves it as-is, and PNG/JPEG/WebP are drawn from it on a canvas.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (payload builders, validation, SVG merging)
npm run lint
```

## Production build

```bash
npm run build      # type-checks, builds to dist/, generates dist/sw.js
npm run preview    # serves dist/ at http://localhost:4173
```

## Deploying to Vercel

No environment variables, database or server functions are needed.

1. Push this folder to a GitHub, GitLab or Bitbucket repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel detects Vite automatically. The included `vercel.json` sets:
   - build command `npm run build`, output directory `dist`
   - SPA rewrites so `/privacy-policy` and `/terms` load the app
   - security headers (Content Security Policy, `nosniff`, no referrer)
   - long-term caching for hashed assets and no caching for `sw.js`
4. Click **Deploy**.

Or from the command line:

```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production
```

### Before going live

Set one environment variable in Vercel (Project → Settings → Environment Variables):

```
SITE_URL=https://your-real-domain.com
```

At build time it is used for every canonical URL, `hreflang` link, Open Graph/Twitter image URL, the sitemap and `robots.txt`. If it is missing, Vercel's `VERCEL_PROJECT_PRODUCTION_URL` is used, and otherwise a placeholder domain (the build prints a warning).

To show a Contact link in the footer, set `contactEmail` in `src/lib/site.ts`. Only use a real, monitored address.

## Languages (English and Arabic)

The app is fully bilingual. Each language has its own URL so both can be indexed:

| Page | English | Arabic |
| --- | --- | --- |
| Home | `/` | `/ar` |
| Privacy policy | `/privacy-policy` | `/ar/privacy-policy` |
| Terms | `/terms` | `/ar/terms` |

- A language button in the header switches to the same page in the other language (choice = URL, no cookies).
- Arabic is right-to-left (`<html lang="ar" dir="rtl">`), uses logical CSS properties, and keeps links, emails, phone numbers and coordinates left-to-right.
- Arabic fonts (IBM Plex Sans Arabic, Alexandria) are bundled; nothing is fetched from third parties. Frame text in Arabic is rendered with an embedded font, so downloaded files look the same as the preview.
- All strings live in `src/i18n/en.ts` and `src/i18n/ar.ts` (a unit test fails if a key or `{param}` is missing in either). Legal pages are in `src/i18n/legal.ts`.
- To add a language, add a dictionary, extend `Lang`, `DIR` and the route helpers in `src/i18n/index.tsx`, and add it to `build/seo.ts`.

## SEO

`build/seo.ts` runs during `npm run build` and generates, per page and language:

- static HTML with the right `<html lang dir>`, title, meta description, canonical URL and `hreflang` (en, ar, x-default);
- Open Graph (with `og:locale` and alternate) and Twitter tags;
- JSON-LD (`WebApplication` + `FAQPage` on the home pages, `WebPage` on legal pages);
- crawlable fallback content (headings, features, FAQ) that the app replaces once JavaScript runs;
- `sitemap.xml` with `xhtml:link` alternates and `robots.txt`.

Unknown URLs show a "page not found" screen marked `noindex`. After deploying, submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Project structure

```
src/
  lib/            Framework-free logic
    payloads.ts     Content builders for all 10 QR types
    validation.ts   URL, email, phone and coordinate validation
    qr.ts           QR rendering (qr-code-styling) + UTF-8 fix + clip-path flattening
    svgMerge.ts     Merges module shapes into one seamless path
    frame.ts        Frame composition (final SVG)
    render.ts       The single preview/export pipeline
    export.ts       PNG/SVG/JPEG/WebP export and filenames
    scan.ts         In-browser scan verification (jsQR + ZXing WebAssembly)
    logo.ts         Local logo validation and processing
    color.ts        Contrast and scannability checks
    templates.ts    Ready-made styles
    defaults.ts     Default content and design
  i18n/           English/Arabic dictionaries, legal text, language-aware routes
build/
  seo.ts          Build-time per-language HTML, sitemap and robots
  state/studio.ts   App state (content per type, design, export options)
  hooks/            useQrRender (debounced render + scan check), useRoute
  components/
    content/        Type picker and content forms
    studio/         Customization panel sections
    generator/      Studio layout, preview, templates, export
    landing/        Hero and landing sections
    layout/         Header and footer
    ui/             Reusable accessible controls
  pages/            Privacy Policy, Terms of Use
sw-template.js      Service worker template (filled in at build time)
```

## Testing notes

The build was checked by an automated browser test that drives the real interface: every QR type, every module and corner style, gradients, transparency, logo upload (plus an invalid file), every frame preset, all error-correction levels, all templates and all four export formats. All 53 exported files were decoded with ZXing-C++ and matched the intended content exactly, including Unicode text, Wi-Fi with escaped special characters, vCard and calendar events. Offline mode, keyboard navigation and the absence of third-party requests were verified too.

Always test printed codes with a couple of real phones before large print runs, especially with large logos, low contrast or circular corner styles.

After adding Arabic, the same suite was re-run on the English UI (53 files, all decoded exactly by ZXing-C++), and a second run drove the Arabic UI: language switching, RTL, Arabic validation messages, an Arabic frame ("امسحني") exported as PNG, SVG and WebP and decoded exactly (including Arabic text and emoji), the Arabic legal pages and 404, and offline loading of `/ar` and `/ar/terms`. Only Chromium was tested; Safari, Firefox and real phone cameras were not.
