// Shared types for QR content and design configuration.
import type { MsgKey } from '../i18n/keys'

export type QrType =
  | 'url'
  | 'text'
  | 'wifi'
  | 'vcard'
  | 'email'
  | 'phone'
  | 'sms'
  | 'whatsapp'
  | 'location'
  | 'event'

export interface UrlContent { url: string }
export interface TextContent { text: string }
export type WifiSecurity = 'WPA' | 'WEP' | 'nopass'
export interface WifiContent { ssid: string; password: string; security: WifiSecurity; hidden: boolean }
export interface VCardContent {
  firstName: string
  lastName: string
  organization: string
  title: string
  phone: string
  email: string
  website: string
  street: string
  city: string
  region: string
  postalCode: string
  country: string
}
export interface EmailContent { to: string; subject: string; body: string }
export interface PhoneContent { phone: string }
export interface SmsContent { phone: string; message: string }
export interface WhatsAppContent { phone: string; message: string }
export type LocationFormat = 'geo' | 'maps'
export interface LocationContent { latitude: string; longitude: string; format: LocationFormat }
export interface EventContent {
  title: string
  description: string
  location: string
  start: string // datetime-local value: YYYY-MM-DDTHH:mm
  end: string
  allDay: boolean
}

export interface ContentMap {
  url: UrlContent
  text: TextContent
  wifi: WifiContent
  vcard: VCardContent
  email: EmailContent
  phone: PhoneContent
  sms: SmsContent
  whatsapp: WhatsAppContent
  location: LocationContent
  event: EventContent
}

export type ContentState = { [K in QrType]: ContentMap[K] }

/** Result of turning a form into a QR payload. */
export interface PayloadResult {
  payload: string
  /** Field-level errors that block generation (message keys). */
  errors: Record<string, MsgKey>
  /** Non-blocking hints (message keys). */
  notes: MsgKey[]
}

// ---------- Design ----------

export type DotStyle = 'square' | 'rounded' | 'dots' | 'classy' | 'classy-rounded' | 'extra-rounded'
export type CornerSquareStyle = 'square' | 'dot' | 'extra-rounded'
export type CornerDotStyle = 'square' | 'dot'
export type GradientKind = 'linear' | 'radial'
export type ErrorLevel = 'L' | 'M' | 'Q' | 'H'

export interface GradientConfig {
  kind: GradientKind
  rotation: number // degrees
  from: string
  to: string
}

export interface ColorConfig {
  mode: 'solid' | 'gradient'
  foreground: string
  gradient: GradientConfig
  background: string
  transparent: boolean
  customCorners: boolean
  cornerSquare: string
  cornerDot: string
}

export type LogoBackground = 'transparent' | 'white'

export interface LogoConfig {
  /** Processed, locally generated data URL. Never leaves the browser. */
  src: string | null
  name: string
  enabled: boolean
  size: number // 0.15 – 0.4 of QR width
  margin: number // in internal units (QR size = 1000)
  background: LogoBackground
  hideDots: boolean
}

export type FrameStyle = 'none' | 'border' | 'rounded' | 'banner'
export type FrameTextPosition = 'bottom' | 'top'

export interface FrameConfig {
  style: FrameStyle
  text: string
  textPosition: FrameTextPosition
  color: string
  background: string
  textColor: string
  radius: number // 0 – 60 (internal units, QR size = 1000)
  padding: number // 0 – 120
  borderWidth: number // 4 – 40
}

export interface DesignConfig {
  dots: DotStyle
  cornerSquare: CornerSquareStyle
  cornerDot: CornerDotStyle
  colors: ColorConfig
  logo: LogoConfig
  frame: FrameConfig
  errorLevel: ErrorLevel
  quietZone: number // modules
  size: number // output px for the QR image (base dimension)
}

export type ExportFormat = 'png' | 'svg' | 'jpeg' | 'webp'

export interface ExportOptions {
  format: ExportFormat
  scale: number
  includeFrame: boolean
}
