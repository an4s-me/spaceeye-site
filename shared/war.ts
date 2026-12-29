/**
 * Snowball war rules. Pure and deterministic: the server runs the one real match, and each phone runs only `walk` to move its own
 * snowman without waiting for the network. The ground is one of the lands in maps.ts, time is seconds, angles are degrees (0 = right, 90 = towards us).
 */
import type { Item, Man } from './scene'
import { HUB, type At, type Land } from './land'
import { landOf, type MapId } from './maps'

/** Goes up whenever a map or the rules change. A page and a server that do not agree on it never share a round: one would draw walls where the other has streets. */
export const TOWN = 4
export const RULES = {
  energy: 100, snow: 10, ice: 25, cooldown: 0.55, round: 120, countdown: 5.4, patience: 9,
  speed: 330, body: 44, ball: 15, snowV: 700, iceV: 860, reach: 560,
  iceMax: 2, iceField: 4, iceEvery: [5, 9] as const, pick: 62, push: 150, stun: 0.16, guard: 0.35,
  /** Left alone for `rest` seconds a snowman slowly freezes whole again, sooner and faster beside a stove; a heart gives a good part back at once. */ rest: 5, mend: 3, warmRest: 2, warmMend: 7, heart: 35, heartField: 3, heartEvery: [9, 15] as const, armField: 5, armEvery: [4.5, 7.5] as const,
  /** A slide on the belly: quick, short, and then a wait. */ dash: { time: 0.2, v: 780, cd: 2.4 },
  /** movement stops if a phone goes quiet, so a stuck key never walks forever */ quiet: 0.6,
  /** a fighter who lost the line is taken out of the round after this long */ away: 12, koPts: 15,
  /** the school bell: two toys at once, one on each side of the yard */ bell: 28
}
/** What a hand can hold. 0 is the snowball everybody always has. The list may only grow at its end: numbers travel on the line. */
export const ARMS = ['snow', 'pistol', 'bazooka', 'nursery', 'torch', 'tears', 'papers', 'tea', 'alarm', 'second', 'sharbat', 'umbrella'] as const
export type Arm = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11
export const TOYS = ARMS.length - 1
/** n: shots in it. cd: seconds between shots. v, reach: how fast and how far. auto: keeps going while held. lob: flies over walls and comes down where you ask, never nearer than `min`. self: used on yourself, needs no aim. */
export const ARM: readonly { n: number; cd: number; d: number; v: number; reach: number; auto: boolean; lob?: number; min?: number; self?: boolean }[] = [
  { n: 0, cd: RULES.cooldown, d: RULES.snow, v: RULES.snowV, reach: RULES.reach, auto: false },
  { n: 18, cd: 0.2, d: 8, v: 1180, reach: 780, auto: true },
  { n: 4, cd: 1.1, d: 40, v: 700, reach: 1050, auto: false },
  { n: 4, cd: 0.95, d: 32, v: 560, reach: 430, auto: false },
  { n: 60, cd: 0.1, d: 3, v: 900, reach: 270, auto: true },
  /* tears */ { n: 46, cd: 0.1, d: 2, v: 780, reach: 430, auto: true },
  /* papers */ { n: 3, cd: 1.25, d: 30, v: 0, reach: 760, auto: false, lob: 0.85, min: 170 },
  /* tea */ { n: 3, cd: 1.1, d: 8, v: 640, reach: 640, auto: false },
  /* alarm */ { n: 2, cd: 1, d: 22, v: 0, reach: 460, auto: false, lob: 0.5, min: 120 },
  /* second */ { n: 3, cd: 1, d: 24, v: 440, reach: 1000, auto: false },
  /* sharbat */ { n: 1, cd: 0.4, d: 0, v: 0, reach: 0, auto: false, self: true },
  /* umbrella */ { n: 36, cd: 0.1, d: 0, v: 0, reach: 0, auto: true, self: true }
]
/** r: how far a burst is felt; edge: what is left of it there. */
export const BOOM = { rocket: { r: 215, edge: 10 }, baby: { r: 140, edge: 10 }, papers: { r: 165, edge: 12 }, alarm: { r: 205, edge: 10 } }
export const BABY = { v: 262, sense: 700, life: 4.2, r: 24 }
export const FLAME = { half: 21, /** the flame on the screen lasts this long after each breath */ show: 0.24 }
/** wet: each drop adds this much, up to a whole; at a whole he is this much slower; and dries by this much a second. */
export const TEARS = { add: 0.15, slow: 0.42, dry: 0.5, fan: 7 }
/** A snowman on his break cannot move or throw, is hit for less, wakes sooner if he struggles, and cannot be sent on another for a while. */
export const BREAK = { time: 1.5, shake: 0.13, soft: 0.6, after: 3.2 }
export const ALARM = { wait: 1.5, stun: 0.34 }
export const ROLL = { r: 30, life: 2.8, bounces: 4, push: 540 }
export const SHARBAT = { time: 5.5, pace: 1.28, soft: 0.65 }
export const SHADE = { half: 78, show: 0.26, pace: 0.8 }
/** What flies: snow, ice, a pistol's pellet, a rocket, a baby in the air, a baby on its way, a tear, a bundle of notes, a glass of tea, an alarm in the air, an alarm ticking, a second-round pupil. */
export type Shot = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11
/** Hits that no flying thing made. */
export const FIRE = 20
/** What lies about: ice, every toy by its number, and a heart. */
export type Loot = number
export const HEART = 12
/** A box with a surprise in it: one of the frost powers. */
export const BOX = 13
export const POWERS = ['', 'hide', 'fly', 'jump', 'rush', 'shell', 'frost'] as const
export type Power = 0 | 1 | 2 | 3 | 4 | 5 | 6
/** last: how long each works (the leap: how long the crystals gather; the frost: how long its ring is seen). rest: nothing new may be started for so long after one ends. */
export const POWER = { last: [0, 5, 4, 0.55, 3, 4, 0.5] as const, rest: 6, field: 2, every: [8, 12] as const, /** a hidden one leaves a puff of snow this often, and shows himself this long after a throw */ puff: 0.5, peek: 0.45, fly: 1.22, rush: 1.45, shell: 0.94, frost: { r: 310, d: 6, time: 1.15 } }
export type Look = { id: string; name: string; man: Man; pins: Item[]; /** 0 or 1 when two sides play */ team?: 0 | 1; /** moved by the computer, only ever in training */ bot?: boolean }
export type Move = { x: number; y: number }
export type Body = { x: number; y: number; vx: number; vy: number; /** seconds of slide left, and which way */ dash: number; dx: number; dy: number }
export type Fighter = Body & {
  id: string; team: 0 | 1 | -1; face: number; hp: number; ice: number; cd: number; pts: number; hits: number; kos: number
  out: '' | 'ko' | 'left'; place: number; outAt: number; arm: Arm; am: number; /** seconds since the last knock */ rest: number; /** keeps facing where he just shot */ hold: number; spray: number; hand: boolean; stun: number; guard: number; move: Move; seq: number; heard: number; aim: number | null; /** how far away a lobbed thing should land */ far: number; online: boolean; awayFor: number
  dcd: number; dashN: number; wet: number; numb: number; calm: number; boost: number; shade: number; shook: number
  /** a power in the pocket, the one at work, how long it still works, and how long until the next may start */ has: Power; pw: Power; pl: number; pcd: number; powN: number; peek: number; /** where a hidden one was last given away */ gx: number; gy: number; gt: number; /** where a leap ends */ tx: number; ty: number; iced: number
}
export type Ball = { id: number; by: string; x: number; y: number; vx: number; vy: number; left: number; all: number; k: Shot; side?: number; got?: string[]; turns?: number }
export type Pick = { id: number; x: number; y: number; k: Loot; am?: number }
export type WarEvent =
  | { e: 'throw'; by: string; ice: boolean; k?: Shot } | { e: 'hit'; by: string; to: string; x: number; y: number; d: number; ice: boolean; a: number; /** what did it: a Shot, or FIRE */ k?: number } | { e: 'splat'; x: number; y: number; ice: boolean; k?: Shot }
  | { e: 'boom'; x: number; y: number; k: Shot } | { e: 'land'; x: number; y: number; k?: Shot } | { e: 'pick'; id: string; pick: number; k: Loot; /** what was in the box */ w?: Power }
  | { e: 'out'; id: string; by: string | null } | { e: 'ice'; id: string; pick: number } | { e: 'drop'; pick: number } | { e: 'go' } | { e: 'left'; id: string }
  | { e: 'dash'; id: string; a: number } | { e: 'numb'; id: string } | { e: 'wake'; id: string } | { e: 'drink'; id: string } | { e: 'block'; id: string; x: number; y: number; k: number } | { e: 'bell' } | { e: 'back'; id: string } | { e: 'bump'; x: number; y: number }
  | { e: 'pow'; id: string; k: Power; x: number; y: number; /** where a leap will end */ tx?: number; ty?: number } | { e: 'powend'; id: string; k: Power } | { e: 'warp'; id: string; x: number; y: number; fx: number; fy: number } | { e: 'nowhere'; id: string }
