/**
 * One battlefield. The server walks people over it, every phone predicts and draws with the very same object, so what looks solid is solid.
 * Units are the battle's own; x goes east, y goes south (towards the camera). Every map keeps its tree at the same point.
 */
export type At = { x: number; y: number }
export type MapId = 'city' | 'school' | 'eid' | 'snowy'
/** `low` things stop feet but let snowballs over. */
export type Wall = ({ t: 'c'; r: number } | { t: 'r'; w: number; h: number }) & At & { low?: boolean; k: Thing }
export type Thing = 'tree' | 'fort' | 'house' | 'stall' | 'gift' | 'lamp' | 'palm' | 'mound' | 'fountain' | 'stream' | 'rail' | 'cart' | 'fire' | 'sled' | 'bricks' | 'giant'
  | 'pillar' | 'wall' | 'desk' | 'heater' | 'books' | 'taps' | 'bus' | 'hoop' | 'bell' | 'canteen' | 'glass' | 'curb' | 'arch' | 'candy' | 'rock' | 'cliff' | 'pine' | 'lion' | 'camel' | 'cabin'
/** What a patch of ground does to feet. ice: nothing to hold on to. tile: smooth, half a slide. deep: slow. chute: carries you along. spin: turns under you. warm: heals sooner and faster. pack: plain trodden snow, wins over what lies under it. */
export type Zone = At & { k: 'ice' | 'tile' | 'deep' | 'chute' | 'spin' | 'warm' | 'pack' } & ({ t: 'e'; rx: number; ry: number } | { t: 'r'; w: number; h: number }) & { /** chute: speed along x and y; spin: ax is radians a second */ ax?: number; ay?: number }
export type Way = [points: [number, number][], wide: number]
/** The ground under one point: how well feet hold, how fast they go, and where the ground itself is going. */
export type Under = { grip: number; pace: number; fx: number; fy: number; k: Zone['k'] | 'snow' }
export const HUB = { x: 1700, y: 1250 }
export type Plot = { id: MapId; x0: number; x1: number; y0: number; y1: number; walls: Wall[]; zones: Zone[]; ways: Way[]; /** the whole ground is deep snow except the ways */ deep?: boolean; spawns: At[]; place: (x: number, y: number) => string; lift?: (x: number, y: number) => number }

/** Both halves of a map are the same, so no side is the better one. */
export const both = <X extends At>(l: X[]): X[] => l.flatMap(o => [o, { ...o, x: HUB.x * 2 - o.x }])
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
const inside = (z: Zone, x: number, y: number) => (z.t === 'e' ? ((x - z.x) / z.rx) ** 2 + ((y - z.y) / z.ry) ** 2 < 1 : Math.abs(x - z.x) < z.w / 2 && Math.abs(y - z.y) < z.h / 2)
/** Who starts where for each number of players: opposite sides first. */
const PICKS: Record<number, number[]> = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [1, 2, 4, 5], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] }

