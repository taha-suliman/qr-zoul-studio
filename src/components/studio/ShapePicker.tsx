// Visual pickers for module, corner-square and corner-dot styles.
import { useI18n } from '../../i18n'
import type { DictKey } from '../../i18n/en'
import type { CornerDotStyle, CornerSquareStyle, DotStyle } from '../../lib/types'
import { cx } from '../ui/controls'

interface Option<T extends string> {
  value: T
  label: DictKey
  glyph: React.ReactNode
}

function ShapeGrid<T extends string>({ label, value, options, onChange, cols }: {
  label: DictKey
  value: T
  options: Option<T>[]
  onChange: (v: T) => void
  cols: number
}) {
  const { t } = useI18n()
  return (
    <fieldset>
      <legend className="mb-2 text-[13px] font-semibold text-ink">{t(label)}</legend>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {options.map((o) => (
          <label
            key={o.value}
            className={cx(
              'flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border px-1 pb-1.5 pt-2.5 text-[11.5px] font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sky-600',
              value === o.value ? 'border-ink bg-white text-ink shadow-[0_0_0_1px_#0D1524]' : 'border-line bg-white text-muted hover:border-line-strong hover:text-ink',
            )}
          >
            <input type="radio" className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} name={label} />
            <svg viewBox="0 0 30 30" width="30" height="30" aria-hidden className="text-ink">{o.glyph}</svg>
            <span className="text-center leading-tight">{t(o.label)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

// Glyphs are 3×3 patterns of modules drawn in each style (icons only).
const P = [[0, 0], [1, 0], [0, 1], [2, 1], [1, 2], [2, 2]]
const cell = 9
const off = 1.5
const at = (i: number) => off + i * cell

const dotGlyph: Record<DotStyle, React.ReactNode> = {
  square: P.map(([x, y]) => <rect key={`${x}${y}`} x={at(x)} y={at(y)} width={cell} height={cell} fill="currentColor" />),
  dots: P.map(([x, y]) => <circle key={`${x}${y}`} cx={at(x) + cell / 2} cy={at(y) + cell / 2} r={cell / 2 - 0.4} fill="currentColor" />),
  rounded: P.map(([x, y]) => <rect key={`${x}${y}`} x={at(x)} y={at(y)} width={cell} height={cell} rx={2.6} fill="currentColor" />),
  'extra-rounded': P.map(([x, y]) => <rect key={`${x}${y}`} x={at(x)} y={at(y)} width={cell} height={cell} rx={4} fill="currentColor" />),
  classy: P.map(([x, y]) => <path key={`${x}${y}`} d={`M${at(x)} ${at(y)}h${cell * 0.55}a${cell * 0.45} ${cell * 0.45} 0 0 1 ${cell * 0.45} ${cell * 0.45}v${cell * 0.55}h-${cell * 0.55}a${cell * 0.45} ${cell * 0.45} 0 0 1 -${cell * 0.45} -${cell * 0.45}z`} fill="currentColor" />),
  'classy-rounded': P.map(([x, y]) => <path key={`${x}${y}`} d={`M${at(x) + 2} ${at(y)}h${cell * 0.35}a${cell * 0.55} ${cell * 0.55} 0 0 1 ${cell * 0.55} ${cell * 0.55}v${cell * 0.45}h-${cell * 0.6}a${cell * 0.5} ${cell * 0.5} 0 0 1 -${cell * 0.5} -${cell * 0.5}v-2a2 2 0 0 1 2 -2z`} fill="currentColor" />),
}

export const DOT_OPTIONS: Option<DotStyle>[] = [
  { value: 'square', label: 'dot.square', glyph: dotGlyph.square },
  { value: 'rounded', label: 'dot.rounded', glyph: dotGlyph.rounded },
  { value: 'dots', label: 'dot.dots', glyph: dotGlyph.dots },
  { value: 'classy', label: 'dot.classy', glyph: dotGlyph.classy },
  { value: 'classy-rounded', label: 'dot.classyRounded', glyph: dotGlyph['classy-rounded'] },
  { value: 'extra-rounded', label: 'dot.extraRounded', glyph: dotGlyph['extra-rounded'] },
]

const ring = (rx: number) => (
  <>
    <rect x={3} y={3} width={24} height={24} rx={rx} fill="none" stroke="currentColor" strokeWidth={3.4} />
    <rect x={10} y={10} width={10} height={10} rx={rx ? 2.5 : 0} fill="currentColor" opacity={0.25} />
  </>
)

export const CORNER_SQUARE_OPTIONS: Option<CornerSquareStyle>[] = [
  { value: 'square', label: 'cs.square', glyph: ring(0) },
  { value: 'extra-rounded', label: 'cs.rounded', glyph: ring(7) },
  { value: 'dot', label: 'cs.circle', glyph: ring(12) },
]

const inner = (round: boolean) => (
  <>
    <rect x={3} y={3} width={24} height={24} rx={4} fill="none" stroke="currentColor" strokeWidth={2} opacity={0.25} />
    {round ? <circle cx={15} cy={15} r={6.5} fill="currentColor" /> : <rect x={8.5} y={8.5} width={13} height={13} fill="currentColor" />}
  </>
)

export const CORNER_DOT_OPTIONS: Option<CornerDotStyle>[] = [
  { value: 'square', label: 'cd.square', glyph: inner(false) },
  { value: 'dot', label: 'cd.dot', glyph: inner(true) },
]

export function DotPicker(p: { value: DotStyle; onChange: (v: DotStyle) => void }) {
  return <ShapeGrid label="shape.modules" options={DOT_OPTIONS} cols={3} {...p} />
}
export function CornerSquarePicker(p: { value: CornerSquareStyle; onChange: (v: CornerSquareStyle) => void }) {
  return <ShapeGrid label="shape.cornerSquares" options={CORNER_SQUARE_OPTIONS} cols={3} {...p} />
}
export function CornerDotPicker(p: { value: CornerDotStyle; onChange: (v: CornerDotStyle) => void }) {
  return <ShapeGrid label="shape.cornerDots" options={CORNER_DOT_OPTIONS} cols={3} {...p} />
}
