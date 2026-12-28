/**
 * Snowball war rules. Pure and deterministic: the server runs the one real match, and each phone runs only `walk` to move its own
 * snowman without waiting for the network. The ground is the town in city.ts, time is seconds, angles are degrees (0 = right, 90 = towards us).
 */
import type { Item, Man } from './scene'
import { blocks, CITY, clear, free, icy, PLAZA, settle, spawnsFor } from './city'

/** Goes up whenever the map or the rules change. A page and a server that do not agree on it never share a round: one would draw walls where the other has streets. */
export const TOWN = 2
export const RULES = {
  energy: 100, snow: 10, ice: 25, cooldown: 0.55, round: 120, countdown: 5.4, patience: 9,
  speed: 330, body: 44, ball: 15, snowV: 700, iceV: 860, reach: 560,
  iceMax: 2, iceField: 4, iceEvery: [5, 9] as const, pick: 62, push: 150, stun: 0.16, guard: 0.35,
  /** Left alone for `rest` seconds a snowman slowly freezes whole again; a heart gives a good part back at once. */ rest: 5, mend: 3, heart: 35, heartField: 3, heartEvery: [9, 15] as const, armField: 5, armEvery: [5, 8] as const, first: 4,
  /** movement stops if a phone goes quiet, so a stuck key never walks forever */ quiet: 0.6,
  /** a fighter who lost the line is taken out of the round after this long */ away: 12, koPts: 15
}
/** What a hand can hold. 0 is the snowball everybody always has. The list may only grow at its end: numbers travel on the line. */
export const ARMS = ['snow', 'pistol', 'bazooka', 'nursery', 'torch'] as const
export type Arm = 0 | 1 | 2 | 3 | 4
/** n: shots in it. cd: seconds between shots. v, reach: how fast and how far. auto: keeps going while held. */
export const ARM = [
  { n: 0, cd: RULES.cooldown, d: RULES.snow, v: RULES.snowV, reach: RULES.reach, auto: false },
  { n: 18, cd: 0.2, d: 8, v: 1180, reach: 780, auto: true },
  { n: 4, cd: 1.1, d: 40, v: 700, reach: 1050, auto: false },
  { n: 4, cd: 0.95, d: 32, v: 560, reach: 430, auto: false },
  { n: 60, cd: 0.1, d: 3, v: 900, reach: 270, auto: true }
] as const
/** r: how far a burst is felt; edge: what is left of it there. */
export const BOOM = { rocket: { r: 215, edge: 10 }, baby: { r: 140, edge: 10 } }
export const BABY = { v: 262, sense: 700, life: 4.2, r: 24 }
export const FLAME = { half: 21, /** the flame on the screen lasts this long after each breath */ show: 0.24 }
/** What flies: snow, ice, a pistol's pellet, a rocket, a baby in the air, a baby on its way. */
export type Shot = 0 | 1 | 2 | 3 | 4 | 5
/** What lies about: ice, the four toys, a heart. */
export type Loot = 0 | 1 | 2 | 3 | 4 | 5
export type Look = { id: string; name: string; man: Man; pins: Item[] }
export type Move = { x: number; y: number }
export type Body = { x: number; y: number; vx: number; vy: number }
export type Fighter = Body & {
  id: string; face: number; hp: number; ice: number; cd: number; pts: number; hits: number; kos: number
  out: '' | 'ko' | 'left'; place: number; outAt: number; arm: Arm; am: number; /** seconds since the last knock */ rest: number; /** keeps facing where he just shot */ hold: number; spray: number; hand: boolean; stun: number; guard: number; move: Move; seq: number; heard: number; aim: number | null; online: boolean; awayFor: number
}
export type Ball = { id: number; by: string; x: number; y: number; vx: number; vy: number; left: number; k: Shot; side?: number }
export type Pick = { id: number; x: number; y: number; k: Loot }
export type WarEvent =
  | { e: 'throw'; by: string; ice: boolean; k?: Shot } | { e: 'hit'; by: string; to: string; x: number; y: number; d: number; ice: boolean; a: number; /** 2 pellet, 3 rocket, 5 baby, 6 fire */ k?: number } | { e: 'splat'; x: number; y: number; ice: boolean; k?: Shot }
  | { e: 'boom'; x: number; y: number; k: 3 | 5 } | { e: 'land'; x: number; y: number } | { e: 'pick'; id: string; pick: number; k: Loot }
  | { e: 'out'; id: string; by: string | null } | { e: 'ice'; id: string; pick: number } | { e: 'drop'; pick: number } | { e: 'go' } | { e: 'left'; id: string }