export type Row = { id: string; name: string; pts: number; hits: number; kos: number; hp: number; place: number; out: '' | 'ko' | 'left'; team?: 0 | 1 }
export type Result = { winner: string | null; draw: boolean; why: 'last' | 'time' | 'left'; rows: Row[]; /** the side that won, when sides played */ side?: 0 | 1; sum?: [number, number] }
export type Phase = 'count' | 'play' | 'done'
/** What every screen needs once, at the start (or on a late join). */
export type WarInfo = { id: string; phase: Phase; looks: Look[]; result: Result | null; map: MapId }
/** Flags of a fighter: 1 out, 2 stunned, 4 away, 8 breathing fire, 16 getting better, 32 sliding, 64 on his break, 128 wet, 256 on sharbat, 512 under the umbrella, 1024 frozen, 2048 not to be seen (then the place is only where his last puff of snow came down). */
export const F = { out: 1, stun: 2, away: 4, fire: 8, mend: 16, dash: 32, numb: 64, wet: 128, boost: 256, shade: 512, iced: 1024, hid: 2048 }
/** One frame from the server. Arrays keep it small. The last five of a fighter are what his own phone needs to walk on: slide left (ms), its direction, seconds until the next slide (x100), how long ago his last wish was heard (ms), pace (x100). */
export type Snap = { t: number; p: Phase; left: number; f: [id: string, x: number, y: number, face: number, hp: number, ice: number, pts: number, flags: number, seq: number, cd: number, vx: number, vy: number, arm: number, am: number, dash: number, da: number, dcd: number, age: number, pace: number, /** the last four: power in the pocket, at work, ms left, hundredths until the next */ has: number, pw: number, pl: number, pcd: number][]; b: [id: number, x: number, y: number, vx: number, vy: number, k: Shot, by: string, left?: number, all?: number][]; k: [id: number, x: number, y: number, k?: number][]; e: WarEvent[] }

const D = Math.PI / 180, wrap = (a: number) => ((a % 360) + 360) % 360, apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)
export const cleanMove = (x: unknown, y: unknown): Move => { const a = Number(x), b = Number(y); if (!Number.isFinite(a) || !Number.isFinite(b)) return { x: 0, y: 0 }; const l = Math.hypot(a, b); return l > 1 ? { x: a / l, y: b / l } : l < 0.08 ? { x: 0, y: 0 } : { x: a, y: b } }
/** Quick to start, quick to stop, a little slide: it is snow, but it has to obey the thumb. `pace` is what he is under: 0 cannot move, 1 is himself. */
export const walk = (land: Land, b: Body, m: Move, dt: number, pace = 1, /** a hand's breadth above the snow: low things and the ground do not matter */ air = false) => {
  if (b.dash > 0 && b.dash < dt) { const d = b.dash; walk(land, b, m, d, pace, air); b.dash = 0; walk(land, b, m, dt - d, pace, air); return }
  const u = air ? SKY : land.under(b.x, b.y)
  if (b.dash > 0) {
    b.dash -= dt; const v = RULES.dash.v * (0.55 + 0.45 * Math.min(1, u.pace)); b.vx = b.dx * v; b.vy = b.dy * v
    // off the belly and on: on ice most of the speed stays
    if (b.dash <= 1e-6) { b.dash = 0; const k = u.grip < 0.5 ? 0.86 : 0.5; b.vx *= k; b.vy *= k }
  } else {
    const want = RULES.speed * pace * u.pace, k = 1 - Math.exp(-dt * (m.x || m.y ? 13 : 9) * u.grip)
    b.vx += (m.x * want - b.vx) * k; b.vy += (m.y * want - b.vy) * k
    if (Math.hypot(b.vx, b.vy) < 3 && !m.x && !m.y) b.vx = b.vy = 0
  }
  b.x += (b.vx + u.fx) * dt; b.y += (b.vy + u.fy) * dt; land.settle(b, RULES.body, air)
}
const SKY = { pace: 1, grip: 0.7, fx: 0, fy: 0 }
export const slide = (b: Body, a: number) => { b.dash = RULES.dash.time; b.dx = Math.cos(a * D); b.dy = Math.sin(a * D) }
export const still = (): Body => ({ x: 0, y: 0, vx: 0, vy: 0, dash: 0, dx: 0, dy: 0 })
const r1 = (v: number) => Math.round(v * 10) / 10
export type Kind = 'round' | 'stroll' | 'drill'

