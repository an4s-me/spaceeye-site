import { B, BALL, IDLE, KART, RIDES, TICK, type Input, type Kart, type Race, type RaceInfo } from './race'
import { DEFAULT_MAN } from './scene'
/** Robots that really drive: they get the same wishes as a thumb (a direction and three buttons), the same kart and the same boxes. No extra speed, no waiting for the player. What differs between the levels is how well they drive. */
export type Level = 0 | 1 | 2
type Skill = { /** seconds he looks ahead */ look: number; /** steers this hard towards his line */ hand: number; /** of the full pedal */ foot: number; /** uses drifts from this much bend */ slide: number; /** how much of the corner speed he dares */ dare: number; /** wanders off his line by this much */ sway: number; /** seconds before he uses what he found */ wait: [number, number]; nerve: number; /** a mistake every so many seconds */ slip: number }
const SKILLS: Skill[] = [
  { look: 0.42, hand: 2.4, foot: 0.86, slide: 9, dare: 0.8, sway: 150, wait: [3, 7], nerve: 0.1, slip: 9 },
  { look: 0.4, hand: 3, foot: 0.95, slide: 0.00105, dare: 0.94, sway: 85, wait: [1.4, 4], nerve: 0.55, slip: 17 },
  { look: 0.38, hand: 3.6, foot: 1, slide: 0.0008, dare: 1.06, sway: 40, wait: [0.5, 2], nerve: 0.8, slip: 45 }
]
type Mem = { sk: Skill; off: number; want: number; next: number; use: number; had: number; slip: number; wrong: number; way: number; asked: number; u: number; back: number; gas: number }
export class Robots {
  private m = new Map<string, Mem>()
  constructor(private level: (id: string) => Level = () => 1, private rnd: () => number = Math.random) {}
  drive = (R: Race, k: Kart): Input => {
    let m = this.m.get(k.id); if (!m) { const sk = SKILLS[this.level(k.id)]; m = { sk, off: 0, want: 0, next: 0, use: 0, had: 0, slip: R.t + sk.slip * (0.5 + this.rnd()), wrong: 0, way: 0, asked: -1, u: k.used, back: 0, gas: 0 }; this.m.set(k.id, m) }
    const T = R.T, t = R.t, sk = m.sk, rib = T.ribs[k.k], v = Math.hypot(k.vx, k.vy); if (R.phase === 'count') return IDLE
    // his own way of driving the line: a little to one side, changing now and then
    if (t > m.next) { m.next = t + 1.2 + this.rnd() * 2.2; m.want = (this.rnd() * 2 - 1) * sk.sway } m.off += (m.want - m.off) * TICK * 1.6
    if (t > m.slip) { m.slip = t + sk.slip * (0.6 + this.rnd() * 0.8); m.wrong = 0.32 + this.rnd() * 0.3 } if (m.wrong > 0) m.wrong -= TICK
    const far = 210 + v * sk.look, S = (k.k ? k.s + far : (k.s + far) % rib.len)
    // is there a side way coming, and does he dare?
    let kk = k.k, s = S, aim: number
    if (!k.k) for (let n = 1; n < T.ribs.length; n++) { const J = T.join[n], d = ((J.from - k.s) % T.len + T.len) % T.len; if (d < 1500 && m.asked !== k.lap * 10 + n) { m.asked = k.lap * 10 + n; m.way = this.rnd() < (sk.nerve - T.plan.side[n - 1].nerve) * 1.1 + 0.32 && sk.nerve > 0.3 && !m.wrong ? n : 0 } if (m.way === n && (d < far || d > T.len - 700)) { kk = n; s = Math.max(0, d < far ? far - d : far - (d - T.len)); if (s > 2000) { kk = 0; s = S } } }
    if (k.k && k.s + far > rib.len) { kk = 0; s = (T.join[k.k].to + k.s + far - rib.len) % T.len; m.way = 0 }
    const q = T.ribs[kk], i = Math.min(q.n - 1, Math.round(s / q.step) % q.n), lim = Math.max(0, q.w[i] - 95)
    aim = q.quick[i] + (kk ? 0 : m.off)
    // go round what stands or crosses, over what helps, through a box when the hands are empty
    if (!kk) {
      if (!k.item && !k.roll) { let best = 1e9; for (let b = 0; b < T.boxes.length; b++) { const o = T.boxes[b], dx = o.x - k.x, dy = o.y - k.y, f = dx * Math.cos(k.a) + dy * Math.sin(k.a); if (f < 150 || f > 1100 || R.gone.has(b)) continue; const l = -(o.x - q.x[i]) * q.ty[i] + (o.y - q.y[i]) * q.tx[i], c = Math.abs(l - aim) + f * 0.1; if (c < best && Math.abs(l) < lim + 60) { best = c; if (c < 330 * (0.5 + sk.nerve)) aim = l } } }
      for (const p of T.pads) { const f = (p.x - k.x) * Math.cos(k.a) + (p.y - k.y) * Math.sin(k.a), a = -(p.x - k.x) * Math.sin(k.a) + (p.y - k.y) * Math.cos(k.a); if (p.rib === 0 && f > 100 && f < 900 && Math.abs(a) < 260 && sk.nerve > 0.3) { const l = -(p.x - q.x[i]) * q.ty[i] + (p.y - q.y[i]) * q.tx[i]; if (Math.abs(l) < lim + 40 && Math.abs(l - aim) < 260) aim = l } }
    }
    const dodge = (x: number, y: number, r: number, z: number, vx = 0, vy = 0) => { const eta = Math.min(0.8, Math.hypot(x - k.x, y - k.y) / Math.max(300, v)), px = x + vx * eta, py = y + vy * eta, dx = px - k.x, dy = py - k.y, f = dx * Math.cos(k.a) + dy * Math.sin(k.a), a = -dx * Math.sin(k.a) + dy * Math.cos(k.a); if (f < 40 || f > 760 || Math.abs(z - k.z) > 160 || Math.abs(a) > r + 95) return; const l = -(px - q.x[i]) * q.ty[i] + (py - q.y[i]) * q.tx[i], g = r + 125; aim = Math.abs(l + g) > lim && l < 0 ? l + g : Math.abs(l - g) > lim && l > 0 ? l - g : a > 0 ? l - g : l + g }
    for (const p of T.posts) if (Math.abs(p.h - k.z) < 200) dodge(p.x, p.y, p.r, p.h)
    for (const o of T.movers) { const e = Math.min(0.8, Math.hypot(o.ax - k.x, o.ay - k.y) / Math.max(300, v)); if (e < 0.8 || Math.hypot(o.bx - k.x, o.by - k.y) < 1300) { const p = T.mover(o, t + Math.min(0.7, Math.hypot(T.mover(o, t).x - k.x, T.mover(o, t).y - k.y) / Math.max(400, v))); dodge(p.x, p.y, o.r, o.h) } }
    for (let n = 0; n < T.soft.length; n++) if (!R.gone.has(1000 + n)) dodge(T.soft[n].x, T.soft[n].y, T.soft[n].r * 0.7, T.soft[n].h)
    for (const b of R.rollers) if (b.lump) dodge(b.x, b.y, BALL.r, b.z)
    for (const o of R.f) if (o !== k && !o.out && Math.hypot(o.vx, o.vy) < v - 60) dodge(o.x, o.y, KART.r * 0.7, o.z)
    aim = Math.max(-lim, Math.min(lim, aim)); const p = T.point(kk, s, aim), e = Math.atan2(p.y - k.y, p.x - k.x) - (k.dir ? Math.atan2(k.vy, k.vx) * 0.55 + (k.a + (Math.abs(Math.atan2(k.vy, k.vx) - k.a) > Math.PI ? Math.sign(Math.atan2(k.vy, k.vx) - k.a) * 2 * Math.PI : 0)) * 0.45 : k.a), err = Math.atan2(Math.sin(e), Math.cos(e))
    let steer = Math.max(-1, Math.min(1, err * sk.hand)), b: number = B.gas; if (m.wrong > 0) steer *= 0.25
    // how fast may he be a little further on?
    let slow = 9999, bend = 0; const ahead = Math.round((v * 0.75) / q.step), H = T.ribs[k.k]; for (let j = 2; j < ahead + 4; j++) { const n = H.closed ? (k.i + j) % H.n : Math.min(H.n - 1, k.i + j); slow = Math.min(slow, H.pace[n] * sk.dare + j * 26); if (j < ahead * 0.75) bend += H.bend[n] } bend /= Math.max(1, ahead * 0.75)
    if (v > slow * 1.08 && !k.air) b = B.brake; else if (v > slow) b = 0
    if (sk.foot < 1 && b === B.gas) { m.gas += TICK; if (m.gas % 1 > sk.foot) b = 0 }
    if (k.dir) { if ((Math.abs(bend) > sk.slide * 0.45 && Math.sign(bend) === k.dir) || (k.charge > KART.charge[0] * 0.55 && k.charge < KART.charge[0] && Math.abs(err) < 0.35)) b |= B.drift; if (err * k.dir < -0.3) b &= ~B.drift } else if (Math.abs(bend) > sk.slide && Math.sign(bend) === Math.sign(steer) && Math.abs(steer) > 0.25 && v > 850) b |= B.drift
    if (k.spin > 0) b = 0
    // stuck with the nose against something: a little back, then on
    if (v < 90 && !k.back && !k.air && R.clock > 1.5) m.back += TICK; else if (m.back < 100) m.back = 0; if (m.back > 0.9 && m.back < 100) m.back = 101; if (m.back > 100) { m.back += TICK; b = B.brake; steer = -steer; if (m.back > 101.8) m.back = 0 }
    // what he found: a ball when there is somebody to roll it at, a shell when somebody is close behind, a push on a straight
    let u = m.u = Math.max(m.u, k.used); if (k.item && m.had !== k.item) { m.had = k.item; m.use = t + sk.wait[0] + this.rnd() * (sk.wait[1] - sk.wait[0]) } else if (!k.item) m.had = 0
    if (k.item && !k.act && t > m.use && k.spin <= 0) { const gap = (a: Kart) => a.way - k.way, near = R.f.filter(o => o !== k && !o.out), front = near.some(o => gap(o) > 120 && gap(o) < 1500), behind = near.some(o => gap(o) < -60 && gap(o) > -700); if (k.item === 3 ? front || (behind && t > m.use + 2.5) : k.item === 1 ? Math.abs(bend) < 0.0005 : k.item === 2 ? behind || t > m.use + 4 : true) { u = ++m.u; if (k.item === 3 && !front) b = B.brake } }
    return { s: Math.round(steer * 100) / 100, b, u, h: k.helped }
  }
}