export type Row = { id: string; name: string; pts: number; hits: number; kos: number; hp: number; place: number; out: '' | 'ko' | 'left' }
export type Result = { winner: string | null; draw: boolean; why: 'last' | 'time' | 'left'; rows: Row[] }
export type Phase = 'count' | 'play' | 'done'
/** What every screen needs once, at the start (or on a late join). */
export type WarInfo = { id: string; phase: Phase; looks: Look[]; result: Result | null }
/** One frame from the server. Arrays keep it small: about 40 bytes a fighter. */
export type Snap = { t: number; p: Phase; left: number; f: [id: string, x: number, y: number, face: number, hp: number, ice: number, pts: number, flags: number, seq: number, cd: number, vx: number, vy: number, arm?: number, am?: number][]; b: [id: number, x: number, y: number, vx: number, vy: number, k: Shot, by: string][]; k: [id: number, x: number, y: number, k?: number][]; e: WarEvent[] }

const D = Math.PI / 180
export const cleanMove = (x: unknown, y: unknown): Move => { const a = Number(x), b = Number(y); if (!Number.isFinite(a) || !Number.isFinite(b)) return { x: 0, y: 0 }; const l = Math.hypot(a, b); return l > 1 ? { x: a / l, y: b / l } : l < 0.08 ? { x: 0, y: 0 } : { x: a, y: b } }
/** Quick to start, quick to stop, a little slide: it is snow, but it has to obey the thumb. */
export const walk = (b: Body, m: Move, dt: number, stunned = false) => {
  const want = stunned ? 0 : RULES.speed, k = 1 - Math.exp(-dt * (m.x || m.y ? 13 : 9) * (icy(b.x, b.y) ? 0.22 : 1))
  b.vx += (m.x * want - b.vx) * k; b.vy += (m.y * want - b.vy) * k
  if (Math.hypot(b.vx, b.vy) < 3 && !m.x && !m.y) b.vx = b.vy = 0
  b.x += b.vx * dt; b.y += b.vy * dt; settle(b, RULES.body)
}
const r1 = (v: number) => Math.round(v * 10) / 10

export class War {
  f: Fighter[]; balls: Ball[] = []; picks: Pick[] = []; phase: Phase = 'count'; t = 0; result: Result | null = null
  private n = 1; private nextIce = 4; private nextHeart = 0; private nextArm = 0; private bag: Loot[] = []; private ev: WarEvent[] = []; private shown = new Set<string>(); private held = 0; private outs = 0
  constructor(public id: string, public looks: Look[], private rnd: () => number = Math.random, /** a walk through the town alone: no clock, no result */ private stroll = false) {
    // everyone starts exactly the same distance from the tree, facing it; who gets which doorstep is drawn by lot
    const S = spawnsFor(looks.length), lot = S.map((_, i) => i).sort(() => this.rnd() - 0.5)
    this.f = looks.map((l, i) => { const p = S[lot[i]] ?? S[0]; return { x: p.x, y: p.y, vx: 0, vy: 0, id: l.id, face: (Math.atan2(PLAZA.y - p.y, PLAZA.x - p.x) / D + 360) % 360, hp: RULES.energy, ice: 0, cd: 0, pts: 0, hits: 0, kos: 0, out: '', place: 0, outAt: 0, arm: 0, am: 0, rest: 0, hold: 0, spray: 0, hand: false, stun: 0, guard: 0, move: { x: 0, y: 0 }, seq: 0, heard: 0, aim: null, online: true, awayFor: 0 } })
  }
  get left() { return this.phase === 'count' ? RULES.round : Math.max(0, RULES.countdown + RULES.round - this.t) }
  private get(id: string) { return this.f.find(f => f.id === id) }
  standing() { return this.f.filter(f => !f.out) }
  /** Latest wish of a player. Older packets that arrive late are ignored. */
  steer(id: string, seq: unknown, x: unknown, y: unknown) { const f = this.get(id); if (!f || !Number.isInteger(seq) || (seq as number) <= f.seq || (seq as number) > f.seq + 1e6) return; f.seq = seq as number; f.move = cleanMove(x, y); f.heard = this.t }
  /** Asks for a throw. The server alone decides if the hand is ready; an early tap is kept for a moment, never doubled. */
  throwAt(id: string, a: unknown, /** a plain snowball, whatever he is carrying */ hand?: unknown) { const f = this.get(id), v = Number(a); if (!f || f.out || this.phase !== 'play' || a === null || !Number.isFinite(v)) return; if (f.cd <= 0.15) { f.aim = ((v % 360) + 360) % 360; f.hand = hand === 1 } }
  online(id: string, v: boolean) { const f = this.get(id); if (f) { f.online = v; f.awayFor = 0; if (!v) f.move = { x: 0, y: 0 }; /* a reloaded page counts from one again */ else f.seq = 0 } }
  /** This player's screen shows the town. The clock starts when all of them do, or after a short patience for a slow phone. */
  here(id: string) { this.shown.add(id) }
  /** Someone walks out of the match (or the room): others play on. */
  quit(id: string) { const f = this.get(id); if (f && !f.out && this.phase !== 'done') { this.out(f, 'left', null); this.ev.push({ e: 'left', id }); this.judge() } }

