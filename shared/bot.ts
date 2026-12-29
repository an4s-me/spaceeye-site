import { type Land } from './land'
import { ARM, BOX, HEART, POWER, RULES, type Fighter, type War } from './war'

/** Walks round what is in the way. One picture of the free squares for each map, and one spread of «how far from there» for each wish. */
const S = 40
export class Paths {
  w: number; h: number; ok: Uint8Array
  constructor(public land: Land, r = RULES.body) { this.w = Math.ceil((land.x1 - land.x0) / S); this.h = Math.ceil((land.y1 - land.y0) / S); this.ok = new Uint8Array(this.w * this.h); for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) this.ok[j * this.w + i] = land.free(this.X(i), this.Y(j), r - 2) ? 1 : 0 }
  X(i: number) { return this.land.x0 + (i + 0.5) * S } Y(j: number) { return this.land.y0 + (j + 0.5) * S }
  at(x: number, y: number) { const i = Math.min(this.w - 1, Math.max(0, Math.floor((x - this.land.x0) / S))), j = Math.min(this.h - 1, Math.max(0, Math.floor((y - this.land.y0) / S))); if (this.ok[j * this.w + i]) return j * this.w + i; for (let r = 1; r < 4; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const q = (j + b) * this.w + i + a; if (i + a >= 0 && i + a < this.w && j + b >= 0 && j + b < this.h && this.ok[q]) return q } return j * this.w + i }
  /** Seconds of walking from every square to the target; deep snow counts for more. */
  flood(x: number, y: number) {
    const d = new Float32Array(this.w * this.h).fill(Infinity), q: number[][] = Array.from({ length: 64 }, () => []), s = this.at(x, y); d[s] = 0; q[0].push(s); let left = 1
    for (let k = 0; left > 0; k++) { const l = q[k % 64]; q[k % 64] = []; for (const c of l) { left--; if (Math.floor(d[c] / 14) < k - 1 || d[c] > (k + 1) * 14) { if (d[c] > (k + 1) * 14) continue } const i = c % this.w, j = (c / this.w) | 0; for (const [a, b, z] of NEXT) { const m = i + a, n = j + b; if (m < 0 || n < 0 || m >= this.w || n >= this.h) continue; const o = n * this.w + m; if (!this.ok[o] || (a && b && (!this.ok[j * this.w + m] || !this.ok[n * this.w + i]))) continue; const v = d[c] + z / this.cost(o); if (v < d[o] - 1e-3) { d[o] = v; q[Math.floor(v / 14) % 64].push(o); left++ } } } if (k > 4000) break }
    return d
  }
  private costs: Float32Array | null = null
  private cost(o: number) { if (!this.costs) this.costs = Float32Array.from(this.ok, (_, i) => this.land.under(this.X(i % this.w), this.Y((i / this.w) | 0)).pace); return this.costs[o] }
  /** Which way from here, looking a few squares ahead so nobody walks in stairs. */
  step(d: Float32Array, x: number, y: number) { let c = this.at(x, y), gx = this.X(c % this.w), gy = this.Y((c / this.w) | 0); for (let n = 0; n < 5; n++) { let best = c; for (const [a, b] of NEXT) { const m = (c % this.w) + a, k = ((c / this.w) | 0) + b; if (m < 0 || k < 0 || m >= this.w || k >= this.h) continue; const o = k * this.w + m; if (this.ok[o] && d[o] < d[best]) best = o } if (best === c) break; c = best; const X = this.X(c % this.w), Y = this.Y((c / this.w) | 0); if (n && !this.open(x, y, X, Y)) break; gx = X; gy = Y } return { x: gx - x, y: gy - y } }
  open(x: number, y: number, a: number, b: number) { const n = Math.ceil(Math.hypot(a - x, b - y) / 20); for (let i = 1; i <= n; i++) if (!this.land.free(x + ((a - x) * i) / n, y + ((b - y) * i) / n, RULES.body - 4)) return false; return true }
}
const NEXT = [[1, 0, S], [-1, 0, S], [0, 1, S], [0, -1, S], [1, 1, S * 1.414], [1, -1, S * 1.414], [-1, 1, S * 1.414], [-1, -1, S * 1.414]] as const
const nets = new Map<string, Paths>()
export const pathsOf = (l: Land) => { let p = nets.get(l.id); if (!p) nets.set(l.id, (p = new Paths(l))); return p }

