import type { QrType } from './types'

export const QR_TYPES: { type: QrType }[] = [
  { type: 'url' }, { type: 'text' }, { type: 'wifi' }, { type: 'vcard' }, { type: 'email' },
  { type: 'phone' }, { type: 'sms' }, { type: 'whatsapp' }, { type: 'location' }, { type: 'event' },
]

/** A short human hint used in default filenames. */
export function filenameHint(type: QrType, content: Record<string, unknown>): string {
  const c = content as Record<string, string>
  switch (type) {
    case 'url': return c.url ?? ''
    case 'wifi': return c.ssid ?? ''
    case 'vcard': return [c.firstName, c.lastName].filter(Boolean).join(' ') || c.organization || ''
    case 'email': return (c.to ?? '').split('@')[0]
    case 'event': return c.title ?? ''
    case 'text': return (c.text ?? '').split('\n')[0].slice(0, 24)
    default: return ''
  }
}
