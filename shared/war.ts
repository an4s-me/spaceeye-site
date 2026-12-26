/**
 * Snowball war rules. Pure and deterministic: the server runs the one real match, and each phone runs only `walk` to move its own
 * snowman without waiting for the network. The ground is the town in city.ts, time is seconds, angles are degrees (0 = right, 90 = towards us).
 */
import type { Item, Man } from './scene'
import { blocks, CITY, icy, PLAZA, settle, spawnsFor } from './city'

export const RULES = {
  energy: 100, snow: 10, ice: 25, cooldown: 0.55, round: 90, countdown: 5.4, patience: 9,
  speed: 330, body: 44, ball: 15, snowV: 700, iceV: 860, reach: 560,
  iceMax: 2, iceField: 4, iceEvery: [5, 9] as const, pick: 62, push: 150, stun: 0.16, guard: 0.35,
  /** movement stops if a phone goes quiet, so a stuck key never walks forever */ quiet: 0.6,
  /** a fighter who lost the line is taken out of the round after this long */ away: 12, koPts: 15
}
export type Look = { id: string; name: string; man: Man; pins: Item[] }
export type Move = { x: number; y: number }
export type Body = { x: number; y: number; vx: number; vy: number }
export type Fighter = Body & {
  id: string; face: number; hp: number; ice: number; cd: number; pts: number; hits: number; kos: number
  out: '' | 'ko' | 'left'; place: number; outAt: number; stun: number; guard: number; move: Move; seq: number; heard: number; aim: number | null; online: boolean; awayFor: number
}
export type Ball = { id: number; by: string; x: number; y: number; vx: number; vy: number; left: number; ice: boolean }
export type Pick = { id: number; x: number; y: number }
export type WarEvent =
  | { e: 'throw'; by: string; ice: boolean } | { e: 'hit'; by: string; to: string; x: number; y: number; d: number; ice: boolean; a: number } | { e: 'splat'; x: number; y: number; ice: boolean }
  | { e: 'out'; id: string; by: string | null } | { e: 'ice'; id: string; pick: number } | { e: 'drop'; pick: number } | { e: 'go' } | { e: 'left'; id: string }
export type Row = { id: string; name: string; pts: number; hits: number; kos: number; hp: number; place: number; out: '' | 'ko' | 'left' }
export type Result = { winner: string | null; draw: boolean; why: 'last' | 'time' | 'left'; rows: Row[] }
export type Phase = 'count' | 'play' | 'done'
/** What every screen needs once, at the start (or on a late join). */
export type WarInfo = { id: string; phase: Phase; looks: Look[]; result: Result | null }
/** One frame from the server. Arrays keep it small: about 40 bytes a fighter. */
export type Snap = { t: number; p: Phase; left: number; f: [id: string, x: number, y: number, face: number, hp: number, ice: number, pts: number, flags: number, seq: number, cd: number, vx: number, vy: number][]; b: [id: number, x: number, y: number, vx: number, vy: number, ice: 0 | 1, by: string][]; k: [number, number, number][]; e: WarEvent[] }

