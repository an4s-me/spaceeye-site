import type { Track, TrackId } from '../../shared/track'
import { roomOf, type PropId } from './props'
/** What stands beside each track, worked out from its plan. The same list every time, so everybody drives through the same place. */
export type Item = { id: PropId; x: number; y: number; z: number; ry: number; s: number }
export type Span = { a: [number, number, number]; b: [number, number, number] }
const rnd = (n: number) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q) }
/** How the ground rises beside the road, by the look of the stretch: height of the snow bank, and whether houses stand right behind it. */
export const BANK: Record<string, number> = { river: 62, bridge: 0, lane: 34, souq: 18, square: 46, planks: 0, alley: 22, yard: 60, corridor: 0, class: 0, pitch: 66, buses: 58, books: 60, goal: 40, village: 74, climb: 96, cave: 50, ridge: 60, pines: 104, lake: 44, gap: 40 }
/** Water or a long way down under these. */
export const HANGS = new Set(['bridge', 'planks', 'gap'])
export const decorate = (T: Track, id: TrackId, dense = 1) => {
  const L: Item[] = [], spans: Span[] = []; let n = 0
  /** Is there room beside every road at this height? */
  const clear = (x: number, y: number, h: number, r: number, skip = -1) => T.ribs.every((R, k) => { if (k === skip) return true; for (let i = 0; i < R.n; i += 2) if (Math.abs(R.h[i] - h) < 330 && (R.x[i] - x) ** 2 + (R.y[i] - y) ** 2 < (R.w[i] + R.edge + r) ** 2) return false; return true })
  const at = (k: number, s: number, side: number, off: number) => { const R = T.ribs[k], i = Math.min(R.n - 1, Math.floor((((s % R.len) + R.len) % R.len) / R.step)), q = T.point(k, s, side * (R.w[i] + R.edge + off)); return { ...q, i } }
  /** Beside the road, looking at it. */
  const put = (p: PropId, k: number, s: number, side: number, off: number, o: { s?: number; turn?: number; free?: boolean; sink?: number } = {}) => { const z = o.s ?? 1, r = roomOf(p) * z, R = T.ribs[k]; /* trees step back from the inside of a bend, where they would stand between the camera and the road */ if (!o.free && /^(pine|rock)/.test(p)) { let c = 0; for (const d of [-200, 0, 200, 420]) { const b = R.bend[(Math.floor((s + d) / R.step) + R.n * 2) % R.n] * side; if (b > c) c = b } off += Math.min(190, Math.max(0, c - 0.00025) * 260000) } const q = at(k, s, side, off), h = R.h[q.i]; if (!o.free && !clear(q.x, q.y, h, Math.min(r, off) * 0.94)) return false; L.push({ id: p, x: q.x, y: h - (o.sink ?? 0), z: q.y, ry: Math.atan2(q.ty * side, -q.tx * side) + (o.turn ?? 0), s: z }); return true }
  /** Across the road, standing on both sides of it. */
  const over = (p: PropId, k: number, s: number, z = 1) => { const q = T.point(k, s, 0), R = T.ribs[k]; L.push({ id: p, x: q.x, y: R.h[q.i], z: q.y, ry: Math.atan2(q.tx, q.ty) + Math.PI, s: (z * (R.w[q.i] + R.edge)) / 470 }) }
  const wire = (k: number, s: number, h = 330) => { const a = at(k, s, -1, 40), b = at(k, s + 60, 1, 40), y = T.ribs[k].h[a.i] + h; spans.push({ a: [a.x, y, a.y], b: [b.x, y, b.y] }) }
  T.ribs.forEach((R, k) => {
    for (let a = 0; a < R.n;) {
      const look = R.look[a]; let b = a; while (b < R.n && R.look[b] === look) b++; const s0 = a * R.step, s1 = b * R.step, len = s1 - s0, each = (gap: number, f: (s: number, i: number) => void, from = 0.5) => { for (let i = 0, s = s0 + gap * from; s < s1; i++, s += gap) { n++; f(s, i) } }
      const two = (f: (side: -1 | 1) => void) => { f(-1); f(1) }
      switch (look) {
        case 'river': each(430, (s, i) => { put(i % 3 === 1 ? 'palmf' : 'palm', k, s, -1, 60, { s: 0.95 + rnd(n) * 0.3, turn: rnd(n) * 6 }); if (i % 2) put('lamp', k, s + 200, -1, 34, { s: 1.5 }) }); each(400, (s, i) => { if (i % 4 === 3) { put('stall' + (i % 3), k, s, 1, 120, { s: 1.35 }); put('hearth', k, s + 210, 1, 96) } else put('house' + (i % 6), k, s, 1, 96, { s: 1.35 }); put('plain' + (i % 3), k, s + 160, 1, 520, { s: 1.6 }) }); each(860, s => wire(k, s)); break
        case 'bridge': { const m = (s0 + s1) / 2, d = len * 0.2; over('tower', k, m - d, 0.98); over('tower', k, m + d, 0.98); each(200, s => two(q => put('rail', k, s, q, -8, { free: true }))); each(520, s => two(q => put('lamp', k, s, q, 8, { s: 1.5, free: true }))); break }
        case 'lane': each(392, (s, i) => { put('house' + ((i * 5 + 2) % 6), k, s, -1, 52, { s: 1.32 }); put('house' + ((i * 5) % 6), k, s + 90, 1, 52, { s: 1.32 }); if (i % 2) { put('plain' + (i % 3), k, s, -1, 430, { s: 1.7 }); put('plain' + ((i + 1) % 3), k, s, 1, 430, { s: 1.7 }) } if (i % 3 === 1) put('heap', k, s + 190, i % 2 ? 1 : -1, -6, { s: 0.9 }) }); each(520, (s, i) => { wire(k, s, 350); put('lamp', k, s + 240, i % 2 ? 1 : -1, 8, { s: 1.5 }) }); break
        case 'souq': each(470, s => over('arch', k, s), 0.1); each(300, (s, i) => two(q => put('stall' + ((i * 2 + (q > 0 ? 1 : 0)) % 4), k, s, q, 66, { s: 1.25 }))); each(400, (s, i) => two(q => put('plain' + ((i + (q > 0 ? 1 : 0)) % 3), k, s, q, 190, { s: 1.5 }))); break
        case 'square': put('clock', k, s0 + len * 0.42, 1, 230, { s: 1.45 }); put('giant', k, s0 + len * 0.62, -1, 210, { s: 1.4 }); each(420, (s, i) => { two(q => { if (!put(i % 2 ? 'palm' : 'stall' + ((i + (q > 0 ? 2 : 0)) % 4), k, s, q, 90, { s: i % 2 ? 1.1 : 1.35, turn: i % 2 ? rnd(n) * 6 : 0 })) return }); put('plain' + (i % 3), k, s, 1, 620, { s: 1.8 }); put('plain' + ((i + 1) % 3), k, s, -1, 640, { s: 1.8 }) }); each(560, s => wire(k, s, 360)); break
        case 'planks': each(200, s => two(q => put('plank', k, s, q, -4, { free: true }))); each(640, (s, i) => { two(q => put('post2', k, s, q, 16, { free: true, s: 1.15, turn: q > 0 ? Math.PI / 2 : -Math.PI / 2 })); put('boat', k, s + 180, i % 2 ? 1 : -1, 330, { free: true, s: 1.4, turn: rnd(n) * 6, sink: R.h[a] + 128 }) }); break
        case 'alley': each(350, (s, i) => { put('house' + ((i * 4 + 1) % 6), k, s, -1, 40, { s: 1.25 }); put('house' + ((i * 4 + 3) % 6), k, s + 60, 1, 40, { s: 1.25 }) }); each(420, s => wire(k, s, 320)); break
        // ---- the school ----
        case 'yard': each(900, (s, i) => { if (!put('facade', k, s, i % 2 ? 1 : -1, 250, { s: 1.35 })) put('bookw', k, s, i % 2 ? 1 : -1, 160) }); each(300, (s, i) => { const q = i % 2 ? 1 : -1; put(['pencil', 'lamp', 'hoop', 'palm', 'pencil'][i % 5], k, s, q, 60, { s: i % 5 === 1 ? 1.6 : i % 5 === 3 ? 1.15 : 1.1 }); if (i % 6 === 2) put('desk', k, s + 120, -q, 130, { turn: 0.3 }) }); each(700, s => wire(k, s, 330)); break
        case 'corridor': case 'class': each(400, (s, i) => two(q => put(look === 'class' ? (i % 2 ? 'board' : 'bay') : i % 4 === 2 && q > 0 ? 'board' : 'bay', k, s, q, 10, { free: true, s: 1.02 }))); each(800, s => over('beam', k, s, 0.96), 0.4); if (look === 'class') each(620, (s, i) => put(i % 2 ? 'bookw' : 'desk', k, s, i % 4 < 2 ? 1 : -1, -92, { free: true, s: 0.62 })); break
        case 'pitch': each(760, (s, i) => { put(['goal', 'bookw', 'hoop'][i % 3] as PropId, k, s + 260, -1, 170, { s: [1.5, 1.1, 1.7][i % 3] }) }); each(1500, s => put('palm', k, s + 700, 1, 300, { s: 1.4 })); each(520, (s, i) => { put(i % 2 ? 'books' : 'pencil', k, s, 1, 90, { s: 1.15 }); put('flag', k, s + 200, 1, 40, { s: 1.6 }); if (i % 3 === 0) put('lamp', k, s + 90, 1, 60, { s: 2 }) }); each(1100, (s, i) => put('facade', k, s, i % 3 === 2 ? -1 : 1, 420, { s: 1.6 })); break
        case 'goal': { const q = T.point(k, R.len * 0.5, 0); L.push({ id: 'goal', x: q.x, y: q.h, z: q.y, ry: Math.atan2(q.tx, q.ty) + Math.PI, s: 1 }) } break
        case 'buses': each(560, (s, i) => { two(q => { if (i % 2 === (q > 0 ? 0 : 1)) put('bus', k, s, q, 130, { s: 1.35, turn: 0.12 }); else put('canteen', k, s, q, 130, { s: 1.4 }) }); put('lamp', k, s + 270, i % 2 ? 1 : -1, 40, { s: 1.6 }) }); each(800, s => wire(k, s)); break
        case 'books': each(330, (s, i) => two(q => put((i + (q > 0 ? 1 : 0)) % 3 ? 'bookw' : 'pencil', k, s, q, 96, { s: 0.95 + rnd(n + q) * 0.35, turn: rnd(n * 3 + q) * 0.5 }))); break
        // ---- the mountain ----
        case 'village': each(620, (s, i) => two(q => { put('cabin', k, s, q, 130, { s: 1.4 }); put('pine' + (i % 3), k, s + 300, q, 130, { s: 1.1 }); put('post2', k, s + 180, q, 26, { s: 1.15, turn: Math.PI }) })); each(560, s => wire(k, s, 330)); break
        case 'climb': case 'pines': each(250, (s, i) => two(q => { put('pine' + ((i + (q > 0 ? 1 : 0)) % 3), k, s, q, 74 + rnd(n + q) * 150, { s: 0.95 + rnd(n * 2 + q) * 0.55, turn: rnd(n) * 6 }); if (i % 4 === 1) put('rock' + (i % 2), k, s + 120, q, 130 + rnd(n) * 80, { turn: rnd(n) * 6 }); if (i % 3 === 2) put('pine' + (i % 3), k, s, q, 420 + rnd(n + q * 3) * 260, { s: 1.4, turn: rnd(n) * 5 }) })); each(620, (s, i) => put('post2', k, s, i % 2 ? 1 : -1, 14, { s: 1.15, turn: Math.PI })); break
        case 'cave': each(330, s => over('rib', k, s, 1.02), 0.2); each(300, (s, i) => put('gems', k, s, i % 2 ? 1 : -1, -26, { free: true, s: 0.72 + rnd(n) * 0.4 })); break
        case 'ridge': each(300, (s, i) => two(q => { const e = R.open[Math.min(R.n - 1, Math.floor(s / R.step))]; if (e === 2 || e === q) { put('flag', k, s, q, -30, { free: true, s: 1.1 }); return } put(i % 2 ? 'pine' + (i % 3) : 'rock1', k, s, q, 150, { s: 1.1 }) })); break
        case 'lake': each(480, (s, i) => two(q => { put('pine' + (i % 3), k, s, q, 160, { s: 1.2 }); if (i % 3 === 0) put('gems', k, s + 220, q, 60, { s: 0.8 }); put('post2', k, s + 240, q, 20, { s: 1.15, turn: Math.PI }) })); break
      }
      a = b
    }
    // boards on the outside of every tight bend, so nobody has to guess
    let last = -9999; for (let i = 0; i < R.n; i++) { const c = R.bend[i], s = i * R.step; if (Math.abs(c) < 0.00085 || s - last < 330 || HANGS.has(R.look[i]) || (!k && R.look[i] === 'cave')) continue; last = s; const side = c > 0 ? -1 : 1, q = at(k, s, side, -34); L.push({ id: 'arrow', x: q.x, y: R.h[q.i] + 8, z: q.y, ry: Math.atan2(q.ty * side, -q.tx * side) + (side > 0 ? 0 : Math.PI) * 0, s: side > 0 ? 1.05 : -1.05 }) }
  })
  // what stands on the road itself
  for (const p of T.posts) L.push({ id: p.look, x: p.x, y: p.h, z: p.y, ry: 0, s: 1 })
  { const q = T.point(0, T.start, 0); L.push({ id: 'gate', x: q.x, y: q.h, z: q.y, ry: Math.atan2(q.tx, q.ty) + Math.PI, s: (T.ribs[0].w[q.i] + 150) / 590 }) }
  void dense; void id; return { list: L, spans }
}
