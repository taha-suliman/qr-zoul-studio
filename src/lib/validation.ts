// Small, dependency-free validators used by the payload builders.
import type { MsgKey } from '../i18n/keys'

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim())
}

/**
 * Normalizes a user-entered URL. Adds https:// when no scheme is present.
 * Only http and https are accepted.
 */
export function normalizeUrl(input: string): { url: string | null; error?: MsgKey; addedScheme: boolean } {
  const raw = input.trim()
  if (!raw) return { url: null, error: 'url.empty', addedScheme: false }
  if (/\s/.test(raw)) return { url: null, error: 'url.spaces', addedScheme: false }

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw)
  if (hasScheme && !/^https?:\/\//i.test(raw)) {
    return { url: null, error: 'url.scheme', addedScheme: false }
  }
  const candidate = hasScheme ? raw : `https://${raw}`
  try {
    const parsed = new URL(candidate)
    const host = parsed.hostname
    const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[')
    if (!isIp && host !== 'localhost' && !/\.[a-z¡-￿]{2,}$/i.test(host)) {
      return { url: null, error: 'url.domain', addedScheme: false }
    }
    // Keep the user's original casing/path; URL() may add a trailing slash we don't want.
    return { url: candidate, addedScheme: !hasScheme }
  } catch {
    return { url: null, error: 'url.invalid', addedScheme: false }
  }
}

/** Keeps a leading + and digits only. */
export function normalizePhone(input: string): string {
  const trimmed = input.trim()
  const digits = trimmed.replace(/\D/g, '')
  return trimmed.startsWith('+') || trimmed.startsWith('00')
    ? `+${trimmed.startsWith('00') ? digits.slice(2) : digits}`
    : digits
}

export function validatePhone(input: string, { requireInternational = false } = {}): MsgKey | undefined {
  const raw = input.trim()
  if (!raw) return 'phone.empty'
  if (/[^\d\s+()./-]/.test(raw)) return 'phone.chars'
  const normalized = normalizePhone(raw)
  const digits = normalized.replace('+', '')
  if (digits.length < 5 || digits.length > 15) return 'phone.length'
  if (requireInternational && !normalized.startsWith('+') && digits.length < 8) {
    return 'phone.country'
  }
  return undefined
}

export function parseCoordinate(value: string, kind: 'lat' | 'lng'): { value: number | null; error?: MsgKey } {
  const raw = value.trim().replace(',', '.')
  if (!raw) return { value: null, error: kind === 'lat' ? 'lat.empty' : 'lng.empty' }
  if (!/^-?\d+(\.\d+)?$/.test(raw)) return { value: null, error: 'coord.format' }
  const n = Number(raw)
  const limit = kind === 'lat' ? 90 : 180
  if (Math.abs(n) > limit) {
    return { value: null, error: kind === 'lat' ? 'lat.range' : 'lng.range' }
  }
  return { value: n }
}

/** UTF-8 byte length of a string. */
export function byteLength(value: string): number {
  return new TextEncoder().encode(value).length
}
