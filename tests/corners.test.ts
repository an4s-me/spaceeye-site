// TH-QA-04: nobody ends a step inside something solid, in any corner of any map, walking, sliding or being pushed; and nobody shivers there.
import { describe, expect, it } from 'vitest'
import { landOf, MAPS } from '../shared/maps'
import { RULES, slide, still, walk, War, type Body } from '../shared/war'
import { DEFAULT_MAN } from '../shared/scene'

const rnd = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
/** Measured here and not with the game's own ruler. */
const deep = (L: ReturnType<typeof landOf>, x: number, y: number, r: number) => { let m = Math.max(0, L.x0 + r - x, x - L.x1 + r, L.y0 + r - y, y - L.y1 + r); for (const o of L.walls) { const dx = Math.abs(x - o.x), dy = Math.abs(y - o.y); m = Math.max(m, o.t === 'c' ? o.r + r - Math.hypot(dx, dy) : dx <= o.w / 2 && dy <= o.h / 2 ? r + Math.min(o.w / 2 - dx, o.h / 2 - dy) : r - Math.hypot(Math.max(0, dx - o.w / 2), Math.max(0, dy - o.h / 2))) } return m }

describe.each(MAPS.map(m => [m]))('corners of %s', map => {
  const L = landOf(map), R = RULES.body
  it('walking and sliding into every wall from every side', () => {
    const q = rnd(11); let worst = 0, shiver = 0, lost = 0, runs = 0, stuck = 0; const at: string[] = []
    for (const o of L.walls) for (let i = 0; i < 28; i++) {
      const a = q() * 6.283, far = (o.t === 'c' ? o.r : Math.hypot(o.w, o.h) / 2) + 46 + q() * 90, b: Body = { ...still(), x: o.x + Math.cos(a) * far, y: o.y + Math.sin(a) * far }
      if (deep(L, b.x, b.y, R) > 0 || !L.reached(b.x, b.y)) continue; runs++
      const d = a + Math.PI + (q() - 0.5) * 1.7, m = { x: Math.cos(d), y: Math.sin(d) }, hz = [30, 60, 40][i % 3], track: [number, number][] = []; if (i % 2) slide(b, (d * 180) / Math.PI)
      for (let k = 0; k < hz * 1.6; k++) { if (i % 4 === 3 && k === Math.round(hz * 0.8)) slide(b, ((d + 0.6) * 180) / Math.PI); walk(L, b, m, 1 / hz); const e = deep(L, b.x, b.y, R); if (e > worst) { worst = e; at[0] = `${e.toFixed(2)} at ${b.x | 0},${b.y | 0}` } if (k > hz * 1.2) track.push([b.x, b.y]) }
      // held against a corner he stands still: long steps back and forth that lead nowhere are a shiver
      const net = Math.hypot(track.at(-1)![0] - track[0][0], track.at(-1)![1] - track[0][1]), path = track.slice(1).reduce((s, p, k) => s + Math.hypot(p[0] - track[k][0], p[1] - track[k][1]), 0); if (net < 3) stuck++; if (path - net > 12 && path > net * 3) { shiver++; at.push(`shiver ${path | 0}/${net | 0} from ${(o.x + Math.cos(a) * far) | 0},${(o.y + Math.sin(a) * far) | 0} dir ${m.x.toFixed(2)},${m.y.toFixed(2)} hz${hz} ends ${track.slice(-4).map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}`) }
// and never in a hole: from where he ends some direction leads away again
      let out = 0; for (let g = 0; g < 16 && !out; g++) { const c: Body = { ...still(), x: b.x, y: b.y }, n = { x: Math.cos(g * 0.3927), y: Math.sin(g * 0.3927) }; for (let k = 0; k < 30; k++) walk(L, c, n, 1 / 30); if (Math.hypot(c.x - b.x, c.y - b.y) > 90) out = 1 } if (!out) { lost++; at.push(`shut in ${b.x | 0},${b.y | 0}`) }
    }
    console.log(map, { runs, worst: +worst.toFixed(3), shiver, lost, stuck }, at.slice(0, 7).join(' | ')); expect(runs).toBeGreaterThan(400); expect(worst).toBeLessThan(0.15); expect(shiver).toBe(0); expect(lost).toBe(0)
  })
  it('six people crowding into the same corners', () => {
    const q = rnd(5); let worst = 0, n = 0; const spots = L.walls.flatMap(o => [0, 1, 2, 3].map(i => ({ x: o.x + (i % 2 ? 1 : -1) * ((o.t === 'c' ? o.r : o.w / 2) + 20), y: o.y + (i > 1 ? 1 : -1) * ((o.t === 'c' ? o.r : o.h / 2) + 20) })))
    for (let s = 0; s < 40; s++) { const w = new War('c' + s, Array.from({ length: 6 }, (_, i) => ({ id: 'p' + i, name: 'p' + i, man: DEFAULT_MAN, pins: [] })), q, map); for (let t = 0; t < 40 * (RULES.countdown + 0.2); t++) w.step(1 / 40); const c = spots[Math.floor(q() * spots.length)]; w.f.forEach((f, i) => { const a = i * 1.05, p = { x: c.x + Math.cos(a) * 150, y: c.y + Math.sin(a) * 150 }; L.settle(p, R); if (deep(L, p.x, p.y, R) < 0.1) { f.x = p.x; f.y = p.y } })
      for (let t = 0; t < 90; t++) { w.f.forEach((f, i) => { const d = Math.hypot(c.x - f.x, c.y - f.y) || 1; w.steer(f.id, t + 1, (c.x - f.x) / d + (q() - 0.5) * 0.5, (c.y - f.y) / d + (q() - 0.5) * 0.5, t > 40 ? 1 + (i % 2) : 0, 0) }); w.step(1 / 30); for (const f of w.f) { if (f.out || f.pw === 2) continue; n++; worst = Math.max(worst, deep(L, f.x, f.y, R)) } } }
    console.log(map, 'crowd', { steps: n, worst: +worst.toFixed(3) }); expect(n).toBeGreaterThan(5000); expect(worst).toBeLessThan(0.15)
  })
})
