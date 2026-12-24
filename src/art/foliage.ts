import { mix, rnd, sm, type Pt } from './paint'
import { depthOf, reach, wrapDeg } from './spin'
import type { Tree } from '../../shared/scene'
import { edge, SHAPE, TK } from './tree'
import { FIR } from './firs'

/**
 * The fir is layered from painted boughs (see tools/fir). Every bough keeps a fixed angle round the trunk, so the tree turns
 * as one solid thing: facing boughs are the fan sprites, the ones on the rim are the reaching sprites, and they cross-fade between.
 * The light stays put: a flat copy of each bough darkens it towards the shade side and drops a shadow on the tier below.
 */
type Fir = keyof typeof FIR
const n1 = (v: number) => Math.round(v * 10) / 10, n3 = (v: number) => Math.round(v * 1000) / 1000
const clamp = (v: number) => Math.max(0, Math.min(1, v))
/** One sprite with its root on (x, y), `w` wide, turned `r` degrees; `fx` squeezes or mirrors it. */
const put = (k: string, x: number, y: number, w: number, r: number, fx: number, o = 1) => {
  const [W, , rx, ry] = FIR[k.replace('_d', '') as Fir], s = w / W, a = (r * Math.PI) / 180, c = Math.cos(a) * s, q = Math.sin(a) * s
  const m = [c * fx, q * fx, -q, c], e = x - (m[0] * rx + m[2] * ry), f = y - (m[1] * rx + m[3] * ry)
  return o < 0.03 ? '' : `<use href="#fir_${k}" transform="matrix(${m.map(n3).join(' ')} ${n1(e)} ${n1(f)})"${o < 0.99 ? ` opacity="${Math.round(o * 100) / 100}"` : ''}/>`
}

export const foliage = (t: Tree): string => {
  const S = SHAPE[t.shape] ?? SHAPE.classic, turn = t.a || 0, want = [0, 0.34, 0.68, 1.1][t.snow] ?? 0
  // the dark heart of the tree, only ever seen in the gaps
  const core: Pt[] = []
  for (let i = 0; i <= 8; i++) { const e = edge(t.shape, i / 8, turn); core.push([e.cx - e.hw * 0.62, e.y + (i ? 10 : 24)]); core.unshift([e.cx + e.hw * 0.62, e.y + (i ? 10 : 24)]) }
  let out = `<path d="${sm(core, true, 0.1)}" fill="${mix('#0B2D37', '#114B41', 0.5)}"/>`
  for (let i = S.n - 1; i >= 0; i--) {
    const r = rnd(i * 53 + t.shape.length * 11 + 3), T0 = Math.max(0, (i - 0.3) / S.n), T1 = (i + 1) / S.n, a = edge(t.shape, T0, turn), b = edge(t.shape, T1, turn)
    const per = i === 0 ? 5 : Math.round((i < 2 ? 7 : 8) + t.density * 1.5), step = 360 / per, low = b.y + 34 * (0.5 + 0.5 * T1)
    const all = Array.from({ length: per }, (_, n) => { const j = [r(), r(), r(), r()]; return { j, f: wrapDeg(n * step + (i % 2) * step * 0.5 + (j[0] - 0.5) * step * 0.22 + turn) } }).filter(o => Math.abs(o.f) < 108).sort((p, q) => depthOf(p.f) - depthOf(q.f))
    let shadow = '', art = '', snow = ''
    for (const { f, j } of all) {
      const q = reach(f, TK), A = Math.abs(f), z = Math.max(0, depthOf(f)), snowy = j[1] < want && i > 0, sg = q < 0 ? -1 : 1, rim = A > 88 ? 1 - (A - 88) / 50 : 1
      const face = A < 78 ? 1 - clamp((A - 54) / 24) * 0.5 : 0, side = A > 42 ? 0.45 + clamp((A - 42) / 18) * 0.55 : 0, shade = clamp(0.12 + q * 0.38 + (1 - z) * 0.08)
      const layer = (k: string, x: number, y: number, w: number, rot: number, fx: number, o: number) => { if (o < 0.03) return; if (i < S.n - 1) shadow += put(k + '_d', x * 0.94 + b.cx * 0.06 + 2, y + w * 0.1, w * 0.92, rot, fx, o * 0.7); art += put(k, x, y, w, rot, fx, o) + put(k + '_d', x, y, w, rot, fx, o * shade) }
      const cap = (k: string, x: number, y: number, w: number, rot: number, fx: number, o: number) => { snow += put(k + '_d', x + 1, y + 7, w, rot, fx, o * 0.55) + put(k, x, y, w, rot, fx, o) }
      // boughs change over near the rim by growing and shrinking behind each other, never by going see-through
      const fan = () => {
        const y = a.y + (1 - z) * 10 - (i ? 6 : 18), h = (low + z * 22 - Math.abs(q) * 12 - y) * face, w = h * 1.14 * (0.96 + j[2] * 0.1), x = b.cx + (a.cx - b.cx) * (i ? 0.6 : 0.9) + q * b.hw * (i > 1 ? 0.5 : i ? 0.34 : 0.16), rot = -q * (i ? 28 : 20) + (j[2] - 0.5) * 8, fx = Math.min(1, (b.hw * (i > 1 ? 1.34 : i ? 1.12 : 1.25)) / w) * (0.72 + 0.28 * z) * (j[3] < 0.5 ? 1 : -1)
        layer(j[3] < 0.5 ? 'c0' : 'c1', x, y, w, rot, fx, 1)
        if (snowy && face > 0.8) cap(j[2] < 0.4 ? 'n1' : 'n0', x + q * h * 0.3, y + h * 0.6, w * Math.abs(fx) * (j[2] < 0.4 ? 0.36 : 0.5 + t.snow * 0.05), rot * 0.8, Math.sign(fx) * (0.7 + 0.3 * z), 1)
      }
      const arm = () => {
        const x = b.cx + (a.cx - b.cx) * 0.5 + sg * b.hw * 0.12 * z, w = Math.abs(b.cx + q * b.hw * 1.04 - x) * rim * side * (i > 1 ? 1 : 0.82), y = low - w * 0.52 - 14, rot = sg * (j[2] - 0.5) * 8
        layer(j[3] < 0.5 ? 'l0' : 'l1', x, y, w, rot, -sg, 1)
        if (snowy && side > 0.8) cap(j[3] < 0.5 ? 'n1' : 'n0', x + sg * w * 0.66, y + w * 0.24, w * (0.3 + t.snow * 0.05), sg * -8, -sg, 1)
      }
      if (side && A < 60) arm()
      if (face) fan()
      if (side && A >= 60) arm()
    }
    out += shadow + art + snow
  }
  const e = edge(t.shape, 0, turn)
  return out + `<path d="${sm([[e.cx - 5, e.y + 26], [e.cx - 3, e.y + 4], [e.cx, e.y - 16], [e.cx + 3, e.y + 4], [e.cx + 5, e.y + 26]], true, 0.16)}" fill="#3B9A58"/>`
}
