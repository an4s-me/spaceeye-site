import type { Tree } from '../../shared/scene'
import { DYES, type Dye } from '../../shared/ids'
import { P, C, R, D, L, O, E, G, at, sm, rnd, rr, brush, specks, snowcap, starPath, heartPath, glow, dk, lt, mix, WOOD, GOLD, CRAN, PINE, CREAM, SNOW, type Pt } from './paint'
import { item } from './items'

type Shape = { h: number; w: number; n: number; prof: (t: number) => number; lean: (t: number) => number; tips: number; lift: number }
/** Local space: ground y=0, up is negative. t=0 at the tip, t=1 at the lowest bough. */
export const SHAPE: Record<string, Shape> = {
  classic: { h: 930, w: 330, n: 7, prof: t => 0.12 + 0.88 * t, lean: () => 0, tips: 5, lift: 0.1 },
  plump: { h: 800, w: 372, n: 6, prof: t => 0.2 + 0.8 * Math.sin((t * 0.92 + 0.08) * Math.PI * 0.5), lean: () => 0, tips: 6, lift: 0.02 },
  slim: { h: 960, w: 226, n: 9, prof: t => 0.14 + 0.86 * t ** 0.85, lean: () => 0, tips: 4, lift: 0.14 },
  whimsy: { h: 900, w: 330, n: 7, prof: t => 0.08 + 0.92 * t ** 1.12, lean: t => 118 * (1 - t) ** 2.4 , tips: 5, lift: 0.12 }
}
const TRUNK = 132
export const edge = (shape: string, t: number) => { const S = SHAPE[shape] ?? SHAPE.classic; return { hw: S.w * S.prof(t), cx: S.lean(t), y: -TRUNK - (S.h - TRUNK) * (1 - t) } }
export const tip = (shape: string): Pt => { const e = edge(shape, 0); return [e.cx, e.y - 14] }

/** Snap points, evenly spread over the boughs and inset from the silhouette. */
export const slots = (shape: string): Pt[] => {
  const S = SHAPE[shape] ?? SHAPE.classic, out: Pt[] = []
  for (let i = 1; i < S.n; i++) {
    const t = (i + 0.42) / S.n, e = edge(shape, t), c = Math.max(1, Math.min(5, Math.round(e.hw / 74)))
    for (let j = 0; j < c; j++) {
      const q = c === 1 ? 0 : (j / (c - 1)) * 2 - 1
      out.push([Math.round(e.cx + q * e.hw * 0.74 + (i % 2 ? 0 : c === 1 ? 0 : 0)), Math.round(e.y + 26 - Math.abs(q) * -14 + (j % 2) * 16)])
    }
  }
  return out
}

