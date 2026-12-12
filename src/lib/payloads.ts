// Content builders: turn form state into a standards-compliant QR payload string.
import type { MsgKey } from '../i18n/keys'
import type {
  ContentMap,
  EmailContent,
  EventContent,
  LocationContent,
  PayloadResult,
  PhoneContent,
  QrType,
  SmsContent,
  TextContent,
  UrlContent,
  VCardContent,
  WhatsAppContent,
  WifiContent,
} from './types'
import { isValidEmail, normalizePhone, normalizeUrl, parseCoordinate, validatePhone } from './validation'

const CRLF = '\r\n'

const ok = (payload: string, notes: MsgKey[] = []): PayloadResult => ({ payload, errors: {}, notes })
const fail = (errors: Record<string, MsgKey>, notes: MsgKey[] = []): PayloadResult => ({ payload: '', errors, notes })

// ---------- Escaping helpers ----------

/** Wi-Fi (ZXing MECARD-style) escaping: backslash, semicolon, comma, colon and double quote. */
export function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1')
}

/** vCard 3.0 / iCalendar TEXT escaping (RFC 2426 / RFC 5545). */
export function escapeVText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n')
}

// ---------- Builders ----------

export function buildUrl(c: UrlContent): PayloadResult {
  const res = normalizeUrl(c.url)
  if (!res.url) return fail({ url: res.error ?? 'url.invalid' })
  return ok(res.url, res.addedScheme ? ['note.httpsAdded'] : [])
}

export function buildText(c: TextContent): PayloadResult {
  if (!c.text.trim()) return fail({ text: 'text.empty' })
  return ok(c.text)
}

export function buildWifi(c: WifiContent): PayloadResult {
  const errors: Record<string, MsgKey> = {}
  if (!c.ssid.trim()) errors.ssid = 'wifi.ssid'
  if (c.security !== 'nopass') {
    if (!c.password) errors.password = 'wifi.password'
    else if (c.security === 'WPA' && (c.password.length < 8 || c.password.length > 63)) {
      errors.password = 'wifi.wpaLength'
    } else if (c.security === 'WEP' && ![5, 10, 13, 26].includes(c.password.length)) {
      errors.password = 'wifi.wepLength'
    }
  }
  if (Object.keys(errors).length) return fail(errors)

  let payload = `WIFI:T:${c.security};S:${escapeWifi(c.ssid)};`
  if (c.security !== 'nopass') payload += `P:${escapeWifi(c.password)};`
  if (c.hidden) payload += 'H:true;'
  payload += ';'
  return ok(payload)
}

export function buildVCard(c: VCardContent): PayloadResult {
  const errors: Record<string, MsgKey> = {}
  if (!c.firstName.trim() && !c.lastName.trim() && !c.organization.trim()) {
    errors.firstName = 'vcard.name'
  }
  if (c.email.trim() && !isValidEmail(c.email)) errors.email = 'email.invalid'
  if (c.phone.trim()) {
    const e = validatePhone(c.phone)
    if (e) errors.phone = e
  }
  let website = ''
  if (c.website.trim()) {
    const r = normalizeUrl(c.website)
    if (!r.url) errors.website = r.error ?? 'url.invalid'
    else website = r.url
  }
  if (Object.keys(errors).length) return fail(errors)

  const first = c.firstName.trim()
  const last = c.lastName.trim()
  const full = [first, last].filter(Boolean).join(' ') || c.organization.trim()
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVText(last)};${escapeVText(first)};;;`,
    `FN:${escapeVText(full)}`,
  ]
  if (c.organization.trim()) lines.push(`ORG:${escapeVText(c.organization.trim())}`)
  if (c.title.trim()) lines.push(`TITLE:${escapeVText(c.title.trim())}`)
  if (c.phone.trim()) lines.push(`TEL;TYPE=CELL:${normalizePhone(c.phone)}`)
  if (c.email.trim()) lines.push(`EMAIL;TYPE=INTERNET:${c.email.trim()}`)
  if (website) lines.push(`URL:${website}`)
  const adr = [c.street, c.city, c.region, c.postalCode, c.country].map((s) => escapeVText(s.trim()))
  if (adr.some(Boolean)) lines.push(`ADR;TYPE=WORK:;;${adr.join(';')}`)
  lines.push('END:VCARD')
  return ok(lines.join(CRLF))
}

export function buildEmail(c: EmailContent): PayloadResult {
  if (!c.to.trim()) return fail({ to: 'email.empty' })
  if (!isValidEmail(c.to)) return fail({ to: 'email.invalid' })
  const params: string[] = []
  if (c.subject.trim()) params.push(`subject=${encodeURIComponent(c.subject.trim())}`)
  if (c.body.trim()) params.push(`body=${encodeURIComponent(c.body.replace(/\r?\n/g, '\r\n'))}`)
  return ok(`mailto:${c.to.trim()}${params.length ? `?${params.join('&')}` : ''}`)
}

export function buildPhone(c: PhoneContent): PayloadResult {
  const e = validatePhone(c.phone)
  if (e) return fail({ phone: e })
  return ok(`tel:${normalizePhone(c.phone)}`)
}

export function buildSms(c: SmsContent): PayloadResult {
  const e = validatePhone(c.phone)
  if (e) return fail({ phone: e })
  // SMSTO is the format most widely recognized by iOS and Android camera apps.
  return ok(`SMSTO:${normalizePhone(c.phone)}:${c.message}`)
}

export function buildWhatsApp(c: WhatsAppContent): PayloadResult {
  const e = validatePhone(c.phone, { requireInternational: true })
  if (e) return fail({ phone: e })
  const digits = normalizePhone(c.phone).replace('+', '')
  const notes: MsgKey[] = []
  if (!c.phone.trim().startsWith('+') && !c.phone.trim().startsWith('00')) {
    notes.push('note.countryCode')
  }
  const text = c.message.trim() ? `?text=${encodeURIComponent(c.message)}` : ''
  return ok(`https://wa.me/${digits}${text}`, notes)
}