const D = Math.PI / 180, clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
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
  private n = 1; private nextIce = 4; private ev: WarEvent[] = []; private shown = new Set<string>(); private held = 0; private outs = 0
  constructor(public id: string, public looks: Look[], private rnd: () => number = Math.random, /** a walk through the town alone: no clock, no result */ private stroll = false) {
    // everyone starts exactly the same distance from the tree, facing it; who gets which doorstep is drawn by lot
    const S = spawnsFor(looks.length), lot = S.map((_, i) => i); for (let i = lot.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [lot[i], lot[j]] = [lot[j], lot[i]] }
    this.f = looks.map((l, i) => { const p = S[lot[i]] ?? S[0]; return { x: p.x, y: p.y, vx: 0, vy: 0, id: l.id, face: (Math.atan2(PLAZA.y - p.y, PLAZA.x - p.x) / D + 360) % 360, hp: RULES.energy, ice: 0, cd: 0, pts: 0, hits: 0, kos: 0, out: '', place: 0, outAt: 0, stun: 0, guard: 0, move: { x: 0, y: 0 }, seq: 0, heard: 0, aim: null, online: true, awayFor: 0 } })
  }
  get left() { return this.phase === 'count' ? RULES.round : Math.max(0, RULES.countdown + RULES.round - this.t) }
  private get(id: string) { return this.f.find(f => f.id === id) }
  standing() { return this.f.filter(f => !f.out) }
  /** Latest wish of a player. Older packets that arrive late are ignored. */
  steer(id: string, seq: unknown, x: unknown, y: unknown) { const f = this.get(id); if (!f || !Number.isInteger(seq) || (seq as number) <= f.seq || (seq as number) > f.seq + 1e6) return; f.seq = seq as number; f.move = cleanMove(x, y); f.heard = this.t }
  /** Asks for a throw. The server alone decides if the hand is ready; an early tap is kept for a moment, never doubled. */
  throwAt(id: string, a: unknown) { const f = this.get(id), v = Number(a); if (!f || f.out || this.phase !== 'play' || !Number.isFinite(v)) return; if (f.cd <= 0.15) f.aim = ((v % 360) + 360) % 360 }
  online(id: string, v: boolean) { const f = this.get(id); if (f) { f.online = v; f.awayFor = 0; if (!v) f.move = { x: 0, y: 0 }; /* a reloaded page counts from one again */ else f.seq = 0 } }
  /** This player's screen shows the town. The clock starts when all of them do, or after a short patience for a slow phone. */
  here(id: string) { this.shown.add(id) }
  /** Someone walks out of the match (or the room): others play on. */
  quit(id: string) { const f = this.get(id); if (f && !f.out && this.phase !== 'done') { this.out(f, 'left', null); this.ev.push({ e: 'left', id }); this.judge() } }

  step(dt: number) {
    if (this.phase === 'done') return
    if (this.phase === 'count' && !this.stroll && this.held < RULES.patience && this.standing().some(f => f.online && !this.shown.has(f.id))) { this.held += dt; return }
    this.t += dt
    if (this.phase === 'count') { if (this.t < (this.stroll ? 0.3 : RULES.countdown)) return; this.phase = 'play'; this.ev.push({ e: 'go' }) }
    const R = RULES
    for (const f of this.f) {
      if (f.out) continue
      if (!f.online) { f.awayFor += dt; if (f.awayFor > R.away) { this.quit(f.id); continue } }
      f.cd = Math.max(0, f.cd - dt); f.stun = Math.max(0, f.stun - dt); f.guard = Math.max(0, f.guard - dt)
      if (this.t - f.heard > R.quiet) f.move = { x: 0, y: 0 }
      walk(f, f.move, dt, f.stun > 0)
      if (f.move.x || f.move.y) f.face = (Math.atan2(f.move.y, f.move.x) / D + 360) % 360
      if (f.aim !== null && f.cd <= 0) {
        const ice = f.ice > 0, v = ice ? R.iceV : R.snowV, a = f.aim; f.aim = null; f.face = a; f.cd = R.cooldown; if (ice) f.ice--
        this.balls.push({ id: this.n++, by: f.id, x: f.x + Math.cos(a * D) * (R.body + 6), y: f.y + Math.sin(a * D) * (R.body + 6), vx: Math.cos(a * D) * v, vy: Math.sin(a * D) * v, left: R.reach / v, ice }); this.ev.push({ e: 'throw', by: f.id, ice })
      }
      const got = f.ice < R.iceMax ? this.picks.findIndex(p => Math.hypot(p.x - f.x, p.y - f.y) < R.pick) : -1
      if (got >= 0) { const [p] = this.picks.splice(got, 1); f.ice++; this.ev.push({ e: 'ice', id: f.id, pick: p.id }) }
    }
    // two snowmen cannot stand in one spot
    const up = this.standing()
    up.forEach((a, i) => up.slice(i + 1).forEach(b => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = R.body * 1.7; if (d < m) { const k = (m - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; settle(a, R.body); settle(b, R.body) } }))
    this.balls = this.balls.filter(b => {
      // small steps so a fast ball never jumps through anyone
      const n = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 18))
      for (let i = 0; i < n; i++) {
        b.x += (b.vx * dt) / n; b.y += (b.vy * dt) / n
        // of two people standing close together the nearer one is hit, not whoever sits first in the list
        let hit: Fighter | null = null, gap = R.body + R.ball; for (const f of up) if (!f.out && f.id !== b.by) { const g = Math.hypot(f.x - b.x, f.y - b.y); if (g < gap) { gap = g; hit = f } }
        if (hit) { this.hurt(hit, b); return false }
        if (blocks(b.x, b.y, R.ball * 0.4)) { this.ev.push({ e: 'splat', x: r1(b.x), y: r1(b.y), ice: b.ice }); return false }
      }
      b.left -= dt; if (b.left > 0) return true
      this.ev.push({ e: 'splat', x: r1(b.x), y: r1(b.y), ice: b.ice }); return false
    })
    if (this.t > this.nextIce) { this.nextIce = this.t + R.iceEvery[0] + this.rnd() * (R.iceEvery[1] - R.iceEvery[0]); if (this.picks.length < R.iceField) this.spawnIce() }
    this.judge()
  }
  private spawnIce() {
    for (let i = 0; i < 60; i++) {
      const p = { x: CITY.x0 + 80 + this.rnd() * (CITY.x1 - CITY.x0 - 160), y: CITY.y0 + 80 + this.rnd() * (CITY.y1 - CITY.y0 - 160) }, q = { ...p }; settle(q, 78)
      if (Math.hypot(q.x - p.x, q.y - p.y) < 1 && !icy(p.x, p.y) && this.standing().every(f => Math.hypot(f.x - p.x, f.y - p.y) > 330) && this.picks.every(o => Math.hypot(o.x - p.x, o.y - p.y) > 420)) { const k = { id: this.n++, x: Math.round(p.x), y: Math.round(p.y) }; this.picks.push(k); this.ev.push({ e: 'drop', pick: k.id }); return }
    }
  }
  private hurt(f: Fighter, b: Ball) {
    const by = this.get(b.by), R = RULES, a = Math.atan2(b.vy, b.vx) / D
    // a short breath after each hit, so nobody is melted by a crowd in one second
    const d = f.guard > 0 ? 0 : Math.min(f.hp, b.ice ? R.ice : R.snow)
    this.ev.push({ e: 'hit', by: b.by, to: f.id, x: r1(b.x), y: r1(b.y), d, ice: b.ice, a: r1(a) }); if (!d) return
    f.hp -= d; f.guard = R.guard; f.stun = R.stun; const p = R.push * (b.ice ? 2.2 : 1.4); f.vx += Math.cos(a * D) * p; f.vy += Math.sin(a * D) * p
    if (by) { by.pts += d; by.hits++ }
    if (f.hp <= 0) { if (by) { by.pts += R.koPts; by.kos++ } this.out(f, 'ko', b.by) }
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
    this.result = { winner: draw ? null : win[0].id, draw, why: time ? 'time' : this.f.filter(f => f.out === 'ko').length ? 'last' : 'left', rows: rank.map(f => ({ id: f.id, name: this.looks.find(l => l.id === f.id)!.name, pts: f.pts, hits: f.hits, kos: f.kos, hp: f.hp, place: f.place, out: f.out })) }
  }
  info(): WarInfo { return { id: this.id, phase: this.phase, looks: this.looks, result: this.result } }
  /** Flags: 1 out, 2 stunned, 4 away. Events are handed over exactly once. */
  snap(): Snap {
    const e = this.ev; this.ev = []
    return { t: Math.round(this.t * 1000), p: this.phase, left: r1(this.phase === 'count' ? Math.max(0, RULES.countdown - this.t) : this.left), e, k: this.picks.map(p => [p.id, p.x, p.y]), b: this.balls.map(b => [b.id, r1(b.x), r1(b.y), Math.round(b.vx), Math.round(b.vy), b.ice ? 1 : 0, b.by]),
      f: this.f.map(f => [f.id, r1(f.x), r1(f.y), Math.round(f.face), f.hp, f.ice, f.pts, (f.out ? 1 : 0) | (f.stun > 0 ? 2 : 0) | (f.online ? 0 : 4), f.seq, r1(f.cd * 10) / 10, Math.round(f.vx), Math.round(f.vy)]) }
  }
}