const tier = (S: Shape, shape: string, i: number, d: Tree) => {
  const t0 = Math.max(0, (i - 0.35 - d.density * 0.12) / S.n), t1 = (i + 1) / S.n
  const a = edge(shape, t0), b = edge(shape, t1), r = rnd(i * 31 + shape.length * 7 + d.density)
  const tw = i === 0 ? 6 : a.hw * 0.34, tips = Math.max(2, Math.round((S.tips + d.density) * (0.45 + 0.6 * t1)))
  const drop = 26 + 24 * t1, left: Pt[] = [[a.cx - tw, a.y]], L1: Pt[] = []
  const y1 = b.y + 14
  left.push([b.cx - b.hw * 0.52, a.y + (y1 - a.y) * 0.56])
  const N = tips * 2
  for (let j = 0; j <= N; j++) {
    const q = (j / N) * 2 - 1, bow = (1 - q * q) * 34 * (0.4 + t1 * 0.8), isTip = j % 2 === 0
    const lift = Math.abs(q) ** 3 * S.lift * b.hw * 0.55
    L1.push([b.cx + q * b.hw * (isTip ? 1 : 0.985), y1 + bow - lift + (isTip ? drop * (Math.abs(q) > 0.95 ? 0.15 : 0.55 + r() * 0.5) : -drop * (0.12 + r() * 0.22))])
  }
  const right: Pt[] = [[b.cx + b.hw * 0.52, a.y + (y1 - a.y) * 0.56], [a.cx + tw, a.y]]
  const path = sm([...left, ...L1, ...right], true, 0.13)
  const base = mix('#1D524A', '#3C8570', 1 - t1 * 0.85)
  // needles follow the fall of the bough
  const need = (seed: number, col: string, n: number, w: number, op: number, y0 = 0, yr = 1) => {
    const q = rnd(seed + i * 17)
    let s = ''
    for (let k = 0; k < n; k++) {
      const u = q() * 2 - 1, v = y0 + q() * yr, x = a.cx + (b.cx - a.cx) * v + u * (tw + (b.hw - tw) * v) * 0.97, y = a.y + (y1 + 38 - a.y) * v
      const ang = Math.PI / 2 - u * 0.95 + (q() - 0.5) * 0.5, l = 15 + q() * 17
      s += `M${x.toFixed(0)} ${y.toFixed(0)}l${(Math.cos(ang) * l).toFixed(0)} ${(Math.sin(ang) * l).toFixed(0)}`
    }
    return L(s, col, w, op)
  }
  const m = Math.round((34 + d.density * 22) * (0.4 + t1))
  let g = P(path, base, { sh: 13, hi: 0, dark: '#0F3540', so: 0.6, in: need(3, dk(base, 0.4), m, 5, 0.5, 0, 0.55) + need(9, lt(base, 0.18), m, 4, 0.55, 0.25, 0.8) + need(5, lt(base, 0.36), Math.round(m * 0.55), 3, 0.5, 0.5, 0.55) })
  // snow sits on the bough tips and shoulders
  if (d.snow > 0) {
    const tipsPts = L1.filter((_, j) => j % 2 === 0)
    tipsPts.forEach((p, j) => {
      if (d.snow === 1 && (j + i) % 2) return
      const q = tipsPts.length > 1 ? (j / (tipsPts.length - 1)) * 2 - 1 : 0, w = (22 + 15 * t1) * (d.snow === 3 ? 1.5 : 1.08) * (0.85 + r() * 0.3)
      g += G(snowcap(-w, 6, w, 6, 11 + d.snow * 5, j + i * 5, 0.42), at(p[0] - q * w * 0.66, p[1] - 30 - t1 * 6, 1, q * 27))
    })
    if (d.snow >= 2 && i > 0) {
      const c = d.snow === 3 ? 3 : 2
      for (let j = 0; j < c; j++) { const q = (j + 0.5) / c * 2 - 1 + (r() - 0.5) * 0.3, v = 0.42 + r() * 0.2, x = a.cx + (b.cx - a.cx) * v + q * (tw + (b.hw - tw) * v) * 0.62, y = a.y + (y1 - a.y) * v, w = 17 + 16 * t1 + d.snow * 3; g += G(snowcap(-w, 4, w, 4, 9 + d.snow * 3, j * 3 + i, 0.4), at(x, y, 1, q * 24)) }
    }
  }
  return g
}

