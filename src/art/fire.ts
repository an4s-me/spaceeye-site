import type { Item, Man } from '../../shared/scene'
import { mix, rnd } from './paint'

/**
 * New Year's fireworks over the river. One function of time that comes round every LOOP seconds, so the studio, the still card and the
 * video all show the very same sky. Everything is worked out from the clock; nothing is remembered between two pictures.
 */
export const LOOP = 6
/** The moment that looks best standing still: the year is written and two more have just opened beside it. */
export const BEST = 4.3

const GOLD = '#FFCF6B', RED = '#FF6A5E', ICE = '#8EE4FF', ROSE = '#FFA9C6', LIME = '#CDEB7E', VIOLET = '#C6A4FF', WARM = '#FFF1C9'
type Kind = 'peony' | 'willow' | 'ring' | 'sign'
type Burst = { t: number; x: number; y: number; r: number; n: number; c: [string, string]; kind: Kind; seed: number; life: number; to?: [number, number][] }

// ---------- the year, dot by dot ----------
const walk = (p: [number, number][], step: number) => { const out: [number, number][] = []; let left = 0; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], l = Math.hypot(c - a, d - b); let s = left; while (s <= l) { out.push([a + ((c - a) * s) / l, b + ((d - b) * s) / l]); s += step } left = s - l } return out }
const bow = (cx: number, cy: number, rx: number, ry: number, a: number, b: number, n = 30): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const q = a + ((b - a) * i) / n; return [cx + Math.cos(q) * rx, cy + Math.sin(q) * ry] })
const DIGIT: Record<string, [number, number][]> = {
  '0': bow(0, 0, 50, 76, -Math.PI / 2, Math.PI * 1.5, 48),
  '2': [...bow(0, -30, 47, 46, -Math.PI * 1.04, Math.PI * 0.16, 26), [-48, 76], [50, 76]],
  '7': [[-48, -76], [50, -76], [-12, 78]],
  '8': [...bow(0, -36, 38, 38, Math.PI / 2, -Math.PI * 1.5, 30), ...bow(0, 38, 47, 40, -Math.PI / 2, Math.PI * 1.5, 34)]
}
const YEAR = '2027', SKY: Burst[] = [
  { t: 0.3, x: 150, y: 600, r: 262, n: 44, c: [RED, GOLD], kind: 'peony', seed: 3, life: 1.9 },
  { t: 0.85, x: 930, y: 470, r: 318, n: 38, c: [GOLD, WARM], kind: 'willow', seed: 5, life: 2.6 },
  { t: 1.5, x: 470, y: 420, r: 236, n: 40, c: [ICE, VIOLET], kind: 'peony', seed: 8, life: 1.8 },
  { t: 1.95, x: -90, y: 430, r: 270, n: 42, c: [VIOLET, ROSE], kind: 'peony', seed: 12, life: 1.9 },
  { t: 2.3, x: 1170, y: 640, r: 260, n: 42, c: [LIME, WARM], kind: 'peony', seed: 13, life: 1.9 },
  { t: 2.55, x: 760, y: 560, r: 190, n: 34, c: [ROSE, WARM], kind: 'ring', seed: 17, life: 1.4 },
  { t: 3.7, x: 74, y: 452, r: 238, n: 42, c: [ROSE, GOLD], kind: 'peony', seed: 21, life: 1.9 },
  { t: 3.86, x: 1000, y: 380, r: 252, n: 42, c: [ICE, WARM], kind: 'peony', seed: 22, life: 1.9 },
  { t: 4.5, x: 1290, y: 560, r: 240, n: 40, c: [RED, GOLD], kind: 'peony', seed: 31, life: 1.8 },
  { t: 4.75, x: -190, y: 660, r: 260, n: 36, c: [GOLD, WARM], kind: 'willow', seed: 33, life: 2.3 },
  ...[...YEAR].map((d, i): Burst => ({ t: 3.2 + i * 0.13, x: 256 + i * 163, y: 612, r: 0, n: 0, c: [GOLD, WARM], kind: 'sign', seed: 40 + i, life: 2.6, to: walk(DIGIT[d] ?? DIGIT['0'], 11).map(([x, y]) => [x * 1.2, y * 1.2]) }))
]
const RISE = 0.55, HORIZON = 1130

