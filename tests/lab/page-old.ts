// What src/race/world.ts did at faa36c8 between the line and the picture, word for word, without the picture.
import { KART, Race, TICK, type Input, type RaceInfo, type RaceSnap } from '@shared/race'
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
export class Page {
  sim: Race; srvCap = 0.25; off = 0; /** the correction alone, without what is left of the one before */ raw = 0; replay = 0; private c = 0; private sent = 0; private cmds: { c: number; i: Input }[] = []; private acc = 0; private rate = 1; private figs = new Map<string, { ex: number; ey: number; ez: number; ea: number }>(); rejoin?: () => void
  constructor(info: { id: string; looks: RaceInfo['looks']; track: RaceInfo['track'] }, private you: string, private send: (c: number, l: [number, number, number, number][]) => void) { this.sim = new Race(info, Math.random, true); info.looks.forEach(l => this.figs.set(l.id, { ex: 0, ey: 0, ez: 0, ea: 0 })) }
  me() { return this.sim.get(this.you) } running() { return this.sim.phase === 'run' }
  snap(q: RaceSnap, waiting = -1) {
    const R = this.sim, was = R.f.map(k => { const f = this.figs.get(k.id)!; return { x: k.x + f.ex, y: k.y + f.ey, z: k.z + f.ez, a: k.a + f.ea, X: k.x, Y: k.y } }), first = R.n === 0, count = q.p === 'count'; R.load(q); const m = this.me(), ack = m?.ack ?? 0; if (ack > this.c) { this.c = this.sent = ack + 2; this.cmds = [] } this.cmds = this.cmds.filter(c => c.c > ack)
    const n = count || q.p === 'done' ? 0 : Math.min(48, this.cmds.length); this.replay = n; const l = this.cmds.slice(-n || this.cmds.length); if (n) for (const c of l) R.tick(m ? new Map([[this.you, c.i]]) : undefined)
    R.f.forEach((k, i) => { const f = this.figs.get(k.id)!, dx = was[i].x - k.x, dy = was[i].y - k.y, d = Math.hypot(dx, dy); if (k.id === this.you) { this.off = first ? 0 : d; this.raw = first ? 0 : Math.hypot(was[i].X - k.x, was[i].Y - k.y) } if (first || d > 700 || k.back > 0.8) { f.ex = f.ey = f.ez = f.ea = 0 } else { f.ex = dx; f.ey = dy; f.ez = was[i].z - k.z; f.ea = wrap(was[i].a - k.a) } })
    if (waiting >= 0 && !count) this.rate = 1 + (waiting > 9 ? -0.12 : Math.max(-0.035, Math.min(0.035, (3 - waiting) * 0.012)))
  }
  frame(ms: number, input: Input) {
    const dt = Math.min(0.1, ms / 1000), R = this.sim
    if (R.phase !== 'done' && R.n > 0) {
      this.acc = Math.min(0.3, this.acc + Math.min(0.25, ms / 1000) * this.rate); while (this.acc >= TICK) { this.acc -= TICK; if (R.phase === 'run' || R.t > KART.count - 0.6) { this.c++; const i = { ...input }; if (this.me()) this.cmds.push({ c: this.c, i }); if (this.cmds.length > 90) this.cmds.shift(); if (R.phase === 'run') R.tick(this.me() ? new Map([[this.you, i]]) : undefined); else R.t += TICK } else R.t += TICK }
      if (this.c - this.sent >= 2 && this.me()) { const n = Math.min(10, this.c - this.sent + 2, this.cmds.length); this.sent = this.c; this.send(this.c, this.cmds.slice(-n).map(q => [q.i.s, q.i.b, q.i.u, q.i.h])) }
    }
    const fade = Math.exp(-dt * 9), k = this.me()!, f = this.figs.get(this.you)!; for (const g of this.figs.values()) { g.ex *= fade; g.ey *= fade; g.ez *= fade; g.ea *= fade } const u = R.phase === 'run' ? this.acc : 0; return { x: k.x + f.ex + k.vx * u, y: k.y + f.ey + k.vy * u, a: k.a + f.ea }
  }
}
