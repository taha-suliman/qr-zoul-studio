// Color helpers: HEX parsing, WCAG contrast, and scan-safety checks.
import type { MsgKey } from '../i18n/keys'
import type { ColorConfig } from './types'

export function normalizeHex(input: string): string | null {
  let v = input.trim().replace(/^#/, '')
  if (/^[0-9a-f]{3}$/i.test(v)) v = v.split('').map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}$/i.test(v)) return null
  return `#${v.toUpperCase()}`
}

function channel(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(hex: string): number {
  const h = normalizeHex(hex) ?? '#000000'
  const r = parseInt(h.slice(1, 3), 16)
  const g = parseInt(h.slice(3, 5), 16)
  const b = parseInt(h.slice(5, 7), 16)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrastRatio(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

export interface ContrastReport {
  level: 'good' | 'warn' | 'bad'
  ratio: number
  inverted: boolean
  message: MsgKey | null
}

/**
 * Evaluates how scannable the color combination is. Uses the weakest
 * foreground color (every gradient stop and corner color) against the
 * effective background (white when transparent).
 */
export function assessContrast(colors: ColorConfig): ContrastReport {
  const bg = colors.transparent ? '#FFFFFF' : colors.background
  const fgs = colors.mode === 'gradient' ? [colors.gradient.from, colors.gradient.to] : [colors.foreground]
  if (colors.customCorners) fgs.push(colors.cornerSquare, colors.cornerDot)

  const ratio = Math.min(...fgs.map((c) => contrastRatio(c, bg)))
  const inverted = fgs.some((c) => luminance(c) > luminance(bg))

  if (inverted) {
    return {
      level: 'bad',
      ratio,
      inverted,
      message: colors.transparent ? 'contrast.invertedTransparent' : 'contrast.inverted',
    }
  }
  if (ratio < 3) return { level: 'bad', ratio, inverted, message: 'contrast.low' }
  if (ratio < 4.5) return { level: 'warn', ratio, inverted, message: 'contrast.borderline' }
  return { level: 'good', ratio, inverted, message: null }
}
