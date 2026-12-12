import { describe, expect, it } from 'vitest'
import {
  buildEmail, buildEvent, buildLocation, buildPhone, buildSms, buildText, buildUrl,
  buildVCard, buildWhatsApp, buildWifi, escapeWifi,
} from './payloads'
import { assessContrast, contrastRatio, normalizeHex } from './color'
import { DEFAULT_DESIGN } from './defaults'
import { normalizeUrl } from './validation'
import { buildFilename } from './export'
import { getModuleCount, toUtf8BinaryString, QrCapacityError } from './qr'
import { escapeXml } from './frame'

describe('URL', () => {
  it('accepts http and https', () => {
    expect(buildUrl({ url: 'https://zoulcode.com' }).payload).toBe('https://zoulcode.com')
    expect(buildUrl({ url: 'http://example.org/a?b=1' }).payload).toBe('http://example.org/a?b=1')
  })
  it('adds https when missing', () => {
    const r = buildUrl({ url: 'zoulcode.com/tools' })
    expect(r.payload).toBe('https://zoulcode.com/tools')
    expect(r.notes.length).toBe(1)
  })
  it('rejects bad input', () => {
    expect(buildUrl({ url: '' }).errors.url).toBeTruthy()
    expect(buildUrl({ url: 'javascript:alert(1)' }).errors.url).toBe('url.scheme')
    expect(buildUrl({ url: 'ftp://x.com' }).errors.url).toBeTruthy()
    expect(buildUrl({ url: 'not a url' }).errors.url).toBeTruthy()
    expect(buildUrl({ url: 'localhostish' }).errors.url).toBeTruthy()
    expect(normalizeUrl('https://192.168.1.1').url).toBe('https://192.168.1.1')
  })
})

describe('Text', () => {
  it('keeps multi-line unicode', () => {
    expect(buildText({ text: 'مرحبا\n世界 🎉' }).payload).toBe('مرحبا\n世界 🎉')
    expect(buildText({ text: '   ' }).errors.text).toBeTruthy()
  })
})

describe('Wi-Fi', () => {
  it('builds WPA payload with escaping', () => {
    const r = buildWifi({ ssid: 'Cafe;Net', password: 'p:ss,w"rd\\', security: 'WPA', hidden: false })
    expect(r.payload).toBe('WIFI:T:WPA;S:Cafe\\;Net;P:p\\:ss\\,w\\"rd\\\\;;')
  })
  it('handles open + hidden networks', () => {
    expect(buildWifi({ ssid: 'Guest', password: 'ignored', security: 'nopass', hidden: true }).payload).toBe('WIFI:T:nopass;S:Guest;H:true;;')
  })
  it('validates passwords', () => {
    expect(buildWifi({ ssid: 'A', password: 'short', security: 'WPA', hidden: false }).errors.password).toBeTruthy()
    expect(buildWifi({ ssid: 'A', password: 'abcde', security: 'WEP', hidden: false }).payload).toContain('T:WEP')
    expect(escapeWifi('a;b')).toBe('a\\;b')
  })
})

describe('vCard', () => {
  it('builds a valid vCard 3.0', () => {
    const r = buildVCard({
      firstName: 'Ahmed', lastName: 'Zoul', organization: 'ZoulCode, Inc', title: 'Engineer',
      phone: '+20 100 123 4567', email: 'hi@example.com', website: 'example.com',
      street: '1 Nile St', city: 'Cairo', region: '', postalCode: '11511', country: 'Egypt',
    })
    const lines = r.payload.split('\r\n')
    expect(lines[0]).toBe('BEGIN:VCARD')
    expect(lines[1]).toBe('VERSION:3.0')
    expect(lines).toContain('N:Zoul;Ahmed;;;')
    expect(lines).toContain('FN:Ahmed Zoul')
    expect(lines).toContain('ORG:ZoulCode\\, Inc')
    expect(lines).toContain('TEL;TYPE=CELL:+201001234567')
    expect(lines).toContain('URL:https://example.com')
    expect(lines).toContain('ADR;TYPE=WORK:;;1 Nile St;Cairo;;11511;Egypt')
    expect(lines.at(-1)).toBe('END:VCARD')
  })
  it('requires a name or organization', () => {
    expect(buildVCard({ firstName: '', lastName: '', organization: '', title: '', phone: '', email: '', website: '', street: '', city: '', region: '', postalCode: '', country: '' }).errors.firstName).toBeTruthy()
  })
})

describe('Email / Phone / SMS / WhatsApp', () => {
  it('builds mailto', () => {
    expect(buildEmail({ to: 'a@b.co', subject: 'Hi there', body: 'Line 1\nLine 2' }).payload).toBe('mailto:a@b.co?subject=Hi%20there&body=Line%201%0D%0ALine%202')
    expect(buildEmail({ to: 'nope', subject: '', body: '' }).errors.to).toBeTruthy()
  })
  it('builds tel and SMSTO', () => {
    expect(buildPhone({ phone: '+1 (555) 010-9999' }).payload).toBe('tel:+15550109999')
    expect(buildPhone({ phone: '0020 100 000 0000' }).payload).toBe('tel:+201000000000')
    expect(buildSms({ phone: '+15550109999', message: 'Hello!' }).payload).toBe('SMSTO:+15550109999:Hello!')
    expect(buildPhone({ phone: 'abc' }).errors.phone).toBeTruthy()
  })
  it('builds wa.me links', () => {
    expect(buildWhatsApp({ phone: '+20 100 123 4567', message: 'Hi & welcome' }).payload).toBe('https://wa.me/201001234567?text=Hi%20%26%20welcome')
    expect(buildWhatsApp({ phone: '+201001234567', message: '' }).payload).toBe('https://wa.me/201001234567')
  })
})

