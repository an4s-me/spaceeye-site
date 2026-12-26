import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { H, W, type Man } from '../../shared/scene'
import { bodyOf, man } from '../art/man'
import type { Three } from '../three/load'
import type { Living } from '../three/stage3'
import { calm } from './Snow'

// One clock for every snowman on the page. If drawing is slow on this device it simply draws less often.
type Job = { run: (dt: number) => void; gap: () => number; last: number }
const jobs = new Set<Job>(); let raf = 0, cost = 4
const tick = (t: number) => { raf = jobs.size ? requestAnimationFrame(tick) : 0; for (const j of jobs) { if (t - j.last < Math.max(j.gap(), cost * 1.7) - 2) continue; const dt = (t - j.last) / 1000; j.last = t; const s = performance.now(); j.run(dt); cost += (performance.now() - s - cost) * 0.08 } }
const enlist = (j: Job) => { jobs.add(j); if (!raf) raf = requestAnimationFrame(tick); return () => { jobs.delete(j) } }

type Props = { m: Man; L: Living; mod: Three; /** screen pixels per scene unit */ z: number; fps?: number; label?: string }
/** The living snowman, standing at his spot in the scene. */
export const Man3 = ({ m, L, mod, z, fps = 60, label }: Props) => {
  const cv = useRef<HTMLCanvasElement>(null), P = useRef({ m, z }); P.current = { m, z }
  L.set(m); const q = mod.frameOf(L.rig!), Q = useRef(q); Q.current = q
  const B = bodyOf(m), rx = B.balls[0][2] * B.k * 1.16, still = calm()
  useLayoutEffect(() => { L.dirty = true }, [z, m.s, q.w, q.h])
  useEffect(() => {
    let was = NaN
    const paint = (dt: number) => {
      const c = cv.current; if (!c) return; const { m: M, z: Z } = P.current, F = Q.current, p = L.step(dt, M.a, still)
      if (still && !L.dirty && was === M.a) return; was = M.a
      const k = Math.min(2.4, Z * M.s * Math.min(2, devicePixelRatio || 1)), u = Math.min(1, 1500 / (Math.max(F.w, F.h) * k)) * k, w = Math.max(1, Math.round(F.w * u)), h = Math.max(1, Math.round(F.h * u))
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h } L.draw(c.getContext('2d')!, w, h, F, p)
    }
    paint(0); return enlist({ run: paint, gap: () => 1000 / fps, last: performance.now() })
  }, [L, fps, still])
  return <div className="subject m3" role={label ? 'img' : undefined} aria-label={label} style={{ transform: `translate(${m.x * W}px,${m.y * H}px) scale(${m.s})` }}>
    <svg className="raw" width="2" height="2" aria-hidden="true"><ellipse cx="0" cy="3" rx={rx} ry={rx * 0.16} fill="url(#gs)" /></svg>
    <canvas ref={cv} aria-hidden="true" style={{ position: 'absolute', left: q.x, top: q.y, width: q.w, height: q.h }} />
  </div>
}
/** The flat drawing, for the rare device without WebGL. */
export const ManFlat = ({ m, label }: { m: Man; label?: string }) => { const key = JSON.stringify({ ...m, x: 0, y: 0, s: 1 }), art = useMemo(() => man({ ...m, x: 0, y: 0, s: 1 }, { anim: true }), [key]); return <div className="subject" role={label ? 'img' : undefined} aria-label={label} style={{ transform: `translate(${m.x * W}px,${m.y * H}px) scale(${m.s})` }}><svg className="raw squish" width="2" height="2" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} /></div> }
