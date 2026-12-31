import { KART, Race, TICK, type Input, type RaceInfo, type RaceSnap } from './race'
/** The page's copy of the race. It runs a moment ahead of the line, so that a thumb is answered at once, and it is put right by the referee without anybody seeing it.
 *  It is here, away from the picture, so that the line can be tried out without a screen (tests/lab/net-lab.ts). */
export type Slip = { x: number; y: number; z: number; a: number; /** how fast he turns, for the part of a step a picture falls into */ w: number }
export type Send = (c: number, l: [number, number, number, number][]) => void
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
/** wishes go out from this many seconds before the light: by then the referee has a few in hand */
const EARLY = 1.2, /** this many should be waiting for him at the worst moment */ SPARE = 0, PACK = 12, KEEP = 120
export class Ahead {
  readonly sim: Race; /** how far each picture is still behind the truth; it melts away */ readonly slip = new Map<string, Slip>()
  acc = 0; rate = 1; /** the last correction, in units */ off = 0; replay = 0; c = 0; private sent = 0; private cmds: { c: number; i: Input }[] = []; private low: number[] = []; private lead = 6; private owe = 0; private calm = 0; /** pictures in a row in which he had nothing of mine left */ private dry = 0
  constructor(info: RaceInfo | { id: string; looks: RaceInfo['looks']; track: RaceInfo['track']; laps?: number }, private you: string, private send: Send) { this.sim = new Race({ id: info.id, looks: info.looks, track: info.track, laps: info.laps }, Math.random, true); for (const l of info.looks) this.slip.set(l.id, { x: 0, y: 0, z: 0, a: 0, w: 0 }) }
  me() { return this.sim.get(this.you) }
  /** The referee's word: take it, then drive again through everything pressed since. `waiting`: how many of my wishes he still has in hand. */
  snap(q: RaceSnap, waiting = -1) {
    const R = this.sim, was = R.f.map(k => { const f = this.slip.get(k.id)!; return { x: k.x + f.x, y: k.y + f.y, z: k.z + f.z, a: k.a + f.a, X: k.x, Y: k.y } }), first = R.n === 0, count = q.p === 'count'
    R.load(q); const m = this.me(), ack = m?.ack ?? 0, run = q.p === 'run'
    // The page stood still and the referee went on without me: my numbers jump ahead of his again, by as much as it takes for a wish to reach him in time. Without this every wish came too late for seconds.
    if (ack > this.c) { this.c = this.sent = ack; this.cmds = []; this.owe = this.lead; this.low = [] } else if (run && ack) { const d = this.c - ack; if (waiting > 0) this.lead += (clamp(d, 3, 40) - this.lead) * 0.08 }
    this.cmds = this.cmds.filter(c => c.c > ack)
    // after a cut he has not heard from me yet: nothing of mine is on its way, so nothing is driven again
    const n = count || q.p === 'done' || (run && !ack) ? 0 : Math.min(60, this.cmds.length); this.replay = n; if (n) for (const c of this.cmds.slice(-n)) R.tick(m ? new Map([[this.you, c.i]]) : undefined)
    R.f.forEach((k, i) => { const f = this.slip.get(k.id)!, dx = was[i].x - k.x, dy = was[i].y - k.y, d = Math.hypot(dx, dy); if (k.id === this.you) this.off = first ? 0 : Math.hypot(was[i].X - k.x, was[i].Y - k.y); if (first || d > 900 || k.back > 0.8) { f.x = f.y = f.z = f.a = f.w = 0 } else { f.x = dx; f.y = dy; f.z = was[i].z - k.z; f.a = wrap(was[i].a - k.a) } })
    if (waiting < 0 || !m) return
    // A little quicker or slower, so that he always has something of mine in hand. What counts is the worst moment of the last half second: an uneven line needs more in hand than a quiet one.
    if (count || !ack) { this.rate = 1; return }
    this.low.push(waiting); if (this.low.length > 12) this.low.shift(); const low = Math.min(...this.low); this.rate = low < SPARE ? 1.03 : low > 14 ? 0.86 : low > SPARE + 3 ? 1 - Math.min(0.08, (low - SPARE - 3) * 0.01) : 1
    this.dry = waiting ? 0 : this.dry + 1; if (this.dry > 2 && this.calm <= 0) { this.owe = Math.max(this.owe, 2); this.calm = 0.12 + this.lead * TICK }
  }
  private step(i: Input) {
    const R = this.sim; this.c++; if (this.me()) this.cmds.push({ c: this.c, i }); if (this.cmds.length > KEEP) this.cmds.shift()
    if (R.phase !== 'run') { R.t += TICK; return }
    const a = R.f.map(k => k.a); R.tick(this.me() ? new Map([[this.you, i]]) : undefined); R.f.forEach((k, n) => { this.slip.get(k.id)!.w = k.back > 0 ? 0 : wrap(k.a - a[n]) / TICK })
  }
  /** One picture's worth of time. The race moves in whole steps whatever the screen does; `acc` is what is left over. */
  run(ms: number, input: Input) {
    const R = this.sim, dt = Math.min(0.25, ms / 1000); if (R.phase === 'done' || !R.n) return; this.calm -= dt; const held = ms > 120
    if (this.owe > 0 && R.phase === 'run' && this.me()) { /* steps made up at once are not seen as a leap: the picture keeps its place and catches up */ const at = R.f.map(k => [k.x, k.y, k.z, k.a]); for (; this.owe >= 1; this.owe--) this.step({ ...input }); this.owe = 0; if (!held) R.f.forEach((k, i) => { if (k.back > 0) return; const f = this.slip.get(k.id)!; f.x += at[i][0] - k.x; f.y += at[i][1] - k.y; f.z += at[i][2] - k.z; f.a = wrap(f.a + at[i][3] - k.a) }) }
    this.acc = Math.min(0.3, this.acc + dt * this.rate); while (this.acc >= TICK) { this.acc -= TICK; if (R.phase === 'run' || R.t > KART.count - EARLY) this.step({ ...input }); else R.t += TICK }
    // the screen itself stood still: everybody has moved on meanwhile, and that is where they are shown at once
    if (held) for (const f of this.slip.values()) f.x = f.y = f.z = f.a = 0
    if (this.c - this.sent >= 2 && this.me()) { const l = this.cmds.slice(-Math.min(this.cmds.length, this.c - this.sent + 2)); this.sent = this.c; for (let i = 0; i < l.length; i += PACK) { const p = l.slice(i, i + PACK); this.send(p[p.length - 1].c, p.map(q => [q.i.s, q.i.b, q.i.u, q.i.h])) } }
  }
  /** What is left of old corrections melts quickly when it is small, and never faster than a kart could move when it is big. */
  melt(dt: number) { const k = Math.exp(-dt * 8), top = 850 * dt; for (const f of this.slip.values()) { const d = Math.hypot(f.x, f.y); if (d > 0.05) { const t = Math.max(0, 1 - Math.min(d * (1 - k), top) / d); f.x *= t; f.y *= t } else f.x = f.y = 0; f.z *= k; f.a *= k } }
  /** Where a kart is right now, between two steps. */
  at(id: string) { const k = this.sim.get(id)!, f = this.slip.get(id)!, u = this.sim.phase === 'run' ? this.acc : 0; return { x: k.x + f.x + k.vx * u, y: k.y + f.y + k.vy * u, z: k.z + f.z + (k.air > 0 ? k.vz * u : 0), a: k.a + f.a + f.w * u } }
  clear(id: string) { const f = this.slip.get(id); if (f) f.x = f.y = f.z = f.a = f.w = 0 }
}