export function buildLocation(c: LocationContent): PayloadResult {
  const lat = parseCoordinate(c.latitude, 'lat')
  const lng = parseCoordinate(c.longitude, 'lng')
  const errors: Record<string, MsgKey> = {}
  if (lat.error) errors.latitude = lat.error
  if (lng.error) errors.longitude = lng.error
  if (Object.keys(errors).length) return fail(errors)
  const la = String(lat.value)
  const lo = String(lng.value)
  return ok(c.format === 'maps' ? `https://maps.google.com/?q=${la},${lo}` : `geo:${la},${lo}`)
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Local datetime-local value → UTC iCalendar timestamp (YYYYMMDDTHHMMSSZ). */
export function toIcsUtc(value: string): string | null {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
}

function toIcsDate(value: string, addDays = 0): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!m) return null
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + addDays))
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`
}

export function buildEvent(c: EventContent): PayloadResult {
  const errors: Record<string, MsgKey> = {}
  if (!c.title.trim()) errors.title = 'event.title'
  if (!c.start) errors.start = 'event.start'
  if (!c.end) errors.end = 'event.end'
  if (c.start && c.end) {
    const s = c.allDay ? c.start.slice(0, 10) : c.start
    const e = c.allDay ? c.end.slice(0, 10) : c.end
    if (c.allDay ? e < s : new Date(e) <= new Date(s)) {
      errors.end = c.allDay ? 'event.endBeforeStartDay' : 'event.endAfterStart'
    }
  }
  if (Object.keys(errors).length) return fail(errors)

  const lines = ['BEGIN:VEVENT', `SUMMARY:${escapeVText(c.title.trim())}`]
  if (c.allDay) {
    lines.push(`DTSTART;VALUE=DATE:${toIcsDate(c.start)}`, `DTEND;VALUE=DATE:${toIcsDate(c.end, 1)}`)
  } else {
    lines.push(`DTSTART:${toIcsUtc(c.start)}`, `DTEND:${toIcsUtc(c.end)}`)
  }
  if (c.location.trim()) lines.push(`LOCATION:${escapeVText(c.location.trim())}`)
  if (c.description.trim()) lines.push(`DESCRIPTION:${escapeVText(c.description.trim())}`)
  lines.push('END:VEVENT')
  return ok(lines.join(CRLF))
}

const builders: { [K in QrType]: (c: ContentMap[K]) => PayloadResult } = {
  url: buildUrl,
  text: buildText,
  wifi: buildWifi,
  vcard: buildVCard,
  email: buildEmail,
  phone: buildPhone,
  sms: buildSms,
  whatsapp: buildWhatsApp,
  location: buildLocation,
  event: buildEvent,
}

export function buildPayload<K extends QrType>(type: K, content: ContentMap[K]): PayloadResult {
  return builders[type](content)
}
