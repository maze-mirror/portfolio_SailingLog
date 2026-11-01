import { describe, expect, it } from 'vitest'
import { tideCell, tideFront } from '../src/scene/tide-field'
import { createTideTimeline } from '../src/scene/tide'
describe('tidal transition', () => {
  it('surges fully over the viewport and retreats completely, with reversible coverage', () => {
    const state = { depth: 0, phase: 0, washed: 0 }
    const timeline = createTideTimeline(state)
    timeline.seek('crest')
    for (let i = 0; i <= 20; i++) expect(tideFront(i / 20, state.depth, state.phase)).toBeGreaterThan(1)
    expect(state.washed).toBe(1)
    timeline.progress(1)
    expect(state.depth).toBe(0)
    expect(state.washed).toBe(1)
    timeline.progress(0)
    expect(state.washed).toBe(0)
    expect(state.depth).toBe(0)
    timeline.kill()
  })
  it('has no characters outside the shore or at the dry endpoints', () => {
    for (let i = 0; i < 100; i++) {
      expect(tideCell(i / 100, 0, 0, 0)).toBeNull()
      expect(tideCell(i / 100, 0.9, 0.3, 1)).toBeNull()
    }
  })
  it('creates porous bands of ASCII and several ink tones rather than a solid fill', () => {
    let empty = 0, filled = 0
    const tones = new Set<number>()
    for (let y = 0; y < 60; y++) for (let x = 0; x < 100; x++) {
      const cell = tideCell(x / 100, y / 100, 0.8, 1)
      if (!cell) empty++
      else {
        filled++
        tones.add(cell.tone)
        expect(cell.glyph.charCodeAt(0)).toBeLessThan(128)
      }
    }
    expect(empty).toBeGreaterThan(500)
    expect(filled).toBeGreaterThan(1500)
    expect(tones.size).toBe(3)
    expect(tideFront(0.2, 0.5, 0)).not.toBe(tideFront(0.7, 0.5, 0))
  })
})
