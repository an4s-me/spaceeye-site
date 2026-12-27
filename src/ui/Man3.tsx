import { useEffect, useLayoutEffect, useRef } from 'react'
import { H, W, type Man } from '../../shared/scene'
import { bodyOf } from '../art/body'
import type { Three } from '../three/load'
import type { Living } from '../three/stage3'
import { calm } from './Snow'

// One clock for every snowman on the page. If drawing is slow on this device it simply draws less often.
type Job = { run: (dt: number) => void; gap: () => number; last: number }
const jobs = new Set<Job>(); let raf = 0, cost = 4, still0 = false
/** Everyone on the page holds still while the camera is busy, so the film gets the whole phone. */
export const hush = (v: boolean) => { still0 = v }, hushed = () => still0
const tick = (t: number) => { raf = jobs.size ? requestAnimationFrame(tick) : 0; if (still0) { for (const j of jobs) j.last = t; return } for (const j of jobs) { if (t - j.last < Math.max(j.gap(), cost * 1.7) - 2) continue; const dt = (t - j.last) / 1000; j.last = t; const s = performance.now(); j.run(dt); cost += (performance.now() - s - cost) * 0.08 } }
const enlist = (j: Job) => { jobs.add(j); if (!raf) raf = requestAnimationFrame(tick); return () => { jobs.delete(j) } }

type Props = { m: Man; L: Living; mod: Three; /** screen pixels per scene unit */ z: number; /** the backdrop whose light falls on him */ bg?: string; fps?: number; label?: string }
/** The living snowman, standing at his spot in the scene. */
export const Man3 = ({ m, L, mod, z, bg = 'day', fps = 60, label }: Props) => {
  const cv = useRef<HTMLCanvasElement>(null), P = useRef({ m, z }); P.current = { m, z }
  L.set(m); const q = mod.frameOf(L.rig!), Q = useRef(q); Q.current = q
  const B = bodyOf(m), rx = B.balls[0][2] * B.k * 1.16, slow = mod.byHand(), still = calm() || slow
  if (L.bg !== bg) { L.bg = bg; L.dirty = true }
  useLayoutEffect(() => { L.dirty = true }, [z, m.s, q.w, q.h])
  useEffect(() => {
    let was = NaN, rough = false, rest = 0
    const paint = (dt: number) => {
      const c = cv.current; if (!c) return; const { m: M, z: Z } = P.current, F = Q.current, p = L.step(dt, M.a, still), moved = L.dirty || was !== M.a
      if (still && !moved && !(rough && performance.now() > rest)) return; was = M.a
      // without a graphics card: a lighter picture while something moves, the full one as soon as it rests
      rough = slow && moved; if (rough) rest = performance.now() + 150
      const k = Math.min(2.4, Z * M.s * Math.min(2, devicePixelRatio || 1)) * (rough ? 0.62 : 1), u = Math.min(1, 1500 / (Math.max(F.w, F.h) * k)) * k, w = Math.max(1, Math.round(F.w * u)), h = Math.max(1, Math.round(F.h * u))
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h } L.draw(c.getContext('2d')!, w, h, F, p, rough); const ok = rough || L.busy ? '' : '1'; if (c.dataset.done !== ok) c.dataset.done = ok
    }
    paint(0); return enlist({ run: paint, gap: () => 1000 / fps, last: performance.now() })
  }, [L, fps, still, slow])
  return <div className="subject m3" role={label ? 'img' : undefined} aria-label={label} style={{ transform: `translate(${m.x * W}px,${m.y * H}px) scale(${m.s})` }}>
    <svg className="raw" width="2" height="2" aria-hidden="true"><ellipse cx="0" cy="3" rx={rx} ry={rx * 0.16} fill="url(#gs)" /></svg>
    <canvas ref={cv} aria-hidden="true" style={{ position: 'absolute', left: q.x, top: q.y, width: q.w, height: q.h }} />
  </div>
}
