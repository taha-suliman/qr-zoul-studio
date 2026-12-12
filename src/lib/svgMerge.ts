// Merges many small SVG shapes (one per QR module) into a single <path>.
// A single path is anti-aliased as one shape, so touching modules render as a
// seamless solid area instead of showing hairline gaps between them.

type Pt = [number, number]

const num = (s: string | undefined, d = 0) => (s === undefined ? d : Number(s))
const fmt = (n: number) => {
  const r = Math.round(n * 1000) / 1000
  return Object.is(r, -0) ? '0' : String(r)
}

function attrs(raw: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of raw.matchAll(/([\w:-]+)="([^"]*)"/g)) out[m[1]] = m[2]
  return out
}

/** Parses transform="rotate(a,cx,cy)" (the only transform qr-code-styling emits). */
function rotation(t: string | undefined): { a: number; cx: number; cy: number } | null {
  if (!t) return null
  const m = /^\s*rotate\(\s*(-?[\d.]+)(?:[\s,]+(-?[\d.]+)[\s,]+(-?[\d.]+))?\s*\)\s*$/.exec(t)
  if (!m) throw new Error('unsupported transform')
  const a = Number(m[1])
  if (a % 360 === 0) return null
  return { a, cx: num(m[2]), cy: num(m[3]) }
}

function tokenize(d: string): string[] {
  return d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? []
}

const ARGS: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, a: 7, c: 6, s: 4, q: 4, t: 2, z: 0 }

/** Rewrites a path's commands with a rotation applied; output uses absolute coordinates. */
function transformPath(d: string, rot: { a: number; cx: number; cy: number } | null): string {
  const rad = rot ? (rot.a * Math.PI) / 180 : 0
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const P = ([x, y]: Pt): Pt => (rot ? [rot.cx + (x - rot.cx) * cos - (y - rot.cy) * sin, rot.cy + (x - rot.cx) * sin + (y - rot.cy) * cos] : [x, y])

  const tokens = tokenize(d)
  let i = 0
  let cmd = ''
  let cur: Pt = [0, 0]
  let start: Pt = [0, 0]
  const out: string[] = []
  const pt = (x: number, y: number) => P([x, y]).map(fmt).join(' ')

  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++]
    const lower = cmd.toLowerCase()
    const n = ARGS[lower]
    if (n === undefined) throw new Error(`unsupported path command ${cmd}`)
    const rel = cmd === lower
    if (lower === 'z') {
      out.push('Z')
      cur = start
      continue
    }
    const v = tokens.slice(i, i + n).map(Number)
    if (v.length < n || v.some(Number.isNaN)) throw new Error('bad path')
    i += n
    const abs = (x: number, y: number): Pt => (rel ? [cur[0] + x, cur[1] + y] : [x, y])
    switch (lower) {
      case 'm': {
        cur = abs(v[0], v[1])
        start = cur
        out.push(`M${pt(...cur)}`)
        cmd = rel ? 'l' : 'L' // implicit lineto after moveto
        break
      }
      case 'l': case 't': {
        cur = abs(v[0], v[1])
        out.push(`L${pt(...cur)}`)
        break
      }
      case 'h': {
        cur = [rel ? cur[0] + v[0] : v[0], cur[1]]
        out.push(`L${pt(...cur)}`)
        break
      }
      case 'v': {
        cur = [cur[0], rel ? cur[1] + v[0] : v[0]]
        out.push(`L${pt(...cur)}`)
        break
      }
      case 'c': {
        const c1 = abs(v[0], v[1]), c2 = abs(v[2], v[3]), e = abs(v[4], v[5])
        out.push(`C${pt(...c1)} ${pt(...c2)} ${pt(...e)}`)
        cur = e
        break
      }
      case 'q': case 's': {
        const c1 = abs(v[0], v[1]), e = abs(v[2], v[3])
        out.push(`${lower === 'q' ? 'Q' : 'S'}${pt(...c1)} ${pt(...e)}`)
        cur = e
        break
      }
      case 'a': {
        const e = abs(v[5], v[6])
        out.push(`A${fmt(v[0])} ${fmt(v[1])} ${fmt(v[2] + (rot ? rot.a : 0))} ${v[3]} ${v[4]} ${pt(...e)}`)
        cur = e
        break
      }
    }
  }
  return out.join('')
}

function shapeToPath(tag: string, a: Record<string, string>): string {
  const rot = rotation(a.transform)
  if (tag === 'rect') {
    const x = num(a.x), y = num(a.y), w = num(a.width), h = num(a.height)
    if (a.rx || a.ry) throw new Error('rounded rect')
    return transformPath(`M${x} ${y}h${w}v${h}h${-w}z`, rot)
  }
  if (tag === 'circle') {
    const cx = num(a.cx), cy = num(a.cy), r = num(a.r)
    return transformPath(`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, rot)
  }
  if (tag === 'path') return transformPath(a.d ?? '', rot)
  throw new Error(`unsupported element ${tag}`)
}

/**
 * Converts the children of a clip path into one path. Returns null when the
 * content contains anything unexpected, so callers can fall back safely.
 */
export function mergeShapes(body: string): { d: string; evenOdd: boolean } | null {
  try {
    const rest = body.replace(/<(rect|circle|path)\b([^>]*?)\/?>(?:<\/\1>)?/g, '').trim()
    if (rest) return null
    const parts: string[] = []
    let evenOdd = false
    for (const m of body.matchAll(/<(rect|circle|path)\b([^>]*?)\/?>(?:<\/\1>)?/g)) {
      const a = attrs(m[2])
      if ((a['clip-rule'] ?? a['fill-rule']) === 'evenodd') evenOdd = true
      parts.push(shapeToPath(m[1], a))
    }
    // Mixing even-odd rings with other shapes in one path would change their fill.
    if (evenOdd && parts.length > 1) return null
    return parts.length ? { d: parts.join(''), evenOdd } : null
  } catch {
    return null
  }
}
