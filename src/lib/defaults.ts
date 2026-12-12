import type { ContentState, DesignConfig, FrameConfig } from './types'

export const DEFAULT_FRAME: FrameConfig = {
  style: 'none',
  text: 'Scan me',
  textPosition: 'bottom',
  color: '#0D1524',
  background: '#FFFFFF',
  textColor: '#FFFFFF',
  radius: 48,
  padding: 56,
  borderWidth: 16,
}

export const DEFAULT_DESIGN: DesignConfig = {
  dots: 'rounded',
  cornerSquare: 'extra-rounded',
  cornerDot: 'dot',
  colors: {
    mode: 'solid',
    foreground: '#0D1524',
    gradient: { kind: 'linear', rotation: 45, from: '#0B6FA8', to: '#0D1524' },
    background: '#FFFFFF',
    transparent: false,
    customCorners: false,
    cornerSquare: '#0B6FA8',
    cornerDot: '#0D1524',
  },
  logo: {
    src: null,
    name: '',
    enabled: true,
    size: 0.3,
    margin: 8,
    background: 'transparent',
    hideDots: true,
  },
  frame: DEFAULT_FRAME,
  errorLevel: 'M',
  quietZone: 3,
  size: 1024,
}

/** Starting dates for the event form: next full hour, lasting one hour. */
function defaultEventTimes(): { start: string; end: string } {
  const d = new Date()
  d.setMinutes(0, 0, 0)
  d.setHours(d.getHours() + 1)
  const fmt = (x: Date) => {
    const p = (n: number) => String(n).padStart(2, '0')
    return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${p(x.getHours())}:${p(x.getMinutes())}`
  }
  const end = new Date(d.getTime() + 60 * 60 * 1000)
  return { start: fmt(d), end: fmt(end) }
}

export function createDefaultContent(): ContentState {
  const t = defaultEventTimes()
  return {
    url: { url: 'https://zoulcode.com' },
    text: { text: '' },
    wifi: { ssid: '', password: '', security: 'WPA', hidden: false },
    vcard: {
      firstName: '', lastName: '', organization: '', title: '', phone: '', email: '', website: '',
      street: '', city: '', region: '', postalCode: '', country: '',
    },
    email: { to: '', subject: '', body: '' },
    phone: { phone: '' },
    sms: { phone: '', message: '' },
    whatsapp: { phone: '', message: '' },
    location: { latitude: '', longitude: '', format: 'geo' },
    event: { title: '', description: '', location: '', start: t.start, end: t.end, allDay: false },
  }
}
