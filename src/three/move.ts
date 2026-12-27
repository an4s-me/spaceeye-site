import type { Man, Nudge } from '../../shared/scene'
import type { Adj } from '../../shared/ids'
import { ballsOf, bodyOf, HEADP } from '../art/body'

/** How a pull of the finger moves each kind of piece. Points are in his own units, feet at 0,0 and y down. */
const deg = Math.PI / 180, wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180, cl = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), r1 = (v: number) => Math.round(v * 10) / 10
export const FACE = new Set<Adj>(['eyes', 'eyeL', 'eyeR', 'mouth', 'nose', 'cheeks', 'glasses'])
/** Angle round a ball for a point across its width. Past the rim it keeps going, on to the far side. */
const round = (t: number) => (Math.abs(t) <= 1 ? Math.asin(t) / deg : Math.sign(t) * (90 + Math.min(88, (Math.abs(t) - 1) * 100)))
const baseY = (k: Adj) => (k === 'eyeL' || k === 'eyeR' ? -14 : k === 'cheeks' ? 24 : k in HEADP ? HEADP[k as 'eyes'].py : 0)
const place = (m: Man) => { const B = bodyOf(m), u = B.head[2] / 112; return { B, u: u * B.k, cx: B.head[0] * B.k, cy: B.head[1] * B.k, R: B.head[2] * B.k, hr: 112 * (B.head[3] / B.head[2]) } }
export const pull = (k: Adj, A: Nudge, m: Man, a: number, from: [number, number], to: [number, number]): Nudge => {
  const P = place(m), B = P.B, dx = (to[0] - from[0]) / P.u, dy = (to[1] - from[1]) / P.u, c = Math.cos(a * deg), s = Math.sin(a * deg), n: Nudge = [...A]
  if (FACE.has(k)) {
    const y0 = baseY(k), y = cl(y0 + A[1] + dy, -P.hr * 0.94, P.hr * 0.94), L = Math.max(0.36, Math.sqrt(1 - (y / P.hr) ** 2))
    n[0] = wrap(A[0] + round((to[0] - P.cx) / (P.R * L)) - round((from[0] - P.cx) / (P.R * L))); n[1] = y - y0
  } else if (k === 'hat' || k === 'ears') { n[0] = wrap(A[0] + dx * c * 0.6); n[4] = wrap(A[4] + dx * s * 0.6); n[1] = cl(A[1] + dy, -150, 110)
  } else if (k === 'hold') { const q = 1 / B.k; n[0] = cl(A[0] + (to[0] - from[0]) * c * q, -170, 170); n[4] = cl(A[4] + (to[0] - from[0]) * s * q, -170, 170); n[1] = cl(A[1] + (to[1] - from[1]) * q, -170, 170)
  } else if (k === 'armL' || k === 'armR') { const R = (B.sh.w + 60) * B.k, side = k === 'armR' ? 1 : -1; n[0] = wrap(A[0] + round(to[0] / R / 1.25) - round(from[0] / R / 1.25)); n[1] = cl(A[1] + ((to[1] - from[1]) / (150 * B.k)) * 57 * (Math.cos((a + A[0]) * deg) * side * side > -2 ? 1 : 1), -170, 170)
  } else { const R = (k === 'scarf' ? B.neck.w : k === 'feet' ? B.balls[0][2] : B.chest.w) * B.k * 1.05; n[0] = wrap(A[0] + round(to[0] / R) - round(from[0] / R)); n[1] = cl(A[1] + (to[1] - from[1]) / B.k, k === 'feet' ? -140 : -170, k === 'feet' ? 6 : 170) }
  // near its own place it clicks home
  if (Math.abs(n[0]) < 3 && Math.abs(n[1]) < 4 && Math.abs(n[4]) < 3) n[0] = n[1] = n[4] = 0
  return n.map(r1) as Nudge
}
/** Put a face piece exactly where the head was tapped. */
export const putAt = (k: Adj, A: Nudge, m: Man, a: number, at: [number, number]): Nudge => {
  const P = place(m), y = cl((at[1] - P.cy) / P.u, -P.hr * 0.94, P.hr * 0.94), L = Math.max(0.36, Math.sqrt(1 - (y / P.hr) ** 2)), own = k === 'eyeL' ? -19 : k === 'eyeR' ? 19 : 0
  return [r1(wrap(round((at[0] - P.cx) / (P.R * L)) - a - own)), r1(y - baseY(k)), A[2], A[3], 0]
}
/** Ring round one ball (or the head) for sizing it by hand. */
export const ballRing = (m: Man, i: number) => { const B = bodyOf(m), b = i < 0 ? B.head : B.balls[Math.min(i, B.balls.length - 1)]; return { x: b[0] * B.k, y: b[1] * B.k, r: Math.max(b[2], b[3]) * B.k } }
/** The build as free balls, starting from whatever he looks like now. */
export const freeBuild = (m: Man): Pick<Man, 'balls' | 'tall' | 'hd'> => (m.balls.length ? { balls: m.balls, tall: m.balls.map((_, i) => m.tall[i] ?? 1), hd: m.hd } : { balls: ballsOf(m), tall: ballsOf(m).map(() => 1), hd: Math.round((bodyOf(m).head[2] / 138) * 100) / 100 })