/**
 * A training partner. `dummy` stands still and only turns towards you; `robot` walks, picks things up and throws, badly on purpose.
 * It has no power a player does not have: it only calls `steer` and `throwAt`. The same head plays the test matches.
 */
export class Bot {
  private seq = 0; private think = 0; private way: Float32Array | null = null; private side = 1; private dash = 0; private next = 0
  constructor(private w: War, private id: string, public mood: 'dummy' | 'robot' = 'robot', /** 0 clumsy to 1 sharp */ private skill = 0.35, private rnd: () => number = Math.random) {}
  step() {
    const w = this.w, f = w.f.find(q => q.id === this.id); if (!f || f.out || w.phase !== 'play') return; const foes = w.foes(f).filter(q => q.pw !== 1 || q.peek > 0 || Math.hypot(q.x - f.x, q.y - f.y) < 170), near = foes.sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; if (!near) { if (w.t > this.think) { this.think = w.t + 1; this.drift = this.rnd() * 6.28 } w.steer(this.id, ++this.seq, Math.cos(this.drift) * 0.6, Math.sin(this.drift) * 0.6); return }
    if (this.mood === 'dummy') { f.face = (Math.atan2(near.y - f.y, near.x - f.x) * 180) / Math.PI; w.steer(this.id, ++this.seq, 0, 0); return }
    const P = pathsOf(w.land), d = Math.hypot(near.x - f.x, near.y - f.y), arm = ARM[f.arm], reach = (arm.self ? RULES.reach : arm.reach) * 0.82, see = w.land.clear(f, near, 12)
    if (w.t > this.think) { this.think = w.t + 0.35 + this.rnd() * 0.3; if (this.rnd() < 0.3) this.side = -this.side; const want = f.hp < 45 ? w.picks.filter(p => p.k === HEART) : w.picks.filter(p => (p.k === BOX ? !f.has : p.k !== HEART && !f.arm)), p = want.map(p => [p, Math.hypot(p.x - f.x, p.y - f.y)] as const).sort((a, b) => a[1] - b[1])[0]; this.way = P.flood(...(p && p[1] < Math.max(700, d) ? [p[0].x, p[0].y] as const : [near.x, near.y] as const)); this.goal = p && p[1] < Math.max(700, d) ? 'pick' : 'foe' }
    // what is in the pocket: the frost up close, the shell and the leap when it gets hot, a push or a flight to get there
    if (f.has && !f.pw && f.pcd <= 0 && this.rnd() < 0.05 + this.skill * 0.1) { const hot = f.rest < 0.8, go = f.has === 6 ? d < POWER.frost.r * 0.8 && see : f.has === 5 ? hot && d < 600 : f.has === 3 ? hot && f.hp < 55 : f.has === 1 ? d < 800 : d > 350; if (go) w.power(this.id, ++this.pow) }
    let g = P.step(this.way!, f.x, f.y); if (this.goal === 'foe' && see && d < reach * 0.8) { const a = Math.atan2(near.y - f.y, near.x - f.x) + this.side * 1.45 + (d < 190 ? this.side * 0.9 : 0); g = { x: Math.cos(a), y: Math.sin(a) }; if (!w.land.free(f.x + g.x * 70, f.y + g.y * 70, RULES.body)) this.side = -this.side }
    const l = Math.hypot(g.x, g.y) || 1; if (f.dcd <= 0 && this.rnd() < 0.004 + this.skill * 0.01) this.dash++; w.steer(this.id, ++this.seq, g.x / l, g.y / l, this.dash)
    if (w.t > this.next && (see || arm.lob) && d < reach + 60) { const lead = arm.v ? (d / arm.v) * this.skill : arm.lob ? arm.lob * this.skill : 0, a = (Math.atan2(near.y + near.vy * lead - f.y, near.x + near.vx * lead - f.x) * 180) / Math.PI + (this.rnd() - 0.5) * (30 - this.skill * 24); w.throwAt(this.id, a, 0, d); this.next = w.t + (arm.auto ? 0.1 : arm.cd * (1.15 + (1 - this.skill) * 1.4 * this.rnd())) }
  }
  private goal: 'pick' | 'foe' = 'foe'; private pow = 0; private drift = 0
}
export type { Fighter }
