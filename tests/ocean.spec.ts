import { describe, it, expect, vi } from 'vitest'
import { circleLayout, FISH_PALETTES, OCEAN_FISH, OCEAN_BACKGROUND } from '../src/scene/ocean/settings'
import { World } from '../src/scene/ocean/upstream/world'
import { AsciiRenderer } from '../src/scene/ocean/upstream/renderer'

describe('ocean composition', () => {
  it('actually draws ASCII fish using the sampled inks and no solid fish blocks', () => {
    const text: { glyph: string; ink: string }[] = []
    const fills: string[] = []
    const ctx = {
      fillStyle: '', globalAlpha: 1, font: '', textAlign: '', textBaseline: '',
      setTransform() {}, drawImage() {},
      fillRect() { fills.push(this.fillStyle) },
      fillText(glyph: string) { text.push({ glyph, ink: this.fillStyle }) },
    }
    const spy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D)
    try {
      const renderer = new AsciiRenderer(document.createElement('canvas'))
      renderer.resize(1440, 900, 1)
      const world = new World(OCEAN_FISH, 48)
      world.resize(1440, 900, renderer.cellWidth, renderer.cellHeight)
      renderer.render(world, 1 / 30)
      const inks: readonly string[] = FISH_PALETTES.flat()
      const fish = text.filter(t => inks.includes(t.ink))
      expect(fish.length).toBeGreaterThan(30)
      expect(fish.every(t => t.glyph.length === 1 && t.glyph.charCodeAt(0) < 128)).toBe(true)
      expect(fills).toEqual([OCEAN_BACKGROUND])
    } finally { spy.mockRestore() }
  })
  it.each([[1600, 900], [1440, 900], [1920, 1080], [1024, 768]])('keeps circles apart and inside a %s × %s desktop', (w, h) => {
    const circles = circleLayout(w, h)
    for (const [i, a] of circles.entries()) {
      expect(a.x - a.diameter / 2).toBeGreaterThanOrEqual(0)
      expect(a.y - a.diameter / 2).toBeGreaterThanOrEqual(0)
      expect(a.x + a.diameter / 2).toBeLessThanOrEqual(w)
      expect(a.y + a.diameter / 2).toBeLessThanOrEqual(h)
      for (const b of circles.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan((a.diameter + b.diameter) / 2 + 8)
    }
  })
  it('uses only three fixed sampled colors per palette', () => {
    for (const palette of FISH_PALETTES) {
      expect(new Set(palette).size).toBe(3)
      expect(palette.every(c => /^#[0-9a-f]{6}$/i.test(c))).toBe(true)
    }
  })
  it('keeps all fish bodies finite and moving through a long swim and resize', () => {
    const world = new World(OCEAN_FISH, 48)
    world.resize(1440, 900, 7, 10)
    const before = world.sharks.map(s => Array.from(s.nodes))
    for (let n = 0; n < 600; n++) world.step(1 / 60)
    world.resize(1920, 1080, 8, 12)
    for (let n = 0; n < 600; n++) world.step(1 / 60)
    expect(world.sharks).toHaveLength(OCEAN_FISH.length)
    world.sharks.forEach((s, i) => {
      expect(Array.from(s.nodes).every(Number.isFinite)).toBe(true)
      expect(Array.from(s.nodes)).not.toEqual(before[i])
    })
  })
})
