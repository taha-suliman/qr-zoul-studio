/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import { seoPlugin } from './build/seo.ts'

/**
 * Generates dist/sw.js after the build with the full list of static files to
 * precache, so the app works offline. User content is never cached.
 */
function serviceWorker(): Plugin {
  return {
    name: 'qr-studio-sw',
    apply: 'build',
    closeBundle() {
      const dist = join(process.cwd(), 'dist')
      const files: string[] = []
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const full = join(dir, name)
          if (statSync(full).isDirectory()) walk(full)
          else files.push('/' + relative(dist, full).split('\\').join('/'))
        }
      }
      walk(dist)
      // Only the Latin and Arabic font subsets are needed; other scripts are never shown.
      const wantedFont = (f: string) => !/\.woff2?$/.test(f) || (f.endsWith('.woff2') && /-(latin|arabic)-(wght|\d)/.test(f))
      const pageFiles = files.filter((f) => f.endsWith('/index.html'))
      const precache = files
        .filter((f) => !['/sw.js', '/og-image.png', '/robots.txt', '/sitemap.xml'].includes(f) && !f.endsWith('.map') && !f.endsWith('.wasm') && !/\/jsQR-/.test(f) && wantedFont(f) && !pageFiles.includes(f))
        .sort()
      const pages = pageFiles.map((f) => (f === '/index.html' ? '/' : f.replace(/\/index\.html$/, ''))).sort()
      const hash = createHash('sha256')
      for (const f of [...precache, ...pageFiles]) hash.update(f).update(readFileSync(join(dist, f)))
      const version = hash.digest('hex').slice(0, 12)
      const template = readFileSync(join(process.cwd(), 'sw-template.js'), 'utf8')
      const out = template
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify([...pages, ...precache]))
      writeFileSync(join(dist, 'sw.js'), out)
    },
  }
}

export default defineConfig({
  plugins: [react(), seoPlugin(), serviceWorker()],
  build: {
    target: 'es2020',
    sourcemap: false,
    assetsInlineLimit: 0,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
