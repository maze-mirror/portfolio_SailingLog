import type { SharkSpec } from './upstream/world'

export const OCEAN_BACKGROUND = '#fbfbfb'
//e8f1f7
export const OCEAN_SPEED = 0.42
export const OCEAN_FISH: SharkSpec[] = [
  { kind: 'classic', size: 1.22 },
  { kind: 'hammerhead', size: 1.08 },
  { kind: 'mako', size: 1.46 },
  { kind: 'zebra', size: 0.95 },
]

// Three inks per fish, derived from the user's reference (image pixels, x/y).
// Blue (185/425, 175/326, 462/1549), rose (400/1010, 800/1140, 600/1800),
// sage (570/1700, 381/1390, 600/1800). Saturation and ink contrast increased
// per the user's preview feedback. No randomly changing rainbow accents.
export const FISH_PALETTES = [
  ['#477BA4', '#589CD0', '#e28e52'],
  ['#46549e', '#868FBB', '#DDD874'],
  ['#647776', '#B7D4CD', '#C4778D'],
] as const
//  ['#477BA4', '#589CD0', '#89C6DC'],
// ['#AD718C', '#BD91AD', '#E2C5D3'],
//  ['#4E8278', '#76ADA6', '#B7D4CD'],

// Initial visual placeholders, not a final content count. Based on open circle-packing
// compositions, with intentional gaps rather than tightly enclosing a hierarchy.
export const OCEAN_CIRCLES = [
  { x: 28, y: 33, diameter: 410 },
  { x: 78, y: 28, diameter: 360 },
  { x: 55, y: 43, diameter: 160 },
  { x: 13, y: 76, diameter: 210 },
  { x: 40, y: 79, diameter: 130 },
  { x: 70, y: 78, diameter: 320 },
] as const

export function circleLayout(width: number, height: number) {
  const scale = Math.min(width / 1600, height / 1000)
  return OCEAN_CIRCLES.map(c => ({ x: c.x * width / 100, y: c.y * height / 100, diameter: c.diameter * scale }))
}