/** Machines wear the names of things in the kitchen, so nobody takes them for people. */
export const BOTS = [{ id: 'b0', n: ['قوري', 'Teapot'], hat: 'pot', scarf: 'stripe' }, { id: 'b1', n: ['مكناسة', 'Broom'], hat: 'beanie', scarf: 'plaid' }, { id: 'b2', n: ['صوبة', 'Heater'], hat: 'top', scarf: 'dots' }, { id: 'b3', n: ['ملعقة', 'Spoon'], hat: 'party', scarf: 'nordic' }, { id: 'b4', n: ['صينية', 'Tray'], hat: 'santa', scarf: 'knit' }] as const
const SKILL: Record<Level, Level[]> = { 0: [0, 0, 0, 0, 1], 1: [0, 1, 1, 1, 2], 2: [1, 2, 2, 2, 2] }
export const skillOf = (l: Level) => (id: string): Level => SKILL[l][Number(id[1])] ?? 1
export const isBot = (id: string) => BOTS.some(b => b.id === id)
/** `n` robots for the empty places; `ride` is where their choice of sledge starts. */
export const botLooks = (n: number, ride: number): RaceInfo['looks'] => BOTS.slice(0, n).map((b, i) => ({ id: b.id, name: b.n[0], man: { ...DEFAULT_MAN, hat: b.hat, scarf: b.scarf, a: 0 }, pins: [], ride: (ride + 1 + i) % RIDES, bot: true }))