// ---------- light ----------
const dots = new Map<string, HTMLCanvasElement>()
const dot = (c: string) => { let d = dots.get(c); if (!d) { d = document.createElement('canvas'); d.width = d.height = 64; const x = d.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.1, mix(c, '#FFFFFF', 0.55)); g.addColorStop(0.24, c + 'E6'); g.addColorStop(0.5, c + '4D'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); dots.set(c, d) } return d }
const hazes = new Map<string, HTMLCanvasElement>()
const haze = (c: string) => { let d = hazes.get(c); if (!d) { d = document.createElement('canvas'); d.width = d.height = 128; const x = d.getContext('2d')!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, c + 'CC'); g.addColorStop(0.35, c + '59'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); hazes.set(c, d) } return d }
const star = (() => { let d: HTMLCanvasElement | null = null; return () => { if (!d) { d = document.createElement('canvas'); d.width = d.height = 48; const x = d.getContext('2d')!, g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, '#FFF6CF'); g.addColorStop(0.3, '#FFD968'); g.addColorStop(0.62, '#F7AE2B'); g.addColorStop(1, '#F7AE2B00'); x.fillStyle = g; x.fillRect(0, 0, 48, 48) } return d } })()
const clamp = (v: number) => Math.max(0, Math.min(1, v)), out3 = (v: number) => 1 - (1 - v) ** 3
const spark = (c: CanvasRenderingContext2D, col: string, x: number, y: number, r: number, a: number) => { if (a < 0.02) return; c.globalAlpha = Math.min(1, a); c.drawImage(dot(col), x - r, y - r, r * 2, r * 2) }
type Ray = { a: number; l: number; w: number; p: number; in: boolean }
const rays = new Map<number, Ray[]>()
const raysOf = (b: Burst) => { let l = rays.get(b.seed); if (!l) { const r = rnd(b.seed); l = Array.from({ length: b.n }, (_, i) => { const inner = b.kind === 'peony' && i % 3 === 2; return { a: ((i + (r() - 0.5) * 0.5) / b.n) * Math.PI * 2, l: b.kind === 'ring' ? 0.96 + r() * 0.06 : inner ? 0.5 + r() * 0.12 : 0.86 + r() * 0.16, w: 0.8 + r() * 0.5, p: r() * 7, in: inner } }); rays.set(b.seed, l) } return l }

