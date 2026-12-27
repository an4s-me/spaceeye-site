import { useEffect, useRef } from 'react'
import { BEST, fire } from '../art/fire'
import { hushed } from './Man3'
import { calm } from './Snow'

type Props = { /** screen pixels to a scene unit */ z: number; year?: boolean; /** how much lower the year hangs */ low?: number; /** a screen wider than the painting: the sparks go on past its edges */ side?: boolean }
/** The fireworks of the last night of the year, over the backdrop and behind everyone. */
export const Fire = ({ z, year = true, low = 0, side = false }: Props) => {
  // light is soft: two thirds of the sharpness costs less than half the work
  const r = useRef<HTMLCanvasElement>(null), q = Math.round(Math.min(0.65, Math.max(0.16, z * Math.min(2, devicePixelRatio || 1))) * 20) / 20, x0 = side ? -700 : -260, w = 1080 - x0 * 2
  useEffect(() => {
    const c = r.current!, x = c.getContext('2d')!; c.width = Math.round(w * q); c.height = Math.round(1480 * q)
    const paint = (t: number) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(q, 0, 0, q, -x0 * q, 0); fire(x, t, year, low) }
    if (calm()) return paint(BEST)
    // drawn thirty times a second at most, and less often on a phone that finds it hard
    let raf = 0, last = 0, cost = 2; const tick = (t: number) => { raf = requestAnimationFrame(tick); if (document.hidden || hushed() || t - last < Math.max(31, cost * 4)) return; last = t; const s = performance.now(); paint(t / 1000); cost += (performance.now() - s - cost) * 0.1 }
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf)
  }, [q, year, low, x0, w])
  return <canvas ref={r} className="fire" style={{ left: x0, width: w }} aria-hidden="true" />
}
