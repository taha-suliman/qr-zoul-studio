// Ready-made styles. Each one sets structure, colors and frame together; the
// user's logo and content are always preserved.
import { DEFAULT_DESIGN, DEFAULT_FRAME } from './defaults'
import type { DesignConfig } from './types'

export interface Template {
  id: string
  name: string
  apply: (d: DesignConfig) => DesignConfig
}

type Patch = {
  dots: DesignConfig['dots']
  cornerSquare: DesignConfig['cornerSquare']
  cornerDot: DesignConfig['cornerDot']
  colors: Partial<DesignConfig['colors']>
  frame?: Partial<DesignConfig['frame']>
}

const make = (id: string, name: string, p: Patch): Template => ({
  id,
  name,
  apply: (d) => ({
    ...d,
    dots: p.dots,
    cornerSquare: p.cornerSquare,
    cornerDot: p.cornerDot,
    colors: { ...DEFAULT_DESIGN.colors, ...p.colors, transparent: d.colors.transparent && !p.colors.background },
    frame: { ...DEFAULT_FRAME, ...(p.frame ?? {}), text: p.frame?.text ?? d.frame.text },
  }),
})

export const TEMPLATES: Template[] = [
  make('classic', 'Classic Black', {
    dots: 'square', cornerSquare: 'square', cornerDot: 'square',
    colors: { mode: 'solid', foreground: '#000000', background: '#FFFFFF' },
  }),
  make('minimal', 'Minimal White', {
    dots: 'dots', cornerSquare: 'extra-rounded', cornerDot: 'dot',
    colors: { mode: 'solid', foreground: '#2B2F36', background: '#FFFFFF' },
    frame: { style: 'rounded', color: '#E3E8EF', background: '#FFFFFF', textColor: '#2B2F36', borderWidth: 10, radius: 56, text: '' },
  }),
  make('midnight', 'Midnight', {
    dots: 'classy-rounded', cornerSquare: 'extra-rounded', cornerDot: 'dot',
    colors: { mode: 'solid', foreground: '#0D1524', background: '#FFFFFF', customCorners: true, cornerSquare: '#1E3A8A', cornerDot: '#0D1524' },
    frame: { style: 'banner', color: '#0D1524', background: '#FFFFFF', textColor: '#FFFFFF', text: 'Scan me' },
  }),
  make('ocean', 'Ocean Blue', {
    dots: 'rounded', cornerSquare: 'extra-rounded', cornerDot: 'dot',
    colors: { mode: 'gradient', gradient: { kind: 'linear', rotation: 135, from: '#0369A1', to: '#0B3D91' }, background: '#FFFFFF' },
  }),
  make('emerald', 'Emerald', {
    dots: 'extra-rounded', cornerSquare: 'extra-rounded', cornerDot: 'dot',
    colors: { mode: 'solid', foreground: '#065F46', background: '#F0FDF7', customCorners: true, cornerSquare: '#047857', cornerDot: '#064E3B' },
    frame: { style: 'rounded', color: '#065F46', background: '#F0FDF7', textColor: '#065F46', text: 'Scan here' },
  }),
  make('royal', 'Royal Purple', {
    dots: 'classy', cornerSquare: 'extra-rounded', cornerDot: 'square',
    colors: { mode: 'gradient', gradient: { kind: 'radial', rotation: 0, from: '#5B21B6', to: '#2E1065' }, background: '#FFFFFF' },
  }),
  make('sunset', 'Sunset Gradient', {
    dots: 'dots', cornerSquare: 'extra-rounded', cornerDot: 'dot',
    colors: { mode: 'gradient', gradient: { kind: 'linear', rotation: 45, from: '#C2410C', to: '#9D174D' }, background: '#FFFFFF' },
    frame: { style: 'banner', color: '#9D174D', background: '#FFFFFF', textColor: '#FFFFFF', text: 'Scan to visit' },
  }),
  make('gold', 'Luxury Gold', {
    dots: 'classy-rounded', cornerSquare: 'square', cornerDot: 'square',
    colors: { mode: 'gradient', gradient: { kind: 'linear', rotation: 90, from: '#7A5A12', to: '#3D2C05' }, background: '#FFFBEF' },
    frame: { style: 'border', color: '#7A5A12', background: '#FFFBEF', textColor: '#7A5A12', borderWidth: 12, text: '' },
  }),
  make('corporate', 'Modern Corporate', {
    dots: 'square', cornerSquare: 'extra-rounded', cornerDot: 'square',
    colors: { mode: 'solid', foreground: '#1F2937', background: '#FFFFFF', customCorners: true, cornerSquare: '#0B6FA8', cornerDot: '#0B6FA8' },
    frame: { style: 'banner', color: '#0B6FA8', background: '#FFFFFF', textColor: '#FFFFFF', radius: 20, text: 'Scan me' },
  }),
  make('creative', 'Creative Colorful', {
    dots: 'extra-rounded', cornerSquare: 'dot', cornerDot: 'dot',
    colors: { mode: 'gradient', gradient: { kind: 'linear', rotation: 60, from: '#1D4ED8', to: '#BE185D' }, background: '#FFFFFF', customCorners: true, cornerSquare: '#7C2D12', cornerDot: '#1D4ED8' },
    frame: { style: 'rounded', color: '#BE185D', background: '#FFFFFF', textColor: '#7C2D12', text: 'Scan me' },
  }),
]