export class War {
  f: Fighter[]; balls: Ball[] = []; picks: Pick[] = []; phase: Phase = 'count'; t = 0; result: Result | null = null; land: Land
  private n = 1; private nextIce = 4; private nextHeart = 0; private nextArm = 0; private nextBell = RULES.bell; private nextBox = 0; private sack: Power[] = []; private bag: Loot[] = []; private ev: WarEvent[] = []; private shown = new Set<string>(); private held = 0; private outs = 0; private rack: { x: number; y: number; k: Loot; at: number }[] = []; private home: At[]
  constructor(public id: string, public looks: Look[], private rnd: () => number = Math.random, readonly map: MapId = 'city', /** stroll: alone, no clock, no result. drill: the same with every toy laid out and somebody to throw at */ private kind: Kind = 'round') {
    this.land = landOf(map)
    // everyone starts the same walk from the tree, facing it; who gets which doorstep is drawn by lot, and two sides start on two sides
    const n = looks.length, S = this.land.spawnsFor(n), lot = S.map((_, i) => i).sort(() => this.rnd() - 0.5), sides = looks.some(l => l.team !== undefined), at: At[] = []
    if (sides) { const W = this.land.spawns, L = [W.filter(p => p.x < HUB.x), W.filter(p => p.x > HUB.x)], flip = this.rnd() < 0.5 ? 1 : 0, c = [0, 0], pairs = [0, 1, 2].sort(() => this.rnd() - 0.5); looks.forEach((l, i) => { const s = (l.team ?? 0) as 0 | 1; at[i] = L[s ^ flip][pairs[c[s]++ % 3]] }) } else if (kind === 'drill') looks.forEach((_, i) => { at[i] = i ? { x: HUB.x, y: HUB.y + 270 } : { x: HUB.x, y: HUB.y + 540 }; const p = { ...at[i] }; this.land.settle(p, 60); at[i] = p }); else looks.forEach((_, i) => { at[i] = S[lot[i]] ?? S[0] })
    this.home = at
    this.f = looks.map((l, i) => { const p = at[i]; return { ...still(), x: p.x, y: p.y, id: l.id, team: l.team ?? -1, face: wrap(Math.atan2(HUB.y - p.y, HUB.x - p.x) / D), hp: RULES.energy, ice: 0, cd: 0, pts: 0, hits: 0, kos: 0, out: '', place: 0, outAt: 0, arm: 0, am: 0, rest: 0, hold: 0, spray: 0, hand: false, stun: 0, guard: 0, move: { x: 0, y: 0 }, seq: 0, heard: 0, aim: null, far: 0, online: true, awayFor: 0, dcd: 0, dashN: 0, wet: 0, numb: 0, calm: 0, boost: 0, shade: 0, shook: 0, has: 0, pw: 0, pl: 0, pcd: 0, powN: 0, peek: 0, gx: p.x, gy: p.y, gt: 0, tx: 0, ty: 0, iced: 0 } })
  }
  get left() { return this.phase === 'count' ? RULES.round : Math.max(0, RULES.countdown + RULES.round - this.t) }
  private get(id: string) { return this.f.find(f => f.id === id) }
  standing() { return this.f.filter(f => !f.out) }
  foes(f: Fighter) { return this.f.filter(q => !q.out && q !== f && (f.team < 0 || q.team !== f.team)) }
  /** Nobody hurts his own side, or himself. */
  private foe(by: string, q: Fighter) { if (q.id === by) return false; const a = this.get(by); return !a || a.team < 0 || a.team !== q.team }
  private get endless() { return this.kind !== 'round' }
  /** Latest wish of a player: which way, and how many slides he has asked for so far. Older packets that arrive late are ignored. */
  steer(id: string, seq: unknown, x: unknown, y: unknown, dash?: unknown, a?: unknown) {
    const f = this.get(id); if (!f || !Number.isInteger(seq) || (seq as number) <= f.seq || (seq as number) > f.seq + 1e6) return; f.seq = seq as number; f.move = cleanMove(x, y); f.heard = this.t
    if (!Number.isInteger(dash) || dash === f.dashN) return; const more = (dash as number) > f.dashN || (dash as number) === 0; f.dashN = dash as number; if (!more || !dash || f.out || this.phase !== 'play') return
    if (this.struggle(f)) return; if (f.dcd > 0.12 || f.stun > 0) return
    const v = Number(a), d = f.move.x || f.move.y ? Math.atan2(f.move.y, f.move.x) / D : a !== undefined && a !== null && Number.isFinite(v) ? v : f.face; slide(f, d); f.dcd = RULES.dash.cd; this.ev.push({ e: 'dash', id, a: Math.round(wrap(d)) })
  }
  /** Asks for a throw. The server alone decides if the hand is ready; an early tap is kept for a moment, never doubled. */
  throwAt(id: string, a: unknown, /** a plain snowball, whatever he is carrying */ hand?: unknown, /** how far away it should come down */ far?: unknown) { const f = this.get(id), v = Number(a), q = Number(far); if (!f || f.out || this.phase !== 'play' || a === null || !Number.isFinite(v)) return; if (this.struggle(f)) return; if (f.cd <= 0.15) { f.aim = wrap(v); f.hand = hand === 1; f.far = far !== null && Number.isFinite(q) ? q : 0 } }
  /** Every push of a button shakes a little of the break off, as long as they are real pushes and not a flood. */
  private struggle(f: Fighter) { if (f.numb <= 0) return false; if (this.t - f.shook > 0.09) { f.shook = this.t; f.numb = Math.max(0.01, f.numb - BREAK.shake) } return true }
  online(id: string, v: boolean) { const f = this.get(id); if (f) { f.online = v; f.awayFor = 0; if (!v) f.move = { x: 0, y: 0 }; /* a reloaded page counts from one again */ else { f.seq = 0; f.dashN = 0; f.powN = 0 } } }
  /** This player's screen shows the town. The clock starts when all of them do, or after a short patience for a slow phone. */
  here(id: string) { this.shown.add(id) }
  /** Someone walks out of the match (or the room): others play on. */
  quit(id: string) { const f = this.get(id); if (f && !f.out && this.phase !== 'done') { this.out(f, 'left', null); this.ev.push({ e: 'left', id }); this.judge() } }
  /** How fast he is right now, for his phone and for the server alike. */
  pace(f: Fighter) { return f.stun > 0 || f.numb > 0 ? 0 : (1 - TEARS.slow * f.wet) * (f.boost > 0 ? SHARBAT.pace : 1) * (f.shade > 0 ? SHADE.pace : 1) * (f.pw === 4 ? POWER.rush / (f.boost > 0 ? 1.15 : 1) : f.pw === 2 ? POWER.fly : f.pw === 5 ? POWER.shell : f.pw === 3 ? 0.25 : 1) }

