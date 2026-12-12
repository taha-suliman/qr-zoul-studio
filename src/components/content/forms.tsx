// Input forms for the simpler QR types.
import type {
  EmailContent, PhoneContent, SmsContent, TextContent, UrlContent, WhatsAppContent,
} from '../../lib/types'
import { useI18n } from '../../i18n'
import { byteLength } from '../../lib/validation'
import { TextArea, TextField } from '../ui/controls'

export interface FormProps<T> {
  value: T
  onChange: (patch: Partial<T>) => void
  errors: Record<string, string>
}

export function UrlForm({ value, onChange, errors }: FormProps<UrlContent>) {
  const { t } = useI18n()
  return (
    <TextField
      label={t('f.url')}
      name="url"
      type="url"
      inputMode="url"
      autoComplete="url"
      placeholder="https://example.com"
      value={value.url}
      onValue={(url) => onChange({ url })}
      error={errors.url}
      hint={t('f.url.hint')}
      autoCapitalize="off"
      spellCheck={false}
    />
  )
}

export function TextForm({ value, onChange, errors }: FormProps<TextContent>) {
  const { t } = useI18n()
  const bytes = byteLength(value.text)
  return (
    <TextArea
      label={t('f.text')}
      name="text"
      rows={7}
      placeholder={t('f.text.placeholder')}
      value={value.text}
      onValue={(text) => onChange({ text })}
      error={errors.text}
      hint={t('f.text.hint', { bytes: bytes.toLocaleString('en-US') })}
    />
  )
}

export function EmailForm({ value, onChange, errors }: FormProps<EmailContent>) {
  const { t } = useI18n()
  return (
    <div className="space-y-4">
      <TextField label={t('f.email.to')} name="to" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" value={value.to} onValue={(to) => onChange({ to })} error={errors.to} />
      <TextField label={t('f.subject')} name="subject" optional value={value.subject} onValue={(subject) => onChange({ subject })} />
      <TextArea label={t('f.message')} name="body" optional rows={4} value={value.body} onValue={(body) => onChange({ body })} />
    </div>
  )
}

export function PhoneForm({ value, onChange, errors }: FormProps<PhoneContent>) {
  const { t } = useI18n()
  return (
    <TextField label={t('f.phone')} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+1 555 010 9999" value={value.phone} onValue={(phone) => onChange({ phone })} error={errors.phone} hint={t('f.phone.hint')} />
  )
}

export function SmsForm({ value, onChange, errors }: FormProps<SmsContent>) {
  const { t } = useI18n()
  return (
    <div className="space-y-4">
      <TextField label={t('f.phone')} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+1 555 010 9999" value={value.phone} onValue={(phone) => onChange({ phone })} error={errors.phone} hint={t('f.phone.hint')} />
      <TextArea label={t('f.message')} name="message" optional rows={4} placeholder={t('f.sms.placeholder')} value={value.message} onValue={(message) => onChange({ message })} />
    </div>
  )
}

export function WhatsAppForm({ value, onChange, errors }: FormProps<WhatsAppContent>) {
  const { t } = useI18n()
  return (
    <div className="space-y-4">
      <TextField label={t('f.wa.number')} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+20 100 123 4567" value={value.phone} onValue={(phone) => onChange({ phone })} error={errors.phone} hint={t('f.wa.hint')} />
      <TextArea label={t('f.message')} name="message" optional rows={4} placeholder={t('f.wa.placeholder')} value={value.message} onValue={(message) => onChange({ message })} />
    </div>
  )
}