describe('Location', () => {
  it('builds geo and maps payloads', () => {
    expect(buildLocation({ latitude: '30.0444', longitude: '31.2357', format: 'geo' }).payload).toBe('geo:30.0444,31.2357')
    expect(buildLocation({ latitude: '30.0444', longitude: '31.2357', format: 'maps' }).payload).toBe('https://maps.google.com/?q=30.0444,31.2357')
    expect(buildLocation({ latitude: '91', longitude: '0', format: 'geo' }).errors.latitude).toBeTruthy()
    expect(buildLocation({ latitude: '1', longitude: '-181', format: 'geo' }).errors.longitude).toBeTruthy()
  })
})

describe('Event', () => {
  it('builds a VEVENT in UTC', () => {
    const r = buildEvent({ title: 'Launch; party', description: 'Bring, friends', location: 'Cairo', start: '2026-12-20T18:00', end: '2026-12-20T21:30', allDay: false })
    const lines = r.payload.split('\r\n')
    expect(lines[0]).toBe('BEGIN:VEVENT')
    expect(lines).toContain('SUMMARY:Launch\\; party')
    expect(lines.find((l) => l.startsWith('DTSTART:'))).toMatch(/^DTSTART:\d{8}T\d{6}Z$/)
    expect(lines).toContain('DESCRIPTION:Bring\\, friends')
    expect(lines.at(-1)).toBe('END:VEVENT')
  })
  it('handles all-day events with exclusive end', () => {
    const r = buildEvent({ title: 'Trip', description: '', location: '', start: '2026-12-30T00:00', end: '2026-12-31T00:00', allDay: true })
    expect(r.payload).toContain('DTSTART;VALUE=DATE:20261230')
    expect(r.payload).toContain('DTEND;VALUE=DATE:20270101')
  })
  it('rejects end before start', () => {
    expect(buildEvent({ title: 'X', description: '', location: '', start: '2026-12-20T18:00', end: '2026-12-20T17:00', allDay: false }).errors.end).toBeTruthy()
  })
})

describe('Colors & helpers', () => {
  it('parses hex and computes contrast', () => {
    expect(normalizeHex('fff')).toBe('#FFFFFF')
    expect(normalizeHex('#12345g')).toBeNull()
    expect(Math.round(contrastRatio('#000000', '#FFFFFF'))).toBe(21)
  })
  it('flags inverted and low-contrast designs', () => {
    expect(assessContrast(DEFAULT_DESIGN.colors).level).toBe('good')
    expect(assessContrast({ ...DEFAULT_DESIGN.colors, foreground: '#FFFFFF', background: '#000000' }).inverted).toBe(true)
    expect(assessContrast({ ...DEFAULT_DESIGN.colors, foreground: '#BBBBBB' }).level).toBe('bad')
  })
  it('encodes UTF-8 and reports capacity', () => {
    expect(toUtf8BinaryString('é')).toBe('Ã©')
    expect(getModuleCount('HELLO', 'M')).toBe(21)
    expect(() => getModuleCount('x'.repeat(3000), 'H')).toThrow(QrCapacityError)
  })
  it('builds filenames and escapes XML', () => {
    expect(buildFilename('url', 'https://www.ZoulCode.com/', 'png', 1024)).toBe('qr-url-zoulcode-com-1024px.png')
    expect(buildFilename('wifi', 'Home', 'jpeg', 512)).toBe('qr-wifi-home-512px.jpg')
    expect(buildFilename('text', '', 'svg', 1)).toBe('qr-text.svg')
    expect(escapeXml('<a & "b">')).toBe('&lt;a &amp; &quot;b&quot;&gt;')
  })
})

import { mergeShapes } from './svgMerge'
describe('SVG shape merging', () => {
  it('merges rects, circles and rotated paths into one path', () => {
    const r = mergeShapes('<rect x="0" y="0" width="10" height="10" transform="rotate(0,5,5)"/><circle cx="20" cy="5" r="5"/><path d="M 30 0v 10h 10v -5a 5 5, 0, 0, 0, -5 -5" transform="rotate(90,35,5)"/>')!
    expect(r.evenOdd).toBe(false)
    expect(r.d.startsWith('M0 0L10 0L10 10L0 10Z')).toBe(true)
    expect(r.d).toContain('M15 5A5 5 0 1 0 25 5')
    // rotate(90) about (35,5): (30,0) -> (40,0)
    expect(r.d).toContain('M40 0L30 0')
  })
  it('keeps even-odd rings and rejects unknown content', () => {
    expect(mergeShapes('<path clip-rule="evenodd" d="M0 0h10v10h-10zM2 2h6v6h-6z"/>')!.evenOdd).toBe(true)
    expect(mergeShapes('<image href="x"/>')).toBeNull()
  })
})