  step(dt: number) {
    if (this.phase === 'done') return
    if (this.phase === 'count' && !this.endless && this.held < RULES.patience && this.standing().some(f => f.online && !this.shown.has(f.id))) { this.held += dt; return }
    this.t += dt
    if (this.phase === 'count') { if (this.t < (this.endless ? 0.3 : RULES.countdown)) return; this.phase = 'play'; this.ev.push({ e: 'go' }); if (this.kind === 'drill') this.lay(); else this.gear(); this.nextArm = this.t + RULES.armEvery[0]; this.nextHeart = this.t + RULES.heartEvery[0]; this.nextBell = this.t + RULES.bell; this.nextBox = this.t + POWER.every[0] }
    const R = RULES, L = this.land
    for (const f of this.f) {
      if (f.out) { if (this.kind === 'drill' && this.t - f.outAt > 1.8) this.rise(f); continue }
      if (!f.online) { f.awayFor += dt; if (f.awayFor > R.away) { this.quit(f.id); continue } }
      const less = (v: number) => Math.max(0, v - dt), was = f.numb
      f.cd = less(f.cd); f.stun = less(f.stun); f.guard = less(f.guard); f.hold = less(f.hold); f.spray = less(f.spray); f.dcd = less(f.dcd); f.numb = less(f.numb); f.calm = less(f.calm); f.boost = less(f.boost); f.shade = less(f.shade); f.pcd = less(f.pcd); f.peek = less(f.peek); f.iced = less(f.iced); f.rest += dt; if (f.pw) { f.pl = less(f.pl); if (!f.pl) this.over(f) } if (f.pw === 1 && (this.t - f.gt > POWER.puff || f.peek > 0)) { f.gt = this.t; f.gx = f.x; f.gy = f.y }
      if (was > 0 && !f.numb) this.ev.push({ e: 'wake', id: f.id })
      const hot = L.warm(f.x, f.y); f.wet = Math.max(0, f.wet - dt * (hot ? 3 : TEARS.dry)); if (f.rest > (hot ? R.warmRest : R.rest) && f.hp < R.energy) f.hp = Math.min(R.energy, f.hp + (hot ? R.warmMend : R.mend) * dt)
      if (this.t - f.heard > R.quiet) f.move = { x: 0, y: 0 }
      walk(L, f, f.move, dt, this.pace(f), f.pw === 2)
      if ((f.move.x || f.move.y) && f.hold <= 0 && !f.numb) f.face = wrap(Math.atan2(f.move.y, f.move.x) / D)
      if (f.aim !== null && f.cd <= 0 && f.numb <= 0) this.fire(f, f.aim)
      const got = f.pw === 2 || f.pw === 3 ? -1 : this.picks.findIndex(p => Math.hypot(p.x - f.x, p.y - f.y) < R.pick && (p.k === 0 ? f.ice < R.iceMax : p.k === HEART ? f.hp < R.energy : p.k === BOX ? !f.has : !(f.arm === p.k && f.am >= ARM[f.arm].n)))
      if (got >= 0) {
        const [p] = this.picks.splice(got, 1)
        if (p.k === 0) { f.ice++; this.ev.push({ e: 'ice', id: f.id, pick: p.id }) } else if (p.k === BOX) { f.has = this.wrap_(); this.ev.push({ e: 'pick', id: f.id, pick: p.id, k: BOX, w: f.has }) } else { if (p.k === HEART) f.hp = Math.min(R.energy, f.hp + R.heart); else { f.arm = p.k as Arm; f.am = p.am ?? ARM[p.k].n; f.cd = Math.min(f.cd, 0.2) } this.ev.push({ e: 'pick', id: f.id, pick: p.id, k: p.k }) }
        const s = this.rack.find(q => q.x === p.x && q.y === p.y); if (s) s.at = this.t + 3
      }
    }
    // two snowmen cannot stand in one spot
    const up = this.standing()
    up.forEach((a, i) => up.slice(i + 1).forEach(b => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = R.body * 1.7; if (d < m) { const k = (m - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; L.settle(a, R.body); L.settle(b, R.body) } }))
    this.balls = this.balls.filter(b => this.fly(b, dt, up))
    if (this.kind === 'drill') { for (const s of this.rack) if (s.at && this.t > s.at) { s.at = 0; this.put(s.x, s.y, s.k) } return }
    if (this.t > this.nextIce) { this.nextIce = this.t + this.between(R.iceEvery); if (this.many(0) < R.iceField) this.drop(0) }
    if (this.t > this.nextArm) { this.nextArm = this.t + this.between(R.armEvery); if (this.picks.filter(p => p.k > 0 && p.k < HEART).length < R.armField) this.drop(this.next()) }
    if (this.t > this.nextHeart) { this.nextHeart = this.t + this.between(R.heartEvery); if (this.many(HEART) < R.heartField) this.drop(HEART) }
    if (this.t > this.nextBox) { this.nextBox = this.t + this.between(POWER.every); if (this.many(BOX) < POWER.field + +(up.length > 3)) this.drop(BOX) }
    if (this.t > this.nextBell) { this.nextBell = this.t + R.bell; if (this.map === 'school' && !this.endless) { this.ev.push({ e: 'bell' }); const k = this.next(), p = this.place(k); if (p) for (const x of [p.x, HUB.x * 2 - p.x]) this.put(x, p.y, k) } }
    this.judge()
  }
  private between(q: readonly [number, number]) { return q[0] + this.rnd() * (q[1] - q[0]) }
  private many(k: Loot) { return this.picks.filter(p => p.k === k).length }
  /** Every toy comes round once before any comes twice. */
  private next(): Loot { if (!this.bag.length) this.bag = Array.from({ length: TOYS }, (_, i) => i + 1).map(k => [k, this.rnd()] as const).sort((a, b) => a[1] - b[1]).map(q => q[0]); return this.bag.pop()! }
  /** Every power comes once before any comes twice, whoever opens the box. */
  private wrap_(): Power { if (!this.sack.length) this.sack = this.kind === 'drill' ? [6, 5, 4, 3, 2, 1] : ([1, 2, 3, 4, 5, 6] as Power[]).map(k => [k, this.rnd()] as const).sort((a, b) => a[1] - b[1]).map(q => q[0]); return this.sack.pop()! }
  /** Uses what is in the pocket. `n` counts the presses, so one press is one use however often it arrives. */
  power(id: string, n: unknown) {
    const f = this.get(id); if (!f || !Number.isInteger(n) || (n as number) <= f.powN) return; f.powN = n as number; if (f.out || this.phase !== 'play' || !f.has || f.pw || f.pcd > 0.1 || f.numb > 0) return
    const k = f.has, at = { x: r1(f.x), y: r1(f.y) }
    if (k === 3) { const p = this.across(f); if (!p) { this.ev.push({ e: 'nowhere', id }); return } f.tx = p.x; f.ty = p.y }
    f.has = 0; f.pw = k; f.pl = POWER.last[k]; this.ev.push({ e: 'pow', id, k, ...at, ...(k === 3 ? { tx: f.tx, ty: f.ty } : {}) })
    if (k === 1) { f.gx = f.x; f.gy = f.y; f.gt = this.t; f.peek = 0 }
    if (k === 6) for (const q of this.foes(f)) { const d = Math.hypot(q.x - f.x, q.y - f.y); if (d > POWER.frost.r || q.calm > 0 || q.boost > 0 || q.pw === 2 || q.pw === 5 || q.pw === 3 || !this.land.clear(f, q, 4)) { if (d <= POWER.frost.r && q.pw === 5) this.ev.push({ e: 'block', id: q.id, x: r1(q.x), y: r1(q.y), k: 1 }); continue } this.knock(q, { by: f.id, x: q.x, y: q.y, a: Math.atan2(q.y - f.y, q.x - f.x) / D, d: POWER.frost.d, k: 1, push: 0, stun: 0, guard: 0, through: true }); if (q.out) continue; q.numb = q.iced = POWER.frost.time; q.calm = POWER.frost.time + BREAK.after; q.dash = 0; q.vx *= 0.15; q.vy *= 0.15; q.aim = null; this.ev.push({ e: 'numb', id: q.id }) }
  }
  private over(f: Fighter) {
    const k = f.pw; f.pw = 0; f.pcd = POWER.rest
    // comes down beside whatever stands there, never inside it
    if (k === 2 && !this.land.free(f.x, f.y, RULES.body)) { const L = this.land, x = f.x, y = f.y; find: for (let r = 20; r < 500; r += 20) for (let i = 0; i < 20; i++) { const p = { x: x + Math.cos(i * 0.314) * r, y: y + Math.sin(i * 0.314) * r }; if (L.free(p.x, p.y, RULES.body + 2)) { f.x = p.x; f.y = p.y; break find } } }
    if (k === 3) { const ok = this.fit(f, f.tx, f.ty) ? { x: f.tx, y: f.ty } : this.across(f); if (ok) { const x = r1(f.x), y = r1(f.y); f.x = ok.x; f.y = ok.y; f.vx = f.vy = f.dash = 0; f.guard = Math.max(f.guard, 0.6); f.face = wrap(Math.atan2(HUB.y - f.y, HUB.x - f.x) / D); this.ev.push({ e: 'warp', id: f.id, x: ok.x, y: ok.y, fx: x, fy: y }) } }
    this.ev.push({ e: 'powend', id: f.id, k })
  }
  /** Room to stand and to walk away from, firm ground, nobody within arm's reach. */
  private fit(f: Fighter, x: number, y: number) { const L = this.land, z = L.zone(x, y)?.k; if (z === 'ice' || z === 'chute' || z === 'spin' || !L.free(x, y, 72) || !L.reached(x, y)) return false; let ways = 0; for (let i = 0; i < 8; i++) if (L.free(x + Math.cos(i * 0.785) * 130, y + Math.sin(i * 0.785) * 130, 40)) ways++; return ways >= 4 && this.f.every(q => q === f || q.out || Math.hypot(q.x - x, q.y - y) > 260) }
  /** The place across the map from here, or the safe one nearest to it. */
  private across(f: Fighter): At | null { const X = HUB.x * 2 - f.x, Y = HUB.y * 2 - f.y, L = this.land; for (let r = 0; r < 900; r += 60) for (let i = 0, n = Math.max(1, Math.round(r / 24)); i < n; i++) { const a = (i / n) * 6.283 + 0.4, x = Math.round(Math.max(L.x0 + 90, Math.min(L.x1 - 90, X + Math.cos(a) * r))), y = Math.round(Math.max(L.y0 + 90, Math.min(L.y1 - 90, Y + Math.sin(a) * r))); if (Math.hypot(x - f.x, y - f.y) > 420 && this.fit(f, x, y)) return { x, y } } return null }
  private splat(b: Ball): WarEvent { return { e: 'splat', x: r1(b.x), y: r1(b.y), ice: b.k === 1, ...(b.k > 1 ? { k: b.k } : {}) } }