/** Curves that wrap the tree: used by garlands and string lights. */
const wraps = (shape: string, n: number, off: number) => {
  const out: ((u: number) => Pt)[] = []
  for (let i = 0; i < n; i++) {
    const t = 0.16 + ((i + off) / n) * 0.8, dir = i % 2 ? 1 : -1, a = edge(shape, t - 0.03), b = edge(shape, t + 0.035)
    const x0 = (dir < 0 ? a : b).cx - (dir < 0 ? a : b).hw * 0.8, x1 = (dir < 0 ? b : a).cx + (dir < 0 ? b : a).hw * 0.8
    const y0 = (dir < 0 ? a : b).y + 6, y1 = (dir < 0 ? b : a).y + 6, sag = 26 + edge(shape, t).hw * 0.17
    out.push(u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(Math.PI * u) * sag])
  }
  return out
}
const along = (fn: (u: number) => Pt, k = 14) => sm(Array.from({ length: k + 1 }, (_, i) => fn(i / k)), false)
const garland = (k: string, c: string, shape: string) => {
  if (k === 'none') return ''
  return wraps(shape, 4, 0.18).map((fn, wi) => {
    const len = Math.abs(fn(1)[0] - fn(0)[0]), d = along(fn)
    if (k === 'ribbon') {
      const top: Pt[] = [], bot: Pt[] = []
      for (let i = 0; i <= 16; i++) { const u = i / 16, [x, y] = fn(u), w = (13 + Math.sin(u * 9 + wi) * 3) * Math.min(1, 0.12 + Math.sin(Math.PI * u) * 2.4); top.push([x, y - w]); bot.unshift([x, y + w]) }
      return P(sm([...top, ...bot], true, 0.16), c, { sh: 7, hi: 3.4, in: G(L(d, GOLD, 2.6, 0.9), 'translate(0 -7)') + G(L(d, GOLD, 2.6, 0.9), 'translate(0 8)') })
    }
    const step = k === 'paper' ? 27 : k === 'popcorn' ? 21 : k === 'candy' ? 25 : 16, n = Math.max(4, Math.round(len / step))
    let s = k === 'paper' ? '' : L(d, dk(c, 0.3), 2.4, 0.7)
    for (let i = 0; i <= n; i++) {
      const [x, y] = fn(i / n)
      if (k === 'beads') s += C(x, y, i % 4 ? 6.6 : 10, i % 4 ? 6.6 : 10, i % 4 ? GOLD : c, { sh: 2.6, hi: 1.6, seed: i })
      else if (k === 'popcorn') s += i % 5 === 2 ? C(x, y, 8, 8, c, { sh: 3, hi: 0 }) + O(x - 3, y - 3, 2, '#fff', 0.8) : P(sm([[x - 10, y], [x - 4, y - 10], [x + 6, y - 8], [x + 10, y + 1], [x + 3, y + 9], [x - 7, y + 8]], true, 0.24), '#FFF6DC', { sh: 3, hi: 0, dark: '#D9A95F' })
      else if (k === 'candy') s += i % 2 ? P(`M${x - 12} ${y}l-9 -7v14ZM${x + 12} ${y}l9 -7v14Z`, c, { sh: 2, hi: 0 }) + C(x, y, 11, 10, CREAM, { sh: 3, hi: 0, dark: '#A58C86', in: L(`M${x - 8} ${y - 10}q8 8 2 20M${x + 3} ${y - 11}q8 9 1 22`, c, 4.4) }) : ''
      else s += L(`M${x - 15} ${y}a15 11 0 1 0 30 0a15 11 0 1 0 -30 0`, [c, CREAM, GOLD][i % 3] === CREAM ? '#E8D9B8' : dk([c, CREAM, GOLD][i % 3], 0.25), 9) + L(`M${x - 15} ${y - 1.5}a15 11 0 1 0 30 0a15 11 0 1 0 -30 0`, [c, CREAM, GOLD][i % 3], 6)
    }
    return s
  }).join('')
}
/** A few bulbs that twinkle in the live preview, drawn on their own light layer so the tree itself never repaints. */
export const twinkles = (t: Tree) => {
  if (t.lights === 'none') return ''
  return wraps(t.shape, 5, 0.62).map((fn, w) => { const n = 2 + w; return Array.from({ length: n }, (_, i) => { const [x, y] = fn((i + 0.5) / n); return `<g class="twk" style="animation-delay:-${((i * 0.77 + w * 0.53) % 2.6).toFixed(2)}s">${glow(x, y + 8, 58, t.lights === 'frost' ? 'gi' : 'gw')}</g>` }).join('') }).join('')
}
const lights = (k: string, shape: string) => {
  if (k === 'none') return ''
  const sets: Record<string, string[]> = { warm: ['#FFD98A'], party: ['#E8504F', '#FFD067', '#5FB98B', '#6FC0E4', '#F2A09B'], frost: ['#E6F8FF'], lantern: ['#F0B94A', '#D9723B'] }
  const cols = sets[k] ?? sets.warm
  return wraps(shape, 5, 0.62).map((fn, wi) => {
    const len = Math.abs(fn(1)[0] - fn(0)[0]), n = Math.max(3, Math.round(len / (k === 'lantern' ? 74 : 46)))
    let s = L(along(fn), '#14403A', 3.4, 0.9)
    for (let i = 0; i <= n; i++) {
      const [x, y] = fn(i / n), c = cols[(i + wi) % cols.length]
      s += glow(x, y + 8, k === 'lantern' ? 44 : 30, k === 'frost' ? 'gi' : 'gw')
      s += k === 'lantern' ? G(R(-7, 0, 14, 5, 2, '#7C4426', { sh: 1, hi: 0 }) + P('M-11 5H11L14 16L9 28H-9L-14 16Z', '#FFE2A0', { sh: 3, hi: 0, dark: c, so: 0.9 }) + L('M-4 5V28M4 5V28', '#7C4426', 1.8) + R(-8, 27, 16, 5, 2, '#7C4426', { sh: 1, hi: 0 }), at(x, y)) : R(x - 3.6, y - 1, 7.2, 6, 2, '#2D5148', { sh: 0, hi: 0 }) + P(sm([[x - 4.6, y + 5], [x + 4.6, y + 5], [x + 7, y + 12], [x, y + 21], [x - 7, y + 12]], true, 0.2), c, { sh: 2, hi: 1.6, light: '#FFFFFF' })
    }
    return s
  }).join('')
}
export const topper = (k: string) => {
  switch (k) {
    case 'star': return glow(0, -26, 130) + P(starPath(66, 0.48, 5, 0, -24), '#F6CA70', { sh: 10, hi: 5, dark: '#B8662E', in: [0, 1, 2, 3, 4].map(i => { const a = -1.57 + i * 1.2566; return D(`M0 -24L${Math.cos(a) * 66} ${-24 + Math.sin(a) * 66}L${Math.cos(a + 0.628) * 32} ${-24 + Math.sin(a + 0.628) * 32}Z`, '#fff', 0.3) }).join('') })
    case 'bow': return G(item('bowtie', 1.12), 'translate(0 -6)')
    case 'flake': return glow(0, -26, 120, 'gi') + G(item('flake', 1.2), 'translate(0 -26)')
    case 'crown': return P('M-46 10L-58 -48L-30 -26L-17 -64L0 -34L17 -64L30 -26L58 -48L46 10Q0 -4 -46 10Z', GOLD, { sh: 7, hi: 4, dark: '#A9582A' }) + [[-58, -52], [-17, -68], [17, -68], [58, -52]].map(([x, y]) => C(x, y, 7, 7, CRAN, { sh: 2, hi: 0 })).join('') + O(0, -6, 7, '#7FC1DB') + O(-24, -4, 5, CRAN) + O(24, -4, 5, CRAN)
    case 'robin': return L('M-30 16Q0 4 34 14', WOOD, 6) + P('M-40 -8Q-66 -4 -76 8Q-56 12 -40 8Z', '#7C5B48', { sh: 3, hi: 0 }) + P('M-44 -6Q-34 -48 4 -54Q36 -52 36 -24Q36 8 0 12Q-30 12 -44 -6Z', '#8C6A55', { sh: 7, hi: 3, in: P('M4 -38Q36 -40 36 -14Q32 12 4 12Q-14 4 -8 -18Q-4 -34 4 -38Z', '#D9582F', { sh: 4, hi: 0 }) }) + P('M34 -34l18 6l-17 5Z', '#E9A23B', { sh: 1, hi: 0 }) + O(20, -36, 4, '#26323E') + O(19, -37.5, 1.4, '#fff') + P('M-34 -12Q-20 -34 4 -24Q-4 0 -30 0Z', '#6E5142', { sh: 3, hi: 2 })
    case 'snowy': return G(item('minisnow', 1.15), 'translate(0 -44)')
    default: return ''
  }
}
const stand = (k: string, c: string) => {
  const mound = snowcap(-84, -84, 84, -84, 22, 4)
  switch (k) {
    case 'basket': return P('M-104 -92H104L82 6Q0 16 -82 6Z', '#C08A55', { sh: 13, hi: 5, in: [0, 1, 2, 3, 4].map(j => L(Array.from({ length: 12 }, (_, i) => `M${-110 + i * 20 + (j % 2) * 10} ${-84 + j * 20}q9 -9 18 0`).join(''), '#8A5A3C', 5, 0.65)).join('') }) + R(-112, -104, 224, 22, 10, '#D8A873', { sh: 6, hi: 4 }) + mound + G(item('bowtie', 0.72), at(0, -44))
    case 'skirt': return P('M-96 -76Q0 -100 96 -76Q150 -40 196 2Q0 40 -196 2Q-150 -40 -96 -76Z', c, { sh: 13, hi: 5, in: L('M-150 -26Q0 6 150 -26', CREAM, 5) + Array.from({ length: 9 }, (_, i) => D(starPath(11, 0.46, 6, -132 + i * 33, -4 + Math.sin(i / 8 * Math.PI) * 10), CREAM)).join('') }) + P(sm([[-204, 0], [-140, 14], [-70, 22], [0, 26], [70, 22], [140, 14], [204, 0], [200, 24], [100, 40], [0, 46], [-100, 40], [-200, 24]]), '#FBF4E6', { sh: 5, hi: 0, dark: '#8FB4CB' })
    case 'copper': return P('M-92 -94Q-128 -40 -72 6Q0 18 72 6Q128 -40 92 -94Z', '#C97B45', { sh: 15, hi: 6, dark: '#6E2F22', in: Array.from({ length: 24 }, (_, i) => O(-96 + (i % 8) * 27 + (Math.floor(i / 8) % 2) * 13, -70 + Math.floor(i / 8) * 25, 7, '#E3A06A', 0.4)).join('') }) + R(-104, -106, 208, 20, 9, '#DD9A5F', { sh: 5, hi: 4, dark: '#6E2F22' }) + mound
    case 'crate': return R(-100, -94, 200, 100, 5, '#B98255', { sh: 12, hi: 4, in: L('M-100 -62H100M-100 -28H100', '#7C4E31', 4.5) + brush(5, -100, -92, 190, 90, '#8A5A3C', 14, 50, 2.6, 0.4, 0.02) }) + R(-108, -96, 22, 106, 4, '#A3724D', { sh: 5, hi: 3 }) + R(86, -96, 22, 106, 4, '#A3724D', { sh: 5, hi: 3 }) + mound + D(heartPath(18, 0, -44), '#7C4E31', 0.85)
    default: return P('M-96 -94H96L78 6Q0 18 -78 6Z', c, { sh: 14, hi: 5, in: D('M-100 -58Q0 -44 100 -58V-40Q0 -26 -100 -40Z', CREAM) + L('M-90 -12Q0 2 90 -12', dk(c, 0.3), 4, 0.6) }) + R(-104, -106, 208, 20, 9, lt(c, 0.14), { sh: 5, hi: 4 }) + mound
  }
}
export const tree = (t: Tree) => {
  const S = SHAPE[t.shape] ?? SHAPE.classic, c = DYES[t.garC as Dye] ?? CRAN
  let s = `<ellipse cx="0" cy="4" rx="${S.w * 0.95}" ry="36" fill="url(#gs)"/>` + R(-26, -TRUNK - 60, 52, 150, 6, WOOD, { sh: 10, hi: 4, in: L('M-10 -190V0M8 -190V0', dk(WOOD, 0.4), 4, 0.5) }) + stand(t.stand, c)
  let b = ''
  for (let i = S.n - 1; i >= 0; i--) b += tier(S, t.shape, i, t)
  const [tx, ty] = tip(t.shape)
  s += b + lights(t.lights, t.shape) + garland(t.garland, c, t.shape) + G(topper(t.topper), at(tx, ty + 6, 1, t.shape === 'whimsy' ? 16 : 0))
  return s
}
