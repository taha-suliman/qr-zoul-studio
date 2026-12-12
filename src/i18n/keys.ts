// Message keys returned by framework-free logic (validation, rendering, export).
// The UI turns them into text in the active language.
export type MsgKey =
  | 'url.empty' | 'url.spaces' | 'url.scheme' | 'url.domain' | 'url.invalid'
  | 'phone.empty' | 'phone.chars' | 'phone.length' | 'phone.country'
  | 'lat.empty' | 'lng.empty' | 'coord.format' | 'lat.range' | 'lng.range'
  | 'text.empty'
  | 'wifi.ssid' | 'wifi.password' | 'wifi.wpaLength' | 'wifi.wepLength'
  | 'vcard.name'
  | 'email.empty' | 'email.invalid'
  | 'event.title' | 'event.start' | 'event.end' | 'event.endBeforeStartDay' | 'event.endAfterStart'
  | 'note.httpsAdded' | 'note.countryCode'
  | 'contrast.invertedTransparent' | 'contrast.inverted' | 'contrast.low' | 'contrast.borderline'
  | 'qr.capacity' | 'qr.failed'
  | 'logo.type' | 'logo.size' | 'logo.empty' | 'logo.invalid' | 'logo.unreadable' | 'logo.browser' | 'logo.failed'
  | 'export.canvas' | 'export.encode' | 'export.unsupported' | 'export.failed'

/** An error whose message is a MsgKey (plus optional parameters). */
export class KeyedError extends Error {
  key: MsgKey
  params: Record<string, string>
  constructor(key: MsgKey, params: Record<string, string> = {}) {
    super(key)
    this.name = 'KeyedError'
    this.key = key
    this.params = params
  }
}