  /** One step of one flying or crawling thing; false when it is over. */
  private fly(b: Ball, dt: number, up: Fighter[]): boolean {
    const L = this.land
    if (b.k === 5) return this.crawl(b, dt)
    if (b.k === 11) return this.roll(b, dt, up)
    if (b.k === 10) { b.left -= dt; if (b.left > 0) { const u = L.under(b.x, b.y); b.x += u.fx * dt; b.y += u.fy * dt; return true } this.boom(b); return false }
    if (b.k === 7 || b.k === 9) { b.x += b.vx * Math.min(dt, b.left); b.y += b.vy * Math.min(dt, b.left); b.left -= dt; if (b.left > 0) return true; if (b.k === 7) { this.boom(b); return false } b.k = 10; b.vx = b.vy = 0; b.left = b.all = ALARM.wait; L.settle(b, 24); this.ev.push({ e: 'land', x: r1(b.x), y: r1(b.y), k: 10 }); return true }
    // small steps so a fast ball never jumps through anyone
    const n = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 18)), size = [RULES.ball, RULES.ball, 9, 22, RULES.ball, 0, 13, 0, 24][b.k]
    for (let i = 0; i < n; i++) {
      b.x += (b.vx * dt) / n; b.y += (b.vy * dt) / n
      const hit = up.find(f => !f.out && this.foe(b.by, f) && Math.hypot(f.x - b.x, f.y - b.y) < RULES.body + size)
      if (hit) { if (this.shaded(hit, b.x, b.y)) { if (b.k === 3) this.boom(b); else this.ev.push({ e: 'block', id: hit.id, x: r1(b.x), y: r1(b.y), k: b.k }); return false } if (b.k === 3 || b.k === 4) this.boom(b, hit); else this.hurt(hit, b); return false }
      // a pupil of the second round goes home at the first snowball
      const ball = this.balls.find(o => o.k === 11 && o.left > 0 && o.by !== b.by && Math.hypot(o.x - b.x, o.y - b.y) < ROLL.r + size); if (ball) { ball.left = -1; this.ev.push(this.splat(b)); return false }
      if (L.blocks(b.x, b.y, size * 0.4)) { b.x -= (b.vx * dt) / n; b.y -= (b.vy * dt) / n; if (b.k === 4) return this.land_(b); if (b.k === 3) this.boom(b); else this.ev.push(this.splat(b)); return false }
    }
    b.left -= dt; if (b.left > 0) return true
    if (b.k === 4) return this.land_(b); if (b.k === 3) this.boom(b); else this.ev.push(this.splat(b)); return false
  }
  /** Is the umbrella between him and whatever comes from there? */
  private shaded(f: Fighter, x: number, y: number) { return f.shade > 0 && apart(Math.atan2(y - f.y, x - f.x) / D, f.face) < SHADE.half }
  /** One shot of whatever he holds. */
  private fire(f: Fighter, a: number) {
    const R = RULES, k: Arm = f.hand || !f.am ? 0 : f.arm, w = ARM[k], ice = !k && f.ice > 0, L = this.land; f.aim = null; f.face = a; f.hold = Math.max(0.3, w.cd + 0.1); f.cd = w.cd; if (f.pw === 1) f.peek = POWER.peek
    if (ice) f.ice--; if (k && --f.am <= 0) { f.arm = 0; f.am = 0 }
    if (k === 10) { f.boost = SHARBAT.time; f.wet = 0; f.calm = Math.max(f.calm, SHARBAT.time); this.ev.push({ e: 'drink', id: f.id }); return }
    if (k === 11) { f.shade = SHADE.show; return }
    if (k === 5) a += (this.rnd() - 0.5) * 2 * TEARS.fan
    const cx = Math.cos(a * D), sy = Math.sin(a * D)
    if (k === 4) {
      f.spray = FLAME.show
      for (const q of this.foes(f)) { if (q.pw === 2) continue; const dx = q.x - f.x, dy = q.y - f.y, d = Math.hypot(dx, dy); if (d > w.reach + R.body * 0.6) continue; const off = apart(Math.atan2(dy, dx) / D, a); if (off > FLAME.half + Math.atan2(R.body * 0.7, d) / D || !L.clear(f, q, 6) || this.shaded(q, f.x, f.y)) continue; q.wet = 0; this.knock(q, { by: f.id, x: q.x - cx * R.body, y: q.y - sy * R.body, a, d: w.d, k: FIRE, push: 34, stun: 0, guard: 0, through: true }) }
      return
    }
    if (w.lob) {
      // comes down where he asked, over walls and all, and never on top of a roof where nobody could see it
      const far = Math.min(w.reach, Math.max(w.min!, f.far || w.reach * 0.7)), to = { x: f.x + cx * far, y: f.y + sy * far }; L.settle(to, 26); const kind = (k === 6 ? 7 : 9) as Shot
      this.ev.push({ e: 'throw', by: f.id, ice: false, k: kind }); this.balls.push({ id: this.n++, by: f.id, x: f.x, y: f.y, vx: (to.x - f.x) / w.lob, vy: (to.y - f.y) / w.lob, left: w.lob, all: w.lob, k: kind }); return
    }
    const v = ice ? R.iceV : w.v, out = R.body + (k > 1 ? 30 : 6), kind = ([ice ? 1 : 0, 2, 3, 4, 0, 6, 7, 8, 9, 11] as Shot[])[k], b: Ball = { id: this.n++, by: f.id, x: f.x + cx * out, y: f.y + sy * out, vx: cx * v, vy: sy * v, left: k === 9 ? ROLL.life : w.reach / v, all: 0, k: kind }
    this.ev.push({ e: 'throw', by: f.id, ice, ...(kind > 1 ? { k: kind } : {}) }); if (k > 1 && k !== 5 && !f.dash) { const q = k === 2 ? 260 : 120; f.vx -= cx * q; f.vy -= sy * q }
    // a long barrel cannot reach through a wall he is standing against
    if (k > 1 && L.blocks(b.x, b.y, 8)) { b.x = f.x; b.y = f.y } if (k === 9) { b.got = []; b.turns = ROLL.bounces; L.settle(b, ROLL.r) }
    this.balls.push(b)
  }
  /** Down in the snow, up on hands and knees. Stays with the match a few seconds more. */
  private land_(b: Ball) { b.k = 5; b.left = BABY.life; const v = Math.hypot(b.vx, b.vy) || 1; b.vx *= BABY.v / v; b.vy *= BABY.v / v; this.land.settle(b, BABY.r); this.ev.push({ e: 'land', x: r1(b.x), y: r1(b.y) }); return true }
  /** A baby goes to whoever is nearest, though never to the one who sent it, and hugs with a bang. */
  private crawl(b: Ball, dt: number) {
    const L = this.land; let best: Fighter | null = null, near = BABY.sense; for (const f of this.standing()) { if (!this.foe(b.by, f) || f.pw === 1 || f.pw === 2) continue; const d = Math.hypot(f.x - b.x, f.y - b.y); if (d < RULES.body + BABY.r + 6) { this.boom(b, f); return false } if (d < near) { near = d; best = f } }
    if (best) {
      // looks a little ahead and goes round whatever stands there, keeping to the side it chose
      let a = Math.atan2(best.y - b.y, best.x - b.x); const s = b.side ?? 1, look = Math.min(70, near); for (const o of [0, 0.6 * s, -0.6 * s, 1.15 * s, -1.15 * s, 1.75 * s, -1.75 * s]) if (L.free(b.x + Math.cos(a + o) * look, b.y + Math.sin(a + o) * look, BABY.r * 0.8)) { if (o) b.side = Math.sign(o); a += o; break }
      const k = 1 - Math.exp(-dt * 7); b.vx += (Math.cos(a) * BABY.v - b.vx) * k; b.vy += (Math.sin(a) * BABY.v - b.vy) * k
    }
    b.x += b.vx * dt; b.y += b.vy * dt; L.settle(b, BABY.r); b.left -= dt; if (b.left > 0) return true
    this.boom(b); return false
  }
  /** A pupil sent back for the second round: rolls, bounces off whatever stands, and bowls people over once each. */
  private roll(b: Ball, dt: number, up: Fighter[]) {
    if (b.left <= 0) { this.ev.push({ e: 'boom', x: r1(b.x), y: r1(b.y), k: 11 }); return false }
    const L = this.land, n = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 18))
    for (let i = 0; i < n; i++) {
      b.x += (b.vx * dt) / n; b.y += (b.vy * dt) / n; const x = b.x, y = b.y; L.settle(b, ROLL.r); const nx = b.x - x, ny = b.y - y, l = Math.hypot(nx, ny)
      if (l > 0.05) { const d = (b.vx * nx + b.vy * ny) / l; if (d < 0) { b.vx -= (2 * d * nx) / l; b.vy -= (2 * d * ny) / l; this.ev.push({ e: 'bump', x: r1(b.x), y: r1(b.y) }); if ((b.turns = (b.turns ?? 1) - 1) < 0) { b.left = 0; break } } }
      const hit = up.find(f => !f.out && f.pw !== 2 && this.foe(b.by, f) && !b.got!.includes(f.id) && Math.hypot(f.x - b.x, f.y - b.y) < RULES.body + ROLL.r); if (!hit) continue
      // an umbrella sends him back, now on the side of whoever held it
      if (this.shaded(hit, b.x, b.y)) { this.ev.push({ e: 'block', id: hit.id, x: r1(b.x), y: r1(b.y), k: 11 }); const v = Math.hypot(b.vx, b.vy), a = hit.face * D; b.by = hit.id; b.got = [hit.id]; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.left = Math.max(b.left, 1.4); continue }
      b.got!.push(hit.id); this.knock(hit, { by: b.by, x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx) / D, d: ARM[9].d, k: 11, push: ROLL.push, stun: 0.3, guard: 0.35, through: true })
    }
    b.left -= dt; return true
  }
  private boom(b: Ball, on?: Fighter) {
    const [B, top, push, stun] = b.k === 3 ? [BOOM.rocket, ARM[2].d, 460, 0.22] : b.k === 7 ? [BOOM.papers, ARM[6].d, 300, 0.12] : b.k === 10 ? [BOOM.alarm, ARM[8].d, 420, ALARM.stun] : [BOOM.baby, ARM[3].d, 460, 0.22], k: Shot = b.k === 4 ? 5 : b.k; this.ev.push({ e: 'boom', x: r1(b.x), y: r1(b.y), k })
    for (const f of this.standing()) {
      if (!this.foe(b.by, f) || (f.pw === 2 && b.k !== 3 && b.k !== 7)) continue; const dx = f.x - b.x, dy = f.y - b.y, d = Math.max(0, Math.hypot(dx, dy) - RULES.body); if (f !== on && (d > B.r || !this.land.clear(b, f, 4))) continue; const near = f === on ? 1 : 1 - d / B.r
      // notes come from above and a rocket from the front: the umbrella takes the worst of both
      const shade = b.k === 7 ? f.shade > 0 : b.k === 3 && this.shaded(f, b.x, b.y); if (shade) this.ev.push({ e: 'block', id: f.id, x: r1(f.x), y: r1(f.y), k })
      if (b.k === 10 && !f.boost && f.pw !== 5 && f.arm && f.am > 0) { const a = this.rnd() * 6.28, p = { x: f.x + Math.cos(a) * 150, y: f.y + Math.sin(a) * 150 }; this.land.settle(p, 60); this.put(Math.round(p.x), Math.round(p.y), f.arm, f.am); f.arm = 0; f.am = 0 }
      this.knock(f, { by: b.by, x: f.x - (dx || 1) * 0.3, y: f.y - dy * 0.3, a: Math.atan2(dy, dx) / D, d: Math.round((B.edge + (top - B.edge) * near) * (shade ? 0.3 : 1)), k, push: push * (0.4 + 0.6 * near) * (shade ? 0.4 : 1), stun: shade ? 0 : stun, guard: 0.35, through: true })
    }
  }
  // ---------- what lies in the snow ----------
  private put(x: number, y: number, k: Loot, am?: number) { const o: Pick = { id: this.n++, x, y, k, ...(am !== undefined ? { am } : {}) }; this.picks.push(o); this.ev.push({ e: 'drop', pick: o.id }) }
  /** A place where feet can reach, away from people and from the others, and as near to one player as to the next. */
  private place(k: Loot): At | null {
    const L = this.land, up = this.standing(); let best: At | null = null, score = Infinity, found = 0
    for (let i = 0; i < 120 && found < 9; i++) {
      const p = { x: Math.round(L.x0 + 80 + this.rnd() * (L.x1 - L.x0 - 160)), y: Math.round(L.y0 + 80 + this.rnd() * (L.y1 - L.y0 - 160)) }; if (!L.free(p.x, p.y, 78) || !L.reached(p.x, p.y)) continue; const z = L.zone(p.x, p.y)?.k; if (z === 'ice' || z === 'chute' || z === 'spin') continue
      const d = up.map(f => Math.hypot(f.x - p.x, f.y - p.y)).sort((a, b) => a - b); if ((d[0] ?? 999) <= 330 || !this.picks.every(o => Math.hypot(o.x - p.x, o.y - p.y) > (o.k === k ? 700 : 380) - i * 3)) continue
      found++; const q = d.length > 1 ? d[1] - d[0] : 0; if (q < score) { score = q; best = p }
    }
    return best
  }
  private drop(k: Loot) { const p = this.place(k); if (p) this.put(p.x, p.y, k) }
  /** The first toy: the same one for everybody, the same few steps from each doorstep. Two more and a heart further off. */
  private gear() {
    const k = this.next(), L = this.land
    if (!this.endless) for (const f of this.standing()) { const s = f.x < HUB.x ? 1 : -1, a = Math.atan2(HUB.y - f.y, HUB.x - f.x); find: for (const d of [320, 270, 370, 220]) for (const o of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6]) { const x = Math.round(f.x + Math.cos(a + o * s) * d), y = Math.round(f.y + Math.sin(a + o * s) * d); if (L.free(x, y, 60) && !L.icy(x, y) && this.picks.every(p => Math.hypot(p.x - x, p.y - y) > 120)) { this.put(x, y, k); break find } } }
    this.drop(this.next()); this.drop(this.next()); this.drop(HEART); this.drop(BOX); this.drop(BOX); if (this.endless) { this.drop(this.next()); this.drop(this.next()) }
  }
  /** Training: one of everything in an arc round the player, each back again a moment after it is taken. */
  private lay() { const f = this.f[0], L = this.land, l = [...Array.from({ length: TOYS }, (_, i) => TOYS - i), 0, HEART, BOX], used: At[] = []; for (const k of l) { find: for (let d = 230; d < 700; d += 60) for (let i = 0; i < 24; i++) { const a = Math.PI / 2 + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 12, x = Math.round(f.x + Math.cos(a) * d), y = Math.round(f.y + Math.sin(a) * d); if (L.free(x, y, 60) && !L.icy(x, y) && used.every(p => Math.hypot(p.x - x, p.y - y) > 150)) { used.push({ x, y }); this.rack.push({ x, y, k, at: 0 }); this.put(x, y, k); break find } } } }
  private rise(f: Fighter) { const i = this.f.indexOf(f); Object.assign(f, still(), this.home[i], { out: '', hp: RULES.energy, numb: 0, wet: 0, stun: 0, boost: 0, arm: 0, am: 0, rest: 0, has: 0, pw: 0, pl: 0, pcd: 0, iced: 0 }); this.ev.push({ e: 'back', id: f.id }) }

  private hurt(f: Fighter, b: Ball) {
    if (f.pw === 5) { this.ev.push({ e: 'block', id: f.id, x: r1(b.x), y: r1(b.y), k: b.k }); return }
    const R = RULES, a = Math.atan2(b.vy, b.vx) / D, at = { by: b.by, x: b.x, y: b.y, a, k: b.k }
    if (b.k === 6) { f.wet = Math.min(1, f.wet + TEARS.add); this.knock(f, { ...at, d: ARM[5].d, push: 26, stun: 0, guard: 0, through: true }); return }
    if (b.k === 8) { const free = f.calm <= 0 && f.boost <= 0; this.knock(f, { ...at, d: ARM[7].d, push: 60, stun: 0, guard: 0, through: true }); if (free && !f.out) { f.numb = BREAK.time; f.calm = BREAK.time + BREAK.after; f.dash = 0; f.vx *= 0.2; f.vy *= 0.2; f.aim = null; this.ev.push({ e: 'numb', id: f.id }) } return }
    const ice = b.k === 1, small = b.k === 2; this.knock(f, { ...at, d: ice ? R.ice : small ? ARM[1].d : R.snow, push: small ? 60 : R.push * (ice ? 2.2 : 1.4), stun: small ? 0.05 : R.stun, guard: small ? 0.1 : R.guard })
  }
  /** Everything that hurts goes through here, so energy, points and the end of a snowman are counted in one place. */
  private knock(f: Fighter, h: { by: string; x: number; y: number; a: number; d: number; k: number; push: number; stun: number; guard: number; /** bursts and fire reach him even in the short breath after a hit */ through?: boolean }) {
    if (f.pw === 5) { if (h.k !== FIRE || this.rnd() < 0.2) this.ev.push({ e: 'block', id: f.id, x: r1(h.x), y: r1(h.y), k: h.k }); return }
    // a short breath after each hit, so nobody is melted by a crowd in one second
    const by = this.get(h.by), soft = (f.numb > 0 ? BREAK.soft : 1) * (f.boost > 0 ? SHARBAT.soft : 1), d = f.guard > 0 && !h.through ? 0 : Math.min(Math.ceil(f.hp), Math.max(1, Math.round(h.d * soft)))
    this.ev.push({ e: 'hit', by: h.by, to: f.id, x: r1(h.x), y: r1(h.y), d, ice: h.k === 1, a: r1(h.a), ...(h.k > 1 ? { k: h.k } : {}) }); if (!d) return
    f.hp = Math.max(0, f.hp - d); f.rest = 0; f.guard = Math.max(f.guard, h.guard); f.stun = Math.max(f.stun, h.stun); if (h.push > 100) f.dash = 0; f.vx += Math.cos(h.a * D) * h.push; f.vy += Math.sin(h.a * D) * h.push
    if (by) { by.pts += d; by.hits++ }
    if (f.hp <= 0) { if (by) { by.pts += RULES.koPts; by.kos++ } this.out(f, 'ko', h.by) }
  }
  private out(f: Fighter, why: 'ko' | 'left', by: string | null) { f.out = why; f.outAt = this.t; f.move = { x: 0, y: 0 }; f.vx = f.vy = f.dash = f.numb = f.wet = f.boost = f.shade = f.pw = f.pl = f.has = f.iced = 0; this.outs++; if (why === 'ko') this.ev.push({ e: 'out', id: f.id, by }) }
  /** Ends the round once, with one result for everybody. */
  private judge() {
    if (this.phase === 'done' || this.endless) return
    const up = this.standing(), time = this.phase === 'play' && this.t >= RULES.countdown + RULES.round, sides = this.f.some(f => f.team >= 0), alive = sides ? new Set(up.map(f => f.team)).size : up.length
    if (alive > 1 && !time) return
    let win: Fighter[]; const sum: [number, number] = [0, 0]; if (sides) this.f.forEach(f => { sum[f.team as 0 | 1] += f.pts })
    if (sides) { const s = alive === 1 ? up[0].team : sum[0] === sum[1] ? -1 : sum[0] > sum[1] ? 0 : 1; win = s < 0 ? [] : this.f.filter(f => f.team === s && f.out !== 'left') }
    else if (time) { const top = Math.max(...up.map(f => f.pts)); win = up.filter(f => f.pts === top) } else win = up
    // both fell in the very same moment
    if (!win.length && !sides) { const last = Math.max(...this.f.map(f => f.outAt)); win = this.f.filter(f => f.outAt === last) }
    const draw = sides ? !win.length : win.length !== 1, rank = [...this.f].sort((a, b) => Number(win.includes(b)) - Number(win.includes(a)) || Number(a.out === 'left') - Number(b.out === 'left') || (sides ? b.pts - a.pts : 0) || Number(!!a.out) - Number(!!b.out) || (a.out && b.out ? b.outAt - a.outAt : 0) || b.pts - a.pts)
    rank.forEach((f, i) => { f.place = win.includes(f) ? 1 : i + 1 })
    this.phase = 'done'; this.balls = []
    this.result = { winner: draw ? null : rank[0].id, draw, why: time ? 'time' : this.f.filter(f => f.out === 'ko').length ? 'last' : 'left', ...(sides ? { sum, ...(draw ? {} : { side: rank[0].team as 0 | 1 }) } : {}), rows: rank.map(f => ({ id: f.id, name: this.looks.find(l => l.id === f.id)!.name, pts: f.pts, hits: f.hits, kos: f.kos, hp: Math.ceil(f.hp), place: f.place, out: f.out, ...(f.team >= 0 ? { team: f.team as 0 | 1 } : {}) })) }
  }
  info(): WarInfo { return { id: this.id, phase: this.phase, looks: this.looks, result: this.result, map: this.map } }
  /** Events are handed over exactly once. */
  snap(): Snap {
    const e = this.ev; this.ev = []; const mending = (f: Fighter) => !f.out && f.hp < RULES.energy && f.rest > (this.land.warm(f.x, f.y) ? RULES.warmRest : RULES.rest)
    return { t: Math.round(this.t * 1000), p: this.phase, left: r1(this.phase === 'count' ? Math.max(0, RULES.countdown - this.t) : this.left), e, k: this.picks.map(p => [p.id, p.x, p.y, p.k]), b: this.balls.map(b => [b.id, r1(b.x), r1(b.y), Math.round(b.vx), Math.round(b.vy), b.k, b.by, ...(b.all ? [Math.round(b.left * 1000), Math.round(b.all * 1000)] : [])] as Snap['b'][0]),
      f: this.f.map(f => [f.id, r1(f.x), r1(f.y), Math.round(f.face), Math.ceil(f.hp), f.ice, f.pts, (f.out ? F.out : 0) | (f.stun > 0 ? F.stun : 0) | (f.online ? 0 : F.away) | (f.spray > 0 ? F.fire : 0) | (mending(f) ? F.mend : 0) | (f.dash > 0 ? F.dash : 0) | (f.numb > 0 ? F.numb : 0) | (f.wet > 0.12 ? F.wet : 0) | (f.boost > 0 ? F.boost : 0) | (f.shade > 0 ? F.shade : 0) | (f.iced > 0 ? F.iced : 0), f.seq, r1(f.cd * 10) / 10, Math.round(f.vx), Math.round(f.vy), f.arm, f.am, Math.round(f.dash * 1000), Math.round(Math.atan2(f.dy, f.dx) / D), Math.round(f.dcd * 100), Math.round((this.t - f.heard) * 1000), Math.round(this.pace(f) * 100), f.has, f.pw, Math.round(f.pl * 1000), Math.round(f.pcd * 100)]) }
  }
  /** Somebody is hidden: then each player gets his own picture. */
  get veiled() { return this.f.some(f => f.pw === 1 && !f.out) }
  /** The picture as one player may see it. The true place of a hidden snowman never reaches his opponents' phones, so nobody can cheat it out of them. */
  view(q: Snap, to: string): Snap { const me = this.get(to); return { ...q, f: q.f.map(v => { const f = this.get(v[0])!; if (f.pw !== 1 || f.out || f.peek > 0 || f.id === to || (me && me.team >= 0 && me.team === f.team)) return v; const o = [...v] as typeof v; o[1] = r1(f.gx); o[2] = r1(f.gy); o[3] = 0; o[7] |= F.hid; o[10] = o[11] = 0; o[14] = o[15] = 0; return o }) } }
}
