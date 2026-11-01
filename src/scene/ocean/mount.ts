import { World } from './upstream/world'
import { AsciiRenderer } from './upstream/renderer'
import { OCEAN_FISH, OCEAN_SPEED } from './settings'

export function mountOcean(layer: HTMLElement) {
  const canvas = layer.querySelector<HTMLCanvasElement>('[data-fish]')!
  const renderer = new AsciiRenderer(canvas)
  renderer.setFontFamily('"Courier New", monospace')
  const world = new World(OCEAN_FISH, 48)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let raf = 0, previous = 0, visible = false
  const resize = () => {
    const { width, height } = layer.getBoundingClientRect()
    if (!width || !height) return
    renderer.resize(width, height, Math.min(devicePixelRatio || 1, 2))
    world.resize(width, height, renderer.cellWidth, renderer.cellHeight)
    renderer.render(world, 0)
  }
  const frame = (now: number) => {
    raf = 0
    if (!visible || document.hidden) return
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 1 / 30
    if (now - previous < 1000 / 30) { raf = requestAnimationFrame(frame); return }
    previous = now
    const active = visible && !document.hidden && layer.style.opacity !== '0' && !!layer.style.opacity
    if (active && !reduced.matches) {
      world.step(dt * OCEAN_SPEED)
      renderer.render(world, dt * OCEAN_SPEED)
    }
    if (!document.hidden && !reduced.matches) raf = requestAnimationFrame(frame)
  }
  const schedule = () => {
    cancelAnimationFrame(raf)
    previous = 0
    if (reduced.matches) renderer.render(world, 0)
    else if (visible && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(layer)
  const observer = new IntersectionObserver(([entry]) => { visible = !!entry?.isIntersecting; schedule() })
  observer.observe(layer)
  document.addEventListener('visibilitychange', schedule)
  reduced.addEventListener('change', schedule)
  resize()
  schedule()
  return () => {
    cancelAnimationFrame(raf)
    resizeObserver.disconnect()
    observer.disconnect()
    document.removeEventListener('visibilitychange', schedule)
    reduced.removeEventListener('change', schedule)
  }
}
