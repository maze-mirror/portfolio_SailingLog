import { advanceProgress, clamp, TIMING } from './motion'
import { ABOUT_READ_SECONDS } from './tide-playback'

export const TIDE_SCROLL_DISTANCE = 2600
export const JOURNEY_SCROLL_DISTANCE = TIMING.scrollDistance + TIDE_SCROLL_DISTANCE
export type JourneyPlayback = { position: number; readySeconds: number }

/** Logical 0..1 is the introduction; 1..2 is the tidal transition. */
export function journeyPosition(scrollFraction: number) {
  const pixels = clamp(scrollFraction) * JOURNEY_SCROLL_DISTANCE
  return pixels <= TIMING.scrollDistance ? pixels / TIMING.scrollDistance
    : 1 + (pixels - TIMING.scrollDistance) / TIDE_SCROLL_DISTANCE
}
export function journeyScrollFraction(position: number) {
  const p = Math.max(0, Math.min(2, position))
  return (p <= 1 ? p * TIMING.scrollDistance
    : TIMING.scrollDistance + (p - 1) * TIDE_SCROLL_DISTANCE) / JOURNEY_SCROLL_DISTANCE
}
export function journeyLayers(position: number) {
  return { scene: clamp(position), tide: clamp(position - 1) }
}

/** One playhead for every layer. Boundaries are always visited before crossing. */
export function advanceJourney(
  current: JourneyPlayback, target: number, aboutReady: boolean,
  seconds: number, tideDuration: number, reduced = false,
): JourneyPlayback {
  const dt = Math.max(0, Math.min(0.08, seconds))
  const destination = Math.max(0, Math.min(2, target))
  const position = current.position
  const readySeconds = position > 1 ? current.readySeconds
    : aboutReady && position >= 0.855 ? current.readySeconds + dt : 0
  if (reduced) return { position: destination, readySeconds: 0 }
  if (position > 1) {
    // The scene under a returning tide cannot rewind before the tide is gone.
    const end = Math.max(1, destination)
    const step = dt / Math.max(0.01, tideDuration)
    return { position: position + Math.sign(end - position) * Math.min(Math.abs(end - position), step), readySeconds }
  }
  if (position === 1 && destination > 1) {
    const allowed = aboutReady && readySeconds >= ABOUT_READ_SECONDS
    return { position: allowed ? Math.min(destination, 1 + dt / Math.max(0.01, tideDuration)) : 1, readySeconds }
  }
  const end = Math.min(1, destination)
  let next = advanceProgress(position, end, dt)
  if (Math.abs(end - next) < 0.00015) next = end
  return { position: next, readySeconds }
}