  step(dt: number) {
    if (this.phase === 'done') return
    if (this.phase === 'count' && !this.stroll && this.held < RULES.patience && this.standing().some(f => f.online && !this.shown.has(f.id))) { this.held += dt; return }
    this.t += dt
    if (this.phase === 'count') { if (this.t < (this.stroll ? 0.3 : RULES.countdown)) return; this.phase = 'play'; this.ev.push({ e: 'go' }); for (let i = 0; i < RULES.first; i++) this.drop(this.next()); this.drop(5); this.nextArm = this.t + RULES.armEvery[0]; this.nextHeart = this.t + RULES.heartEvery[0] }
    const R = RULES
    for (const f of this.f) {
      if (f.out) continue
      if (!f.online) { f.awayFor += dt; if (f.awayFor > R.away) { this.quit(f.id); continue } }
      f.cd = Math.max(0, f.cd - dt); f.stun = Math.max(0, f.stun - dt); f.guard = Math.max(0, f.guard - dt); f.hold = Math.max(0, f.hold - dt); f.spray = Math.max(0, f.spray - dt); f.rest += dt
      if (f.rest > R.rest && f.hp < R.energy) f.hp = Math.min(R.energy, f.hp + R.mend * dt)
      if (this.t - f.heard > R.quiet) f.move = { x: 0, y: 0 }
      walk(f, f.move, dt, f.stun > 0)
      if ((f.move.x || f.move.y) && f.hold <= 0) f.face = (Math.atan2(f.move.y, f.move.x) / D + 360) % 360
      if (f.aim !== null && f.cd <= 0) this.fire(f, f.aim)
      const got = this.picks.findIndex(p => Math.hypot(p.x - f.x, p.y - f.y) < R.pick && (p.k === 0 ? f.ice < R.iceMax : p.k === 5 ? f.hp < R.energy : !(f.arm === p.k && f.am >= ARM[f.arm].n)))
      if (got >= 0) {
        const [p] = this.picks.splice(got, 1)
        if (p.k === 0) { f.ice++; this.ev.push({ e: 'ice', id: f.id, pick: p.id }) } else { if (p.k === 5) f.hp = Math.min(R.energy, f.hp + R.heart); else { f.arm = p.k; f.am = ARM[p.k].n; f.cd = Math.min(f.cd, 0.2) } this.ev.push({ e: 'pick', id: f.id, pick: p.id, k: p.k }) }
      }
    }
    // two snowmen cannot stand in one spot
    const up = this.standing()
    up.forEach((a, i) => up.slice(i + 1).forEach(b => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = R.body * 1.7; if (d < m) { const k = (m - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; settle(a, R.body); settle(b, R.body) } }))
    this.balls = this.balls.filter(b => {
      if (b.k === 5) return this.crawl(b, dt)
      // small steps so a fast ball never jumps through anyone
      const n = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 18)), size = b.k === 2 ? 9 : b.k === 3 ? 22 : R.ball
      for (let i = 0; i < n; i++) {
        b.x += (b.vx * dt) / n; b.y += (b.vy * dt) / n
        const hit = up.find(f => !f.out && f.id !== b.by && Math.hypot(f.x - b.x, f.y - b.y) < R.body + size)
        if (hit) { if (b.k >= 3) this.boom(b, hit); else this.hurt(hit, b); return false }
        if (blocks(b.x, b.y, size * 0.4)) { b.x -= (b.vx * dt) / n; b.y -= (b.vy * dt) / n; if (b.k === 4) return this.land(b); if (b.k === 3) this.boom(b); else this.ev.push(this.splat(b)); return false }
      }
      b.left -= dt; if (b.left > 0) return true
      if (b.k === 4) return this.land(b); if (b.k === 3) this.boom(b); else this.ev.push(this.splat(b)); return false
    })
    if (this.t > this.nextIce) { this.nextIce = this.t + R.iceEvery[0] + this.rnd() * (R.iceEvery[1] - R.iceEvery[0]); if (this.many(0) < R.iceField) this.drop(0) }
    if (this.t > this.nextArm) { this.nextArm = this.t + R.armEvery[0] + this.rnd() * (R.armEvery[1] - R.armEvery[0]); if (this.picks.filter(p => p.k > 0 && p.k < 5).length < R.armField) this.drop(this.next()) }
    if (this.t > this.nextHeart) { this.nextHeart = this.t + R.heartEvery[0] + this.rnd() * (R.heartEvery[1] - R.heartEvery[0]); if (this.many(5) < R.heartField) this.drop(5) }
    this.judge()
  }
  private many(k: Loot) { return this.picks.filter(p => p.k === k).length }
  /** Every toy comes round once before any comes twice. */
  private next(): Loot { if (!this.bag.length) this.bag = ([1, 2, 3, 4] as Loot[]).map(k => [k, this.rnd()] as const).sort((a, b) => a[1] - b[1]).map(q => q[0]); return this.bag.pop()! }
  private splat(b: Ball): WarEvent { return { e: 'splat', x: r1(b.x), y: r1(b.y), ice: b.k === 1, ...(b.k > 1 ? { k: b.k } : {}) } }
  /** One shot of whatever he holds. */
  private fire(f: Fighter, a: number) {
    const R = RULES, k: Arm = f.hand || !f.am ? 0 : f.arm, w = ARM[k], ice = !k && f.ice > 0, cx = Math.cos(a * D), sy = Math.sin(a * D); f.aim = null; f.face = a; f.hold = Math.max(0.3, w.cd + 0.1); f.cd = w.cd
    if (ice) f.ice--; if (k && --f.am <= 0) { f.arm = 0; f.am = 0 }
    if (k === 4) {
      f.spray = FLAME.show
      for (const q of this.standing()) { if (q === f) continue; const dx = q.x - f.x, dy = q.y - f.y, d = Math.hypot(dx, dy); if (d > w.reach + R.body * 0.6) continue; const off = Math.abs(((Math.atan2(dy, dx) / D - a + 540) % 360) - 180); if (off > FLAME.half + Math.atan2(R.body * 0.7, d) / D || !clear(f, q, 6)) continue; this.knock(q, { by: f.id, x: q.x - cx * R.body, y: q.y - sy * R.body, a, d: w.d, k: 6, push: 34, stun: 0, guard: 0, through: true }) }
      return
    }
    const v = ice ? R.iceV : w.v, out = R.body + (k > 1 ? 30 : 6), kind: Shot = k ? ((k + 1) as Shot) : ice ? 1 : 0, b: Ball = { id: this.n++, by: f.id, x: f.x + cx * out, y: f.y + sy * out, vx: cx * v, vy: sy * v, left: w.reach / v, k: kind }
    this.ev.push({ e: 'throw', by: f.id, ice, ...(kind > 1 ? { k: kind } : {}) }); if (k > 1) { f.vx -= cx * (k === 2 ? 260 : 120); f.vy -= sy * (k === 2 ? 260 : 120) }
    // a long barrel cannot reach through a wall he is standing against
    if (k > 1 && blocks(b.x, b.y, 8)) { b.x = f.x; b.y = f.y }
    this.balls.push(b)
  }
  /** Down in the snow, up on hands and knees. Stays with the match a few seconds more. */
  private land(b: Ball) { b.k = 5; b.left = BABY.life; const v = Math.hypot(b.vx, b.vy) || 1; b.vx *= BABY.v / v; b.vy *= BABY.v / v; settle(b, BABY.r); this.ev.push({ e: 'land', x: r1(b.x), y: r1(b.y) }); return true }
  /** A baby goes to whoever is nearest, though never to the one who sent it, and hugs with a bang. */
  private crawl(b: Ball, dt: number) {
    let best: Fighter | null = null, near = BABY.sense; for (const f of this.standing()) { if (f.id === b.by) continue; const d = Math.hypot(f.x - b.x, f.y - b.y); if (d < RULES.body + BABY.r + 6) { this.boom(b, f); return false } if (d < near) { near = d; best = f } }
    if (best) {
      // looks a little ahead and goes round whatever stands there, keeping to the side it chose
      let a = Math.atan2(best.y - b.y, best.x - b.x); const s = b.side ?? 1, look = Math.min(70, near); for (const o of [0, 0.6 * s, -0.6 * s, 1.15 * s, -1.15 * s, 1.75 * s, -1.75 * s]) if (free(b.x + Math.cos(a + o) * look, b.y + Math.sin(a + o) * look, BABY.r * 0.8)) { if (o) b.side = Math.sign(o); a += o; break }
      const k = 1 - Math.exp(-dt * 7); b.vx += (Math.cos(a) * BABY.v - b.vx) * k; b.vy += (Math.sin(a) * BABY.v - b.vy) * k
    }
    b.x += b.vx * dt; b.y += b.vy * dt; settle(b, BABY.r); b.left -= dt; if (b.left > 0) return true
    this.boom(b); return false
  }
  private boom(b: Ball, on?: Fighter) {
    const rocket = b.k === 3, B = rocket ? BOOM.rocket : BOOM.baby, top = ARM[rocket ? 2 : 3].d; this.ev.push({ e: 'boom', x: r1(b.x), y: r1(b.y), k: rocket ? 3 : 5 })
    for (const f of this.standing()) { if (f.id === b.by) continue; const dx = f.x - b.x, dy = f.y - b.y, d = Math.max(0, Math.hypot(dx, dy) - RULES.body); if (f !== on && (d > B.r || !clear(b, f, 4))) continue; const near = f === on ? 1 : 1 - d / B.r; this.knock(f, { by: b.by, x: f.x - (dx || 1) * 0.3, y: f.y - dy * 0.3, a: Math.atan2(dy, dx) / D, d: Math.round(B.edge + (top - B.edge) * near), k: rocket ? 3 : 5, push: 460 * (0.4 + 0.6 * near), stun: 0.22, guard: 0.35, through: true }) }
  }
  /** Puts one thing down where feet can reach it, away from people and from the others. */
  private drop(k: Loot) {
    for (let i = 0; i < 80; i++) {
      const p = { x: CITY.x0 + 80 + this.rnd() * (CITY.x1 - CITY.x0 - 160), y: CITY.y0 + 80 + this.rnd() * (CITY.y1 - CITY.y0 - 160) }, q = { ...p }; settle(q, 78)
      if (Math.hypot(q.x - p.x, q.y - p.y) < 1 && !icy(p.x, p.y) && this.standing().every(f => Math.hypot(f.x - p.x, f.y - p.y) > 330) && this.picks.every(o => Math.hypot(o.x - p.x, o.y - p.y) > (o.k === k ? 700 : 380) - i * 4)) { const o: Pick = { id: this.n++, x: Math.round(p.x), y: Math.round(p.y), k }; this.picks.push(o); this.ev.push({ e: 'drop', pick: o.id }); return }
    }
  }
  private hurt(f: Fighter, b: Ball) { const R = RULES, ice = b.k === 1, small = b.k === 2; this.knock(f, { by: b.by, x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx) / D, d: ice ? R.ice : small ? ARM[1].d : R.snow, k: b.k, push: small ? 60 : R.push * (ice ? 2.2 : 1.4), stun: small ? 0.05 : R.stun, guard: small ? 0.1 : R.guard }) }
  /** Everything that hurts goes through here, so energy, points and the end of a snowman are counted in one place. */
  private knock(f: Fighter, h: { by: string; x: number; y: number; a: number; d: number; k: number; push: number; stun: number; guard: number; /** bursts and fire reach him even in the short breath after a hit */ through?: boolean }) {
    // a short breath after each hit, so nobody is melted by a crowd in one second
    const by = this.get(h.by), d = f.guard > 0 && !h.through ? 0 : Math.min(Math.ceil(f.hp), h.d)
    this.ev.push({ e: 'hit', by: h.by, to: f.id, x: r1(h.x), y: r1(h.y), d, ice: h.k === 1, a: r1(h.a), ...(h.k > 1 ? { k: h.k } : {}) }); if (!d) return
    f.hp = Math.max(0, f.hp - d); f.rest = 0; f.guard = Math.max(f.guard, h.guard); f.stun = Math.max(f.stun, h.stun); f.vx += Math.cos(h.a * D) * h.push; f.vy += Math.sin(h.a * D) * h.push
    if (by) { by.pts += d; by.hits++ }
    if (f.hp <= 0) { if (by) { by.pts += RULES.koPts; by.kos++ } this.out(f, 'ko', h.by) }
  }
  private out(f: Fighter, why: 'ko' | 'left', by: string | null) { f.out = why; f.outAt = this.t; f.move = { x: 0, y: 0 }; f.vx = f.vy = 0; this.outs++; if (why === 'ko') this.ev.push({ e: 'out', id: f.id, by }) }
  /** Ends the round once, with one result for everybody. */
  private judge() {
    if (this.phase === 'done' || this.stroll) return
    const up = this.standing(), time = this.phase === 'play' && this.t >= RULES.countdown + RULES.round
    if (up.length > 1 && !time) return
    let win: Fighter[]
    if (time) { const top = Math.max(...up.map(f => f.pts)); win = up.filter(f => f.pts === top) } else win = up
    // both fell in the very same moment
    if (!win.length) { const last = Math.max(...this.f.map(f => f.outAt)); win = this.f.filter(f => f.outAt === last) }
    const draw = win.length !== 1, rank = [...this.f].sort((a, b) => Number(win.includes(b)) - Number(win.includes(a)) || Number(a.out === 'left') - Number(b.out === 'left') || Number(!!a.out) - Number(!!b.out) || (a.out && b.out ? b.outAt - a.outAt : 0) || b.pts - a.pts)
    rank.forEach((f, i) => { f.place = win.includes(f) ? 1 : i + 1 })
    this.phase = 'done'; this.balls = []
    this.result = { winner: draw ? null : win[0].id, draw, why: time ? 'time' : this.f.filter(f => f.out === 'ko').length ? 'last' : 'left', rows: rank.map(f => ({ id: f.id, name: this.looks.find(l => l.id === f.id)!.name, pts: f.pts, hits: f.hits, kos: f.kos, hp: Math.ceil(f.hp), place: f.place, out: f.out })) }
  }
  info(): WarInfo { return { id: this.id, phase: this.phase, looks: this.looks, result: this.result } }
  /** Flags: 1 out, 2 stunned, 4 away, 8 breathing fire, 16 getting better. Events are handed over exactly once. */
  snap(): Snap {
    const e = this.ev; this.ev = []
    return { t: Math.round(this.t * 1000), p: this.phase, left: r1(this.phase === 'count' ? Math.max(0, RULES.countdown - this.t) : this.left), e, k: this.picks.map(p => [p.id, p.x, p.y, p.k]), b: this.balls.map(b => [b.id, r1(b.x), r1(b.y), Math.round(b.vx), Math.round(b.vy), b.k, b.by]),
      f: this.f.map(f => [f.id, r1(f.x), r1(f.y), Math.round(f.face), Math.ceil(f.hp), f.ice, f.pts, (f.out ? 1 : 0) | (f.stun > 0 ? 2 : 0) | (f.online ? 0 : 4) | (f.spray > 0 ? 8 : 0) | (f.rest > RULES.rest && f.hp < RULES.energy && !f.out ? 16 : 0), f.seq, r1(f.cd * 10) / 10, Math.round(f.vx), Math.round(f.vy), f.arm, f.am]) }
  }
}
