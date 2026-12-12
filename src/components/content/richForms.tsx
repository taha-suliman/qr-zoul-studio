// Forms for Wi-Fi, contact, location and event QR types.
import { Eye, EyeOff, LocateFixed } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '../../i18n'
import type { EventContent, LocationContent, VCardContent, WifiContent, WifiSecurity } from '../../lib/types'
import { Segmented, TextArea, TextField, Toggle } from '../ui/controls'
import type { FormProps } from './forms'

export function WifiForm({ value, onChange, errors }: FormProps<WifiContent>) {
  const { t } = useI18n()
  const [show, setShow] = useState(false)
  return (
    <div className="space-y-4">
      <TextField label={t('f.ssid')} name="ssid" placeholder={t('f.ssid.placeholder')} autoComplete="off" spellCheck={false} value={value.ssid} onValue={(ssid) => onChange({ ssid })} error={errors.ssid} />
      <Segmented<WifiSecurity>
        label={t('f.security')}
        value={value.security}
        onChange={(security) => onChange({ security })}
        options={[
          { value: 'WPA', label: t('f.security.wpa') },
          { value: 'WEP', label: t('f.security.wep') },
          { value: 'nopass', label: t('f.security.none') },
        ]}
      />
      {value.security !== 'nopass' && (
        <TextField
          label={t('f.password')}
          name="password"
          type={show ? 'text' : 'password'}
          autoComplete="off"
          spellCheck={false}
          value={value.password}
          onValue={(password) => onChange({ password })}
          error={errors.password}
          aside={
            <button type="button" onClick={() => setShow((s) => !s)} className="inline-flex items-center gap-1 rounded text-[12.5px] font-medium text-sky-700 hover:text-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600">
              {show ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
              {show ? t('f.hide') : t('f.show')}
            </button>
          }
        />
      )}
      <Toggle label={t('f.hidden')} description={t('f.hidden.desc')} checked={value.hidden} onChange={(hidden) => onChange({ hidden })} />
      <p className="rounded-lg bg-paper px-3 py-2.5 text-[12.5px] leading-snug text-muted">
        {t('f.wifi.warn')}
      </p>
    </div>
  )
}

export function VCardForm({ value, onChange, errors }: FormProps<VCardContent>) {
  const { t } = useI18n()
  const f = (key: keyof VCardContent) => ({
    name: key,
    value: value[key],
    onValue: (v: string) => onChange({ [key]: v } as Partial<VCardContent>),
    error: errors[key],
  })
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <TextField label={t('f.firstName')} autoComplete="given-name" {...f('firstName')} />
        <TextField label={t('f.lastName')} autoComplete="family-name" {...f('lastName')} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <TextField label={t('f.org')} optional autoComplete="organization" {...f('organization')} />
        <TextField label={t('f.jobTitle')} optional autoComplete="organization-title" {...f('title')} />
      </div>
      <TextField label={t('f.phone.short')} optional type="tel" inputMode="tel" autoComplete="tel" placeholder="+20 100 123 4567" {...f('phone')} />
      <TextField label={t('f.email')} optional type="email" inputMode="email" autoComplete="email" {...f('email')} />
      <TextField label={t('f.website')} optional type="url" inputMode="url" autoComplete="url" placeholder="example.com" spellCheck={false} {...f('website')} />
      <fieldset className="space-y-3 border-t border-line pt-4">
        <legend className="sr-only">{t('f.address')}</legend>
        <p className="text-[13px] font-semibold text-ink">{t('f.address')} <span className="font-normal text-muted">{t('f.optional')}</span></p>
        <TextField label={t('f.street')} autoComplete="street-address" {...f('street')} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label={t('f.city')} autoComplete="address-level2" {...f('city')} />
          <TextField label={t('f.region')} autoComplete="address-level1" {...f('region')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <TextField label={t('f.postal')} autoComplete="postal-code" {...f('postalCode')} />
          <TextField label={t('f.country')} autoComplete="country-name" {...f('country')} />
        </div>
      </fieldset>
    </div>
  )
}

export function LocationForm({ value, onChange, errors }: FormProps<LocationContent>) {
  const { t } = useI18n()
  const [status, setStatus] = useState<string | null>(null)
  const locate = () => {
    if (!('geolocation' in navigator)) {
      setStatus(t('f.locate.none'))
      return
    }
    setStatus(t('f.locate.busy'))
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({ latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) })
        setStatus(t('f.locate.ok'))
      },
      () => setStatus(t('f.locate.denied')),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <TextField label={t('f.lat')} name="latitude" inputMode="decimal" placeholder="30.0444" value={value.latitude} onValue={(latitude) => onChange({ latitude })} error={errors.latitude} />
        <TextField label={t('f.lng')} name="longitude" inputMode="decimal" placeholder="31.2357" value={value.longitude} onValue={(longitude) => onChange({ longitude })} error={errors.longitude} />
      </div>
      <button type="button" onClick={locate} className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-white px-3 py-2 text-[13.5px] font-semibold text-ink hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600">
        <LocateFixed size={16} aria-hidden /> {t('f.locate')}
      </button>
      {status && <p role="status" className="text-[13px] text-muted">{status}</p>}
      <Segmented<LocationContent['format']>
        label={t('f.linkFormat')}
        value={value.format}
        onChange={(format) => onChange({ format })}
        options={[
          { value: 'geo', label: t('f.geo') },
          { value: 'maps', label: t('f.gmaps') },
        ]}
      />
      <p className="text-[12.5px] leading-snug text-muted">
        {t('f.loc.hint')}
      </p>
    </div>
  )
}

export function EventForm({ value, onChange, errors }: FormProps<EventContent>) {
  const { t } = useI18n()
  const type = value.allDay ? 'date' : 'datetime-local'
  const v = (s: string) => (value.allDay ? s.slice(0, 10) : s.length === 10 ? `${s}T09:00` : s)
  return (
    <div className="space-y-4">
      <TextField label={t('f.event.title')} name="title" placeholder={t('f.event.titlePh')} value={value.title} onValue={(title) => onChange({ title })} error={errors.title} />
      <TextField label={t('f.event.location')} name="location" optional placeholder={t('f.event.locationPh')} value={value.location} onValue={(location) => onChange({ location })} />
      <Toggle
        label={t('f.event.allDay')}
        checked={value.allDay}
        onChange={(allDay) =>
          onChange(
            allDay
              ? { allDay }
              : {
                  allDay,
                  start: value.start.length === 10 ? `${value.start}T09:00` : value.start,
                  end: value.end.length === 10 ? `${value.end}T10:00` : value.end,
                },
          )
        }
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <TextField label={t('f.event.starts')} name="start" type={type} value={v(value.start)} onValue={(start) => onChange({ start })} error={errors.start} />
        <TextField label={t('f.event.ends')} name="end" type={type} value={v(value.end)} onValue={(end) => onChange({ end })} error={errors.end} />
      </div>
      <TextArea label={t('f.event.desc')} name="description" optional rows={3} value={value.description} onValue={(description) => onChange({ description })} />
      <p className="text-[12.5px] leading-snug text-muted">{t('f.event.utc')}</p>
    </div>
  )
}
