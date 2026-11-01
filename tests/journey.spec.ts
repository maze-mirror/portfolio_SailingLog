import { describe, it, expect } from 'vitest'
import { advanceJourney, journeyLayers, journeyPosition, journeyScrollFraction, type JourneyPlayback } from '../src/scene/journey-playback'
import { ABOUT_READ_SECONDS } from '../src/scene/tide-playback'
import { createTideTimeline } from '../src/scene/tide'
import { introOceanDetail } from '../src/scene/intro-detail'
import { TIMING } from '../src/scene/motion'

const tl = createTideTimeline({ depth: 0, phase: 0, washed: 0 })
const duration = tl.duration()
tl.kill()
const step = (s: JourneyPlayback, target: number, ready = true) => advanceJourney(s, target, ready, 0.02, duration)

describe('one journey playhead', () => {
  it('maps the entire scrollbar and debug slider through a common reversible range', () => {
    expect(journeyPosition(0)).toBe(0)
    expect(journeyPosition(1)).toBe(2)
    for (let i = 0; i <= 100; i++) expect(journeyScrollFraction(journeyPosition(i / 100))).toBeCloseTo(i / 100, 8)
  })
  it('waits for text completion and the configured reading time at the introduction', () => {
    let s = { position: 1, readySeconds: 0 }
    for (let i = 0; i < 400; i++) s = step(s, 2, false)
    expect(s.position).toBe(1)
    for (let i = 0; i < Math.floor(ABOUT_READ_SECONDS / 0.02) - 2; i++) s = step(s, 2)
    expect(s.position).toBe(1)
    for (let i = 0; i < 5; i++) s = step(s, 2)
    expect(s.position).toBeGreaterThan(1)
    expect(s.position).toBeLessThan(1.05)
  })
  it('visits scatter, introduction and tide in order after a jump to the bottom', () => {
    let s = { position: 0, readySeconds: 0 }, aboutTime = 0
    const seen = new Set<string>()
    for (let i = 0; i < 1200; i++) {
      const layers = journeyLayers(s.position)
      aboutTime = layers.scene >= 0.8 ? aboutTime + 0.02 : 0
      s = step(s, 2, aboutTime >= 4 && layers.scene >= 0.855)
      const view = journeyLayers(s.position)
      if (view.scene >= TIMING.scatterStart && view.scene < TIMING.aboutStart) seen.add('scatter')
      if (view.scene >= 0.855 && view.tide === 0) seen.add('about')
      if (view.tide > 0) {
        expect(seen.has('scatter') && seen.has('about')).toBe(true)
        expect(view.scene).toBe(1)
        expect(aboutTime).toBeGreaterThanOrEqual(4 + ABOUT_READ_SECONDS - 0.02 - 1e-8)
      }
    }
    expect(s.position).toBe(2)
  })
  it('keeps the introduction underneath the whole returning tide before rewinding scatter', () => {
    let s = { position: 2, readySeconds: 5 }, sawBoundary = false, scatter = false
    for (let i = 0; i < 1000; i++) {
      const previous = s.position
      s = step(s, 0)
      expect(s.position).toBeLessThanOrEqual(previous)
      if (journeyLayers(s.position).tide > 0) expect(journeyLayers(s.position).scene).toBe(1)
      if (s.position === 1) sawBoundary = true
      if (s.position < 1) expect(sawBoundary).toBe(true)
      if (s.position > 0.56 && s.position < 0.8) scatter = true
    }
    expect(scatter).toBe(true)
    expect(s.position).toBe(0)
  })
  it('responds immediately to direction changes without readiness forcibly rewinding an active tide', () => {
    let s = { position: 1.5, readySeconds: 3 }
    s = step(s, 1.8, false)
    expect(s.position).toBeGreaterThan(1.5)
    const previous = s.position
    s = step(s, 0, false)
    expect(s.position).toBeLessThan(previous)
    expect(journeyLayers(s.position).scene).toBe(1)
    s = { position: 1, readySeconds: 0.5 }
    expect(step(s, 0.2, false).position).toBeLessThan(1)
  })
  it('keeps layers ordered through repeated abrupt scrub direction changes', () => {
    let s = { position: 1.9, readySeconds: 5 }
    for (let i = 0; i < 1000; i++) {
      s = step(s, i % 80 < 40 ? 0.1 : 2)
      const view = journeyLayers(s.position)
      expect(view.scene < 1 && view.tide > 0).toBe(false)
      expect(s.position).toBeGreaterThanOrEqual(0)
      expect(s.position).toBeLessThanOrEqual(2)
    }
  })
  it('does not count a suspended frame as reading and supports a coherent reduced-motion jump', () => {
    const s = advanceJourney({ position: 1, readySeconds: 0 }, 2, true, 60, duration)
    expect(s.position).toBe(1)
    expect(s.readySeconds).toBeLessThan(0.1)
    const still = advanceJourney({ position: 0, readySeconds: 0 }, 2, false, 0.02, duration, true)
    expect(journeyLayers(still.position)).toEqual({ scene: 1, tide: 1 })
    expect(advanceJourney(still, 0, false, 0.02, duration, true).position).toBe(0)
  })
})

describe('fine introductory ocean characters', () => {
  it.each([[1440, 1], [1440, 1.8], [1920, 1.5], [1024, 1.3]])('keeps glyphs at tidal spacing for width %s and camera zoom %s', (width, zoom) => {
    const detail = introOceanDetail(width, zoom)
    expect(detail.font * detail.scale).toBeCloseTo(Math.max(6, width / 256) / 0.6, 8)
    expect(detail.rows).toBeGreaterThan(48)
  })
  it('increases detail instead of enlarging glyphs as the island camera moves closer', () => {
    const before = introOceanDetail(1440, 1)
    const after = introOceanDetail(1440, 1.8)
    expect(after.font).toBeLessThan(before.font)
    expect(after.rows).toBeGreaterThan(before.rows)
  })
})
