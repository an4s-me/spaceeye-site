import { BRIDGE, FORDS, FORD_W, STREAM } from '../../shared/city'
import type { Land } from '../../shared/land'
import { HEART } from '../../shared/war'
import { GLOW } from './arms'
/** Too small to matter on the little map. */
const SMALL = new Set(['stream', 'lamp', 'fire', 'sled', 'cart', 'mound', 'gift', 'curb', 'pillar', 'heater', 'hoop', 'bell'])
const BASE = { city: '#9DBCE2', school: '#E9DAD2', eid: '#CBB8E4', snowy: '#A9D4D8' }, INK: Record<string, string> = { house: '#B9774C', stall: '#C93F42', palm: '#2F6A54', tree: '#1D6B4C', gift: '#E2A53A', fountain: '#6FA9D8', wall: '#2F8F8A', desk: '#C98B48', bus: '#F2B632', books: '#B5523F', canteen: '#C93F42', taps: '#7FA8C4', candy: '#F28CB8', arch: '#F0B541', glass: '#C8561E', pine: '#2F7560', rock: '#6F7C9A', cliff: '#5E6B8A', cabin: '#8F5C3A' }
/** The part that never moves is drawn once. */
const still = new Map<string, HTMLCanvasElement>()
const ground = (L: Land, W: number, H: number, k: number) => {
  const key = `${L.id}:${W}`, old = still.get(key); if (old) return old; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.fillStyle = BASE[L.id]; g.fillRect(0, 0, W, H); g.translate(-(L.x0 - 70) * k, -(L.y0 - 70) * k)
  if (L.deep) { g.strokeStyle = '#E6F4F6'; g.lineCap = g.lineJoin = 'round'; for (const [p, w] of L.ways) { g.lineWidth = w * k; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0] * k, q[1] * k) : g.moveTo(q[0] * k, q[1] * k))); g.stroke() } }
  for (const z of [...L.zones].reverse()) { if (z.k === 'warm') continue; g.fillStyle = { ice: '#D3EEFB', chute: '#4FB6D6', spin: '#F0B541', tile: '#D9C294', deep: '#8FB4CE', pack: L.id === 'snowy' ? '#E6F4F6' : '#EFE6F6' }[z.k]; g.beginPath(); if (z.t === 'e') g.ellipse(z.x * k, z.y * k, z.rx * k, z.ry * k, 0, 0, 7); else g.rect((z.x - z.w / 2) * k, (z.y - z.h / 2) * k, z.w * k, z.h * k); g.fill() }
  if (L.id === 'city') { g.fillStyle = '#5E97CC'; g.fillRect((L.x0 - 70) * k, (STREAM.y - STREAM.h / 2) * k, W, STREAM.h * k); g.fillStyle = '#C9DDF4'; for (const f of FORDS) g.fillRect((f - FORD_W / 2) * k, (STREAM.y - STREAM.h / 2) * k, FORD_W * k, STREAM.h * k); g.fillStyle = '#8A5A3C'; g.fillRect((BRIDGE.x - BRIDGE.w / 2) * k, (STREAM.y - 100) * k, BRIDGE.w * k, 200 * k) }
  for (const o of L.walls) { if (SMALL.has(o.k)) continue; g.fillStyle = INK[o.k] ?? '#F4F9FF'; if (o.t === 'r') g.fillRect((o.x - o.w / 2) * k, (o.y - o.h / 2) * k, o.w * k, o.h * k); else { g.beginPath(); g.arc(o.x * k, o.y * k, Math.max(2.4, o.r * k), 0, 7); g.fill() } }
  still.set(key, c); return c
}
export const drawMini = (c: HTMLCanvasElement, L: Land, s: { f: { id: string; x: number; y: number }[]; k: readonly (readonly [number, number, number, number?])[] }, you: string, tint: (id: string) => string, side: (id: string) => string | undefined) => {
  const g = c.getContext('2d'); if (!g) return; const W = c.width, H = c.height, k = Math.min(W / (L.x1 - L.x0 + 140), H / (L.y1 - L.y0 + 140)), ox = (W - (L.x1 - L.x0 + 140) * k) / 2, oy = (H - (L.y1 - L.y0 + 140) * k) / 2
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.save(); g.beginPath(); if (g.roundRect) g.roundRect(0, 0, W, H, 14); else g.rect(0, 0, W, H) /* Safari before 16 */; g.clip(); g.fillStyle = BASE[L.id]; g.fillRect(0, 0, W, H); g.drawImage(ground(L, Math.round((L.x1 - L.x0 + 140) * k), Math.round((L.y1 - L.y0 + 140) * k), k), ox, oy); g.translate(ox - (L.x0 - 70) * k, oy - (L.y0 - 70) * k)
  for (const [, x, y, q = 0] of s.k) { g.save(); g.translate(x * k, y * k); if (q) { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill() } g.fillStyle = q ? GLOW[q] : '#16A3E8'; if (q === HEART) { g.beginPath(); g.arc(-2.6, -1.4, 3.3, 0, 7); g.arc(2.6, -1.4, 3.3, 0, 7); g.moveTo(-5.7, 0.4); g.lineTo(0, 6.4); g.lineTo(5.7, 0.4); g.fill() } else { g.rotate(0.785); const z = q ? 4.6 : 3.2; g.fillRect(-z, -z, z * 2, z * 2) } g.restore() }
  for (const f of s.f) { g.fillStyle = tint(f.id); g.strokeStyle = side(f.id) ?? '#fff'; g.lineWidth = f.id === you ? 4 : 2.5; g.beginPath(); g.arc(f.x * k, f.y * k, f.id === you ? 8 : 6, 0, 7); g.fill(); g.stroke(); if (f.id === you) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(f.x * k, f.y * k, 11, 0, 7); g.stroke() } } g.restore()
}