const rocket = (c: CanvasRenderingContext2D, b: Burst, u: number) => {
  // it climbs from behind the roofs, slows, and goes out just before it opens
  const x0 = b.x + (540 - b.x) * 0.06, at = (v: number): [number, number] => { const q = 1 - (1 - v) ** 1.7; return [x0 + (b.x - x0) * q, HORIZON + (b.y - HORIZON) * q] }
  for (let i = 0; i < 11; i++) { const v = u - i * 0.03; if (v < 0) break; const [x, y] = at(v); spark(c, i ? GOLD : WARM, x + Math.sin(i * 2.4 + u * 40) * i * 0.4, y, 17 - i * 1.1, (1 - i / 11) * clamp((1 - u) * 6)) }
}
const open = (c: CanvasRenderingContext2D, b: Burst, age: number) => {
  const u = age / b.life; if (u >= 1) return
  const flash = (r: number, a: number) => { if (a < 0.01) return; c.globalAlpha = Math.min(1, a); c.drawImage(haze(b.c[0]), b.x - r, b.y - r, r * 2, r * 2); /* and once more in the river */ c.globalAlpha = Math.min(1, a * 0.75); c.drawImage(haze(b.c[0]), b.x - r * 0.42, 1165, r * 0.84, 300) }
  if (b.kind === 'sign') {
    flash(230, 0.6 * (1 - clamp(age / 0.5)) + 0.22 * (1 - u))
    const q = out3(clamp(age / 0.4)), end = clamp((age - 1.75) / 0.85), full = (1 - end) ** 1.3, at = b.to!.map(([x, y], i): [number, number] => [b.x + x * q, b.y + y * q + 46 * end * end + (i % 3) * 8 * end])
    for (const [x, y] of at) spark(c, '#FF9A2E', x, y, 34, full * 0.3)
    // the stars themselves lie over the glow instead of adding to it, which is what keeps them gold
    c.globalCompositeOperation = 'source-over'; at.forEach(([x, y], i) => { const r = (i % 4 ? 11 : 13) - 4 * end; c.globalAlpha = full * (0.8 + 0.2 * Math.sin(age * 17 + i * 2.1)); c.drawImage(star(), x - r, y - r, r * 2, r * 2) }); c.globalCompositeOperation = 'lighter'
    return
  }
  flash(b.r * 1.7, 0.75 * (1 - clamp(age / 0.6)) ** 1.5 + 0.2 * (1 - u))
  const willow = b.kind === 'willow', fall = (v: number) => (willow ? 260 : 80) * v * v, R = (v: number) => b.r * out3(clamp(v * (willow ? 1.15 : 1.5))), fade = (1 - u) ** (willow ? 0.85 : 0.75), N = willow ? 9 : 6, gap = willow ? 0.05 : 0.042, L = raysOf(b)
  c.lineCap = 'round'
  // the streaks, tail first: every step of the way is one stroke for the whole burst
  for (const inner of [false, true]) { if (inner && b.kind !== 'peony') break; c.strokeStyle = inner ? b.c[1] : b.c[0]; for (let i = N; i > 0; i--) { const v0 = Math.max(0, u - i * gap), v1 = Math.max(0, u - (i - 1) * gap); if (v1 <= 0) continue; c.globalAlpha = fade * (1 - (i - 1) / N) ** 1.5 * 0.85; c.lineWidth = 5.4 - (i - 1) * (4 / N); c.beginPath(); for (const y of L) { if (y.in !== inner) continue; const cx = Math.cos(y.a) * y.l, cy = Math.sin(y.a) * y.l * 0.97; c.moveTo(b.x + cx * R(v0), b.y + cy * R(v0) + fall(v0)); c.lineTo(b.x + cx * R(v1), b.y + cy * R(v1) + fall(v1)) } c.stroke() } }
  for (const y of L) { const r = R(u), x = b.x + Math.cos(y.a) * y.l * r, h = b.y + Math.sin(y.a) * y.l * 0.97 * r + fall(u); spark(c, y.in ? b.c[1] : b.c[0], x, h, 15 * y.w, fade * (u > 0.5 ? 0.5 + 0.5 * Math.sin(age * 27 + y.p) : 1)); if (u > 0.45 && !willow) spark(c, WARM, x + Math.sin(y.p * 9) * 16, h + Math.cos(y.p * 7) * 16, 9, fade * Math.max(0, Math.sin(age * 34 + y.p * 3))) }
}
/** The sky writes the year unless somebody is already wearing it. */
export const skyYear = (men: Man[], items: Item[]) => !men.some(m => (m.hat === 'h2027' && !m.off.includes('hat')) || (m.glasses === 'g2027' && !m.off.includes('glasses'))) && !items.some(i => i.k === 'b27' && !i.h)
/** Paints the sky at second `t`, in scene units, over a backdrop that is already there. `low` hangs the year that much lower, for screens where something covers the top of the sky. */
export const fire = (c: CanvasRenderingContext2D, t: number, year = true, low = 0) => {
  const now = ((t % LOOP) + LOOP) % LOOP; c.save(); c.globalCompositeOperation = 'lighter'
  for (const s of SKY) { const sign = s.kind === 'sign', b = sign && low ? { ...s, y: s.y + low } : s; for (const k of year || !sign ? [now, now + LOOP] : []) { const age = k - b.t; if (age >= 0) open(c, b, age); else if (age > -RISE) rocket(c, b, 1 + age / RISE) } }
  c.restore()
}
