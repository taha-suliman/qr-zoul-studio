import {
  CalendarDays, Contact, Globe, Mail, MapPin, MessageCircle, MessageSquareText, Phone, Type, Wifi, type LucideIcon,
} from 'lucide-react'
import { useState, type FocusEvent } from 'react'
import { useI18n } from '../../i18n'
import { QR_TYPES } from '../../lib/qrTypes'
import type { MsgKey } from '../../i18n/keys'
import type { ContentMap, PayloadResult, QrType } from '../../lib/types'
import type { Studio } from '../../state/studio'
import { cx } from '../ui/controls'
import { EmailForm, PhoneForm, SmsForm, TextForm, UrlForm, WhatsAppForm } from './forms'
import { EventForm, LocationForm, VCardForm, WifiForm } from './richForms'

export const TYPE_ICONS: Record<QrType, LucideIcon> = {
  url: Globe, text: Type, wifi: Wifi, vcard: Contact, email: Mail,
  phone: Phone, sms: MessageSquareText, whatsapp: MessageCircle, location: MapPin, event: CalendarDays,
}

interface Props {
  studio: Studio
}

export function TypePicker({ value, onChange }: { value: QrType; onChange: (t: QrType) => void }) {
  const { t } = useI18n()
  return (
    <div role="radiogroup" aria-label={t('type.group')} className="grid grid-cols-5 gap-1.5 lg:grid-cols-5">
      {QR_TYPES.map(({ type }) => {
        const label = t(`type.${type}.label`)
        const description = t(`type.${type}.desc`)
        const Icon = TYPE_ICONS[type]
        const active = value === type
        return (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={active}
            title={description}
            onClick={() => onChange(type)}
            className={cx(
              'group flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-[11.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600',
              active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-muted hover:border-line-strong hover:text-ink',
            )}
          >
            <Icon size={18} strokeWidth={1.9} aria-hidden className={active ? 'text-sky' : ''} />
            <span className="leading-none">{label}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Shows an error only after the user has left the field, so empty forms stay calm. */
function useTouched(type: QrType) {
  const [touched, setTouched] = useState<Record<string, true>>({})
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    const name = (e.target as HTMLInputElement).name
    if (name && !touched[`${type}.${name}`]) setTouched((t) => ({ ...t, [`${type}.${name}`]: true }))
  }
  const filter = (errors: Record<string, string>, content: object) =>
    Object.fromEntries(
      Object.entries(errors).filter(([k]) => touched[`${type}.${k}`] || String((content as Record<string, unknown>)[k] ?? '') !== ''),
    )
  return { onBlur, filter }
}

export function ContentForm({ studio, payload }: Props & { payload: PayloadResult }) {
  const { t, msg } = useI18n()
  const { state, setContent } = studio
  const type = state.type
  const { onBlur, filter } = useTouched(type)
  const errors = Object.fromEntries(Object.entries(filter(payload.errors, state.content[type])).map(([k, v]) => [k, msg(v as MsgKey)]))

  const props = <K extends QrType>(k: K) => ({
    value: state.content[k],
    onChange: (patch: Partial<ContentMap[K]>) => setContent(k, patch),
    errors,
  })

  return (
    <div onBlur={onBlur} key={type} className="animate-fade">
      {type === 'url' && <UrlForm {...props('url')} />}
      {type === 'text' && <TextForm {...props('text')} />}
      {type === 'wifi' && <WifiForm {...props('wifi')} />}
      {type === 'vcard' && <VCardForm {...props('vcard')} />}
      {type === 'email' && <EmailForm {...props('email')} />}
      {type === 'phone' && <PhoneForm {...props('phone')} />}
      {type === 'sms' && <SmsForm {...props('sms')} />}
      {type === 'whatsapp' && <WhatsAppForm {...props('whatsapp')} />}
      {type === 'location' && <LocationForm {...props('location')} />}
      {type === 'event' && <EventForm {...props('event')} />}
      {payload.notes.length > 0 && !Object.keys(payload.errors).length && (
        <ul className="mt-3 space-y-1">
          {payload.notes.map((n) => (
            <li key={n} className="text-[12.5px] text-muted">{t(n)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