export class Land {
  id: MapId; x0: number; x1: number; y0: number; y1: number; walls: Wall[]; zones: Zone[]; ways: Way[]; deep: boolean; spawns: At[]; place: Plot['place']; lift: (x: number, y: number) => number
  /** walls sorted into squares, so a step looks at three or four things and not at all of them */
  private grid: Wall[][]; private gw: number; private gh: number
  constructor(p: Plot) {
    this.id = p.id; this.x0 = p.x0; this.x1 = p.x1; this.y0 = p.y0; this.y1 = p.y1; this.walls = p.walls; this.zones = p.zones; this.ways = p.ways; this.deep = !!p.deep; this.spawns = p.spawns; this.place = p.place; this.lift = p.lift ?? (() => 0)
    this.gw = Math.ceil((p.x1 - p.x0) / CELL) + 2; this.gh = Math.ceil((p.y1 - p.y0) / CELL) + 2; this.grid = Array.from({ length: this.gw * this.gh }, () => [])
    for (const o of p.walls) { const hw = (o.t === 'c' ? o.r : o.w / 2) + REACH, hh = (o.t === 'c' ? o.r : o.h / 2) + REACH; for (let j = this.row(o.y - hh); j <= this.row(o.y + hh); j++) for (let i = this.col(o.x - hw); i <= this.col(o.x + hw); i++) this.grid[j * this.gw + i].push(o) }
  }
  private col(x: number) { return clamp(Math.floor((x - this.x0) / CELL) + 1, 0, this.gw - 1) }
  private row(y: number) { return clamp(Math.floor((y - this.y0) / CELL) + 1, 0, this.gh - 1) }
  private near(x: number, y: number) { return this.grid[this.row(y) * this.gw + this.col(x)] }
  spawnsFor(n: number) { return PICKS[Math.min(6, Math.max(1, n))].map(i => this.spawns[i]) }
  /** Pushes a round body out of anything solid and back inside the map. In a corner one wall pushes into the next, so it goes round until nothing pushes any more. */
  settle(b: At, r: number, /** over the low ones */ high = false) {
    for (let n = 0; n < 24; n++) {
      const x0 = b.x, y0 = b.y
      for (const o of this.near(b.x, b.y)) {
        if (high && o.low) continue
        if (o.t === 'c') { const dx = b.x - o.x, dy = b.y - o.y, m = o.r + r, d2 = dx * dx + dy * dy; if (d2 >= m * m) continue; const d = Math.sqrt(d2); if (d > 0.01) { b.x = o.x + (dx * m) / d; b.y = o.y + (dy * m) / d } else b.y = o.y + m; continue }
        const hw = o.w / 2, hh = o.h / 2, dx = b.x - o.x, dy = b.y - o.y; if (Math.abs(dx) >= hw + r || Math.abs(dy) >= hh + r) continue
        const cx = clamp(dx, -hw, hw), cy = clamp(dy, -hh, hh), ex = dx - cx, ey = dy - cy, d = Math.hypot(ex, ey)
        if (d > 0.01) { if (d < r) { b.x = o.x + cx + (ex * r) / d; b.y = o.y + cy + (ey * r) / d } }
        else { const px = hw + r - Math.abs(dx), py = hh + r - Math.abs(dy); if (px < py) b.x = o.x + (dx < 0 ? -1 : 1) * (hw + r); else b.y = o.y + (dy < 0 ? -1 : 1) * (hh + r) }
      }
      b.x = clamp(b.x, this.x0 + r, this.x1 - r); b.y = clamp(b.y, this.y0 + r, this.y1 - r)
      if (Math.abs(b.x - x0) + Math.abs(b.y - y0) < 0.02) return
    }
  }
  /** How deep a round body stands in the deepest solid thing here; 0 means it touches at most. */
  depth(x: number, y: number, r: number, high = false) {
    let m = Math.max(0, this.x0 + r - x, x - this.x1 + r, this.y0 + r - y, y - this.y1 + r)
    for (const o of this.near(x, y)) { if (high && o.low) continue; if (o.t === 'c') { m = Math.max(m, o.r + r - Math.hypot(x - o.x, y - o.y)); continue } const dx = Math.abs(x - o.x) - o.w / 2, dy = Math.abs(y - o.y) - o.h / 2; m = Math.max(m, dx > 0 || dy > 0 ? r - Math.hypot(Math.max(0, dx), Math.max(0, dy)) : r - Math.max(dx, dy)) }
    return m
  }
  /** Moves a body to where it wants to be. A gap too narrow for it has no room at all: then it goes only as far as it fits, or stays where it was. */
  shift(b: At, x: number, y: number, r: number, high = false) {
    const px = b.x, py = b.y; b.x = x; b.y = y; this.settle(b, r, high); const d = this.depth(b.x, b.y, r, high), was = this.depth(px, py, r, high)
    // a wall may stop him or turn him aside; if it throws him back from where he was going he stands still, or he would shiver in the corner
    if (d < 0.1) { if (was < 0.1 && (b.x - px) * (x - px) + (b.y - py) * (y - py) < 0) { b.x = px; b.y = py } return }
    // whoever already stands too deep may only come out, never go deeper
    let bx = d < was ? b.x : px, by = d < was ? b.y : py
    for (const [qx, qy] of [[x, py], [px, y]]) { const q = { x: qx, y: qy }; this.settle(q, r, high); const e = this.depth(q.x, q.y, r, high); if (e < 0.1 && (q.x - px) * (x - px) + (q.y - py) * (y - py) > 0 && Math.hypot(q.x - px, q.y - py) <= Math.hypot(x - px, y - py) + 0.01) { bx = q.x; by = q.y; break } }
    b.x = bx; b.y = by
  }
  /** What a flying thing of this size hits here, if anything. */
  struck(x: number, y: number, r: number): Wall | 'edge' | null { if (x < this.x0 || x > this.x1 || y < this.y0 - 20 || y > this.y1 + 20) return 'edge'; for (const o of this.near(x, y)) { if (o.low) continue; if (o.t === 'c' ? (x - o.x) ** 2 + (y - o.y) ** 2 < (o.r + r) ** 2 : Math.abs(x - o.x) < o.w / 2 + r && Math.abs(y - o.y) < o.h / 2 + r) return o } return null }
  blocks(x: number, y: number, r: number) { return this.struck(x, y, r) !== null }
  /** Room for a body of this size to stand. */
  free(x: number, y: number, r: number) { const p = { x, y }; this.settle(p, r); return Math.abs(p.x - x) + Math.abs(p.y - y) < 0.5 }
  private feet: { w: number; h: number; ok: Uint8Array } | null = null
  /** Can feet get here from the doorsteps? Worked out once for each map. */
  reached(x: number, y: number) {
    const S = 40, r = 42; if (!this.feet) { const w = Math.ceil((this.x1 - this.x0) / S), h = Math.ceil((this.y1 - this.y0) / S), ok = new Uint8Array(w * h), X = (i: number) => this.x0 + (i + 0.5) * S, Y = (j: number) => this.y0 + (j + 0.5) * S, q: number[] = []; for (const p of this.spawns) { const c = Math.floor((p.y - this.y0) / S) * w + Math.floor((p.x - this.x0) / S); if (!ok[c]) { ok[c] = 1; q.push(c) } } while (q.length) { const c = q.pop()!, i = c % w, j = (c / w) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = i + a, n = j + b, o = n * w + m; if (m < 0 || n < 0 || m >= w || n >= h || ok[o] || !this.free(X(m), Y(n), r)) continue; ok[o] = 1; q.push(o) } } this.feet = { w, h, ok } }
    const f = this.feet, i = Math.floor((x - this.x0) / S), j = Math.floor((y - this.y0) / S); return i >= 0 && j >= 0 && i < f.w && j < f.h && f.ok[j * f.w + i] === 1
  }
  /** Nothing solid between two points: used for aiming help and for bursts. */
  clear(a: At, b: At, r = 10) { const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 28); for (let i = 1; i < n; i++) if (this.blocks(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, r)) return false; return true }
  /** On a trodden way? Measured from the middle line of each. */
  trodden(x: number, y: number) { for (const [p, w] of this.ways) for (let i = 0; i + 1 < p.length; i++) { const [ax, ay] = p[i], bx = p[i + 1][0] - ax, by = p[i + 1][1] - ay, t = clamp(((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1), 0, 1); if ((x - ax - bx * t) ** 2 + (y - ay - by * t) ** 2 < (w / 2) ** 2) return true } return false }
  zone(x: number, y: number): Zone | null { for (const z of this.zones) if (z.k !== 'warm' && inside(z, x, y)) return z; return null }
  warm(x: number, y: number) { for (const z of this.zones) if (z.k === 'warm' && inside(z, x, y)) return true; return false }
  under(x: number, y: number): Under {
    const z = this.zone(x, y); if (!z) return this.deep && !this.trodden(x, y) ? { ...PLAIN, k: 'deep', pace: DEEP, grip: 1.3 } : PLAIN
    switch (z.k) {
      case 'ice': return { grip: 0.22, pace: 1, fx: 0, fy: 0, k: 'ice' }
      case 'tile': return { grip: 0.55, pace: 1.06, fx: 0, fy: 0, k: 'tile' }
      case 'deep': return { grip: 1.3, pace: DEEP, fx: 0, fy: 0, k: 'deep' }
      // the current grows from the rim inward: whoever walks up against it is held where the two are equal, and does not hop in and out of the edge
      case 'chute': { const h = z.t === 'r' ? clamp(Math.min(z.w / 2 - Math.abs(x - z.x), z.h / 2 - Math.abs(y - z.y)) / 60, 0, 1) : 1; return { grip: 0.4, pace: 1 - 0.2 * h, fx: (z.ax ?? 0) * h, fy: (z.ay ?? 0) * h, k: 'chute' } }
      case 'spin': { const w = z.ax ?? 0; return { grip: 1, pace: 1, fx: -(y - z.y) * w, fy: (x - z.x) * w, k: 'spin' } }
      default: return PLAIN
    }
  }
  icy(x: number, y: number) { const k = this.zone(x, y)?.k; return k === 'ice' || k === 'chute' }
}
const CELL = 200, /** the largest body anyone asks about */ REACH = 80, DEEP = 0.68, PLAIN: Under = { grip: 1, pace: 1, fx: 0, fy: 0, k: 'snow' }
