// Reusable, accessible form controls.
import { Info } from 'lucide-react'
import { useI18n } from '../../i18n'
import { useId, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export const inputClass =
  'w-full rounded-lg border border-line-strong bg-white px-3 py-2 text-[15px] text-ink placeholder:text-muted/70 transition-colors hover:border-[#B5C0CF] focus:border-sky-600 focus:outline-none focus:ring-[3px] focus:ring-sky/25 aria-[invalid=true]:border-danger aria-[invalid=true]:focus:ring-danger/20'

interface FieldShellProps {
  id: string
  label: string
  error?: string
  hint?: ReactNode
  optional?: boolean
  children: ReactNode
  aside?: ReactNode
}

export function FieldShell({ id, label, error, hint, optional, children, aside }: FieldShellProps) {
  const { t } = useI18n()
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-ink">
          {label}
          {optional && <span className="ms-1.5 font-normal text-muted">{t('f.optional')}</span>}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-msg`} role="alert" className="text-[13px] text-danger">{error}</p>
      ) : hint ? (
        <p id={`${id}-msg`} className="text-[13px] text-muted">{hint}</p>
      ) : null}
    </div>
  )
}

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  label: string
  value: string
  onValue: (v: string) => void
  error?: string
  hint?: ReactNode
  optional?: boolean
  aside?: ReactNode
}

export function TextField({ label, value, onValue, error, hint, optional, aside, id: idProp, className, ...rest }: TextFieldProps) {
  const auto = useId()
  const id = idProp ?? auto
  // Emails, links, phone numbers and coordinates are always left-to-right data.
  const ltrData = rest.type === 'url' || rest.type === 'email' || rest.type === 'tel' || rest.inputMode === 'decimal'
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional} aside={aside}>
      <input
        id={id}
        value={value}
        onChange={(e) => onValue(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        dir={ltrData ? 'ltr' : 'auto'}
        className={cx(inputClass, className)}
        {...rest}
      />
    </FieldShell>
  )
}

type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange' | 'value'> & {
  label: string
  value: string
  onValue: (v: string) => void
  error?: string
  hint?: ReactNode
  optional?: boolean
}

export function TextArea({ label, value, onValue, error, hint, optional, rows = 4, ...rest }: TextAreaProps) {
  const id = useId()
  return (
    <FieldShell id={id} label={label} error={error} hint={hint} optional={optional}>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onValue(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        dir="auto"
        className={cx(inputClass, 'resize-y leading-relaxed')}
        {...rest}
      />
    </FieldShell>
  )
}

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: { value: T; label: ReactNode; title?: string }[]
  onChange: (v: T) => void
  hideLabel?: boolean
  size?: 'sm' | 'md'
}

/** Radio group styled as a segmented control. Arrow keys move between options. */
export function Segmented<T extends string>({ label, value, options, onChange, hideLabel, size = 'md' }: SegmentedProps<T>) {
  const name = useId()
  return (
    <fieldset className="space-y-1.5">
      <legend className={hideLabel ? 'sr-only' : 'mb-1.5 text-[13px] font-semibold text-ink'}>{label}</legend>
      <div className="flex rounded-lg bg-[#EDF1F6] p-1">
        {options.map((o) => (
          <label
            key={o.value}
            title={o.title}
            className={cx(
              'relative flex-1 cursor-pointer select-none rounded-md text-center font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-600',
              size === 'sm' ? 'px-2 py-1 text-[12.5px]' : 'px-2.5 py-1.5 text-[13.5px]',
              value === o.value ? 'bg-white text-ink shadow-[0_1px_2px_rgba(13,21,36,0.12)]' : 'text-muted hover:text-ink',
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  hint?: string
}

export function Slider({ label, value, min, max, step = 1, onChange, format, hint }: SliderProps) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[13px] font-semibold text-ink">{label}</label>
        <output htmlFor={id} className="text-[13px] tabular-nums text-muted">{format ? format(value) : value}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        dir="ltr"
        className="range"
        style={{ ['--pct' as string]: `${pct}%` }}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint && <p id={`${id}-hint`} className="text-[12.5px] text-muted">{hint}</p>}
    </div>
  )
}

interface ToggleProps {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
  description?: ReactNode
  disabled?: boolean
}

export function Toggle({ label, checked, onChange, description, disabled }: ToggleProps) {
  const id = useId()
  return (
    <div className={cx('flex items-start justify-between gap-4', disabled && 'opacity-50')}>
      <div className="min-w-0">
        <label htmlFor={id} className="text-[13.5px] font-semibold text-ink">{label}</label>
        {description && <p id={`${id}-d`} className="mt-0.5 text-[12.5px] leading-snug text-muted">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-d` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          'relative mt-0.5 inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2',
          checked ? 'bg-ink' : 'bg-[#CBD3DF]',
        )}
      >
        <span className={cx('inline-block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[18px] rtl:-translate-x-[18px]' : 'translate-x-[2px] rtl:-translate-x-[2px]')} />
      </button>
    </div>
  )
}

/** Small info button that reveals a short explanation (hover, focus or tap). */
export function InfoTip({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <span className="relative inline-flex" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        className="rounded-full p-0.5 text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        <Info size={14} aria-hidden />
      </button>
      {open && (
        <span id={id} role="tooltip" className="absolute bottom-full end-0 z-30 mb-2 w-64 rounded-lg bg-ink px-3 py-2 text-[12.5px] font-normal leading-snug text-white shadow-lift">
          {children}
        </span>
      )}
    </span>
  )
}

export { cx }
