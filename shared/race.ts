import type { Look } from './war'
import { GRIP, trackOf, type Track, type TrackId } from './track'
/** The race itself: one kart model and one referee, the same code on the server, in the browser (which runs ahead of the line with it) and in the tests. It always moves in steps of 1/60 s, whatever the screen does. */
export const TICK = 1 / 60
export const KART = {
  top: 1500, acc: 1.25, brake: 2300, back: 520, coast: 0.45, r: 62, /** gravity on slopes and in the air */ g: 2300, hill: 900,
  yaw: 2.35, fast: 0.84, /** turning on the spot, with a pedal down: enough to get the nose off a wall */ spot: 0.34, /** a hard turn costs this much of the top speed, so that a bend can be taken without the brake */ scrub: 0.05, /** the brake helps him round */ trail: 0.16, grip: 10, slip: 3.1, /** a drift needs this much speed */ slideFrom: 620, driftYaw: 1.55, driftSteer: 1.12, /** seconds of a real slide for each colour */ charge: [0.75, 1.6, 2.6] as const, push: [0.55, 1.0, 1.55] as const, boost: 1.27, kick: 5.5,
  /** leaning on a wall slows by this much a second; running into one costs this much at the most, but never all of it */ rub: 0.55, wall: 0.42, keep: 0.34, spin: 0.95, guard: 1.7, count: 4.4, patience: 9, away: 20, /** after the first one is home the others have this long */ tail: 30, limit: 330, draft: 0.05
}
/** What a box can hold: a push, a shell, a big snowball, a way of not being seen. */
export const ITEMS = ['', 'rush', 'shell', 'ball', 'hide'] as const
export type Item = 0 | 1 | 2 | 3 | 4
export const LAST = { rush: 1.7, shell: 5, hide: 5, roll: 0.8, box: 2.4, lump: 14 }
export const BALL = { v: 2250, r: 54, life: 2.3, sense: 1000 }
/** Buttons in one number. */
export const B = { gas: 1, brake: 2, drift: 4 }
export type Input = { s: number; b: number; /** how many times something was used so far */ u: number; /** and asked to be put back on the road */ h: number }
export const IDLE: Input = { s: 0, b: 0, u: 0, h: 0 }
export type Kart = {
  id: string; x: number; y: number; z: number; vx: number; vy: number; vz: number; a: number; /** ribbon, sample, along, aside */ k: number; i: number; s: number; l: number
  air: number; dir: -1 | 0 | 1; charge: number; boost: number; spin: number; guard: number; draft: number; item: Item; roll: number; act: Item; left: number; back: number
  lap: number; gate: number; /** how far he has come, in units */ way: number; best: number; lapAt: number; times: number[]; done: number; out: boolean; place: number
  inp: Input; used: number; helped: number; ack: number; online: boolean; /** where he last had snow under him */ stand?: number; /** just (back) on the line: his counters start from what he says first */ fresh?: boolean; awayFor: number; stuck: number; soft: number
}
export type Roller = { id: number; by: string; k: number; i: number; s: number; l: number; x: number; y: number; z: number; left: number; /** lies still and waits */ lump: boolean }
export type RaceEvent =
  | { e: 'go' } | { e: 'box'; id: string; n: number } | { e: 'got'; id: string; k: Item } | { e: 'use'; id: string; k: Item } | { e: 'spin'; id: string; by: string; x: number; y: number } | { e: 'block'; id: string } | { e: 'burst'; x: number; y: number; z: number }
  | { e: 'lap'; id: string; n: number; t: number } | { e: 'done'; id: string; t: number; place: number } | { e: 'soft'; n: number; id: string } | { e: 'back'; id: string } | { e: 'left'; id: string }
  | { e: 'bump'; id: string; v: number } | { e: 'land'; id: string; v: number } | { e: 'turbo'; id: string; n: number } | { e: 'fall'; id: string }
export type Rank = { id: string; name: string; place: number; /** seconds, 0 for whoever did not get home */ time: number; best: number; lap: number; bot?: boolean; out?: boolean }
export type RacePhase = 'count' | 'run' | 'done'
export type RaceInfo = { id: string; phase: RacePhase; looks: (Look & { ride: number })[]; track: TrackId; laps: number; result: Rank[] | null }
export const RIDES = 4
const PI = Math.PI, wrap = (a: number) => { let q = a % (2 * PI); if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; return q }, clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v), less = (v: number, d: number) => (v > d ? v - d : 0), r1 = (v: number) => Math.round(v * 10) / 10, r3 = (v: number) => Math.round(v * 1000) / 1000
const cos2 = (a: number, tx: number, ty: number) => Math.cos(a) * tx + Math.sin(a) * ty
export const cleanInput = (s: unknown, b: unknown, u: unknown, h: unknown): Input | null => (typeof s === 'number' && Number.isFinite(s) && Number.isInteger(b) && Number.isInteger(u) && Number.isInteger(h) ? { s: clamp(Math.round(s * 100) / 100, -1, 1), b: (b as number) & 7, u: u as number, h: h as number } : null)

/** Moves one kart one step. Everything a player feels is in here; it knows nothing about laps, prizes or other people. */
export const drive = (T: Track, k: Kart, inp: Input, t: number, ev?: (e: RaceEvent) => void) => {
  const dt = TICK, K = KART, r = T.ribs[k.k], i = k.i, g = GRIP[r.ground[i]], ground = k.air <= 0, cx = Math.cos(k.a), cy = Math.sin(k.a)
  k.boost = less(k.boost, dt); k.guard = less(k.guard, dt); k.back = less(k.back, dt); if (k.act) { k.left = less(k.left, dt); if (!k.left) k.act = 0 }
  if (k.back > 0) { k.vx = k.vy = k.vz = 0; return }
  let fwd = k.vx * cx + k.vy * cy, side = -k.vx * cy + k.vy * cx; const gas = (inp.b & B.gas) > 0, brake = (inp.b & B.brake) > 0, s = k.spin > 0 ? 0 : inp.s, deepK = Math.abs(k.l) > r.w[i] ? GRIP.deep : g, rush = k.act === 1 || k.boost > 0, top = K.top * (rush ? Math.max(deepK.top, 0.96) : deepK.top) * (rush ? K.boost : 1) * (1 + K.draft * k.draft) * (k.dir ? 1 : 1 - K.scrub * s ** 4 * Math.min(1, Math.hypot(k.vx, k.vy) / K.top))
  if (k.spin > 0) { k.spin = less(k.spin, dt); const q = Math.exp(-dt * 2.2); fwd *= q; side *= q; k.dir = 0; k.charge = 0 }
  else if (ground) {
    // the brake comes first, also in the middle of a push: he slows exactly as without one. The push's time runs on meanwhile, and what is left of it works again once he lets go
    if (rush && !brake) fwd += (top - fwd) * Math.min(1, K.kick * dt)
    // held on through the stop he backs up. A creep of less than 20 (a gentle slope, or the last digit of a sum) is standing: taken for driving, it kept him where he was for good
    else if (brake) fwd = fwd > 20 ? Math.max(0, fwd - K.brake * dt) : Math.max(-K.back, fwd - 1000 * dt)
    else if (gas) fwd += fwd < top ? K.acc * (top * 1.04 - fwd) * dt + 140 * dt * (fwd < 500 ? 1.8 : 1) : (top - fwd) * 1.8 * dt
    else fwd -= fwd * K.coast * dt
    fwd -= r.slope[i] * (cx * r.tx[i] + cy * r.ty[i]) * K.hill * dt
  }
  // steering: tight when slow, calm when fast, and none at all on the spot
  const sp = Math.abs(fwd), f = sp / K.top
  if (ground && k.spin <= 0) {
    const on = (inp.b & B.drift) > 0
    if (!k.dir) { if (on && Math.abs(s) > 0.25 && fwd > K.slideFrom && deepK !== GRIP.deep) { k.dir = s > 0 ? 1 : -1; k.charge = 0 } }
    else if (!on || fwd < K.slideFrom * 0.7) { const n = k.charge >= K.charge[2] ? 3 : k.charge >= K.charge[1] ? 2 : k.charge >= K.charge[0] ? 1 : 0; if (n && !on) { k.boost = Math.max(k.boost, K.push[n - 1]); ev?.({ e: 'turbo', id: k.id, n }) } k.dir = 0; k.charge = 0 }
    if (k.dir) { k.a += k.dir * (K.driftYaw + K.driftSteer * s * k.dir) * g.yaw * Math.min(1, sp / 900) * dt; if (Math.abs(side) > 110) k.charge = Math.min(3.2, k.charge + dt * (0.8 + 0.45 * s * k.dir)) }
    else k.a += s * (K.yaw - K.fast * Math.min(1.27, f)) * g.yaw * Math.max(gas || brake ? K.spot : 0, Math.min(1, sp / 330)) * (fwd < -40 ? -1 : 1) * dt * (rush ? 1.1 : 1) * (brake && fwd > 300 ? 1 + K.trail : 1)
  } else if (!ground) k.a += s * 0.9 * dt
  k.a = wrap(k.a)
  if (ground) side *= Math.exp(-dt * (k.dir ? K.slip : K.grip) * (k.dir ? 0.5 + 0.5 * g.grip : g.grip))
  const nx = Math.cos(k.a), ny = Math.sin(k.a); if (ground && k.spin <= 0) { /* the push goes where he points now, the old speed keeps its way */ const vx = cx * fwd - cy * side, vy = cy * fwd + cx * side, hold = k.dir ? 1 - Math.exp(-dt * K.slip * (0.5 + 0.5 * g.grip)) : 1 - Math.exp(-dt * K.grip * g.grip), v = Math.hypot(vx, vy) * (fwd < 0 ? -1 : 1); k.vx = vx + (nx * v - vx) * hold; k.vy = vy + (ny * v - vy) * hold } else { k.vx = cx * fwd - cy * side; k.vy = cy * fwd + cx * side }
  k.x += k.vx * dt; k.y += k.vy * dt
  // which ribbon is under him
  let q = T.follow(k.k, i, k.x, k.y), R = T.ribs[k.k]; const over = (n: number, l: number, j: number) => Math.abs(l) / T.ribs[n].w[j]
  if (k.k === 0) { for (let n = 1; n < T.ribs.length; n++) { const w = T.ribs[n], J = T.join[n], at = R.s[q.i], u = at < J.from - 400 ? at + T.len : at; if (u < J.from - 300 || u > J.to + 300) continue; const near = u < J.from + 900 ? 0 : u > J.to - 900 ? w.n - 1 : -1; if (near < 0) continue; const p = T.follow(n, near, k.x, k.y); if (!p.out && Math.abs(w.h[p.i] - R.h[q.i]) < 130 && over(0, q.l, q.i) > 0.8 && Math.abs(p.l) < w.w[p.i] + w.edge * 0.5 && over(n, p.l, p.i) < over(0, q.l, q.i)) { k.k = n; q = p; R = w; break } } }
  else { const J = T.join[k.k], near = q.s < R.len / 2 ? J.from : J.to, p = T.follow(0, Math.round(near / T.ribs[0].step) % T.ribs[0].n, k.x, k.y), M = T.ribs[0]; if (q.out || (Math.abs(M.h[p.i] - R.h[q.i]) < 130 && over(0, p.l, p.i) < 0.8 && (over(0, p.l, p.i) < over(k.k, q.l, q.i) || q.s > R.len - 200 || q.s < 160))) { k.k = 0; q = p; R = M } }
  k.i = q.i; k.s = q.s; k.l = q.l
  // the wall, or nothing at all
  const lim = R.w[q.i] + R.edge - K.r * 0.55, o = R.open[q.i], free = o && (o === 2 || (o === 1 ? q.l > 0 : q.l < 0))
  /* off an open edge and past its end: that is a fall, not a wall */ const off = !ground && Math.abs(q.l) > lim + 150
  if (Math.abs(q.l) > lim && !off && !(free && k.z > T.high(k.k, q.s, 0) - 1e5)) {
    const sg = q.l > 0 ? 1 : -1, ex = -R.ty[q.i] * sg, ey = R.tx[q.i] * sg, d = Math.abs(q.l) - lim; k.x -= ex * d; k.y -= ey * d; k.l = sg * lim; const n = k.vx * ex + k.vy * ey
    if (n > 0) {
      const sp0 = Math.hypot(k.vx, k.vy) || 1, hit = n / sp0, tx = R.tx[q.i], ty = R.ty[q.i], along = k.vx * tx + k.vy * ty, nose = cos2(k.a, tx, ty)
      /* which way he slides on: the way he was going; straight into it, the way his nose leans; and if it leans nowhere, onwards */ const way = Math.abs(along) > 0.3 * sp0 ? Math.sign(along) : nose < -0.2 ? -1 : 1
      const v = Math.max(Math.abs(along) * (1 - K.wall * hit * hit), n > 200 ? sp0 * K.keep : 0) * (1 - K.rub * dt * (0.4 + hit)); k.vx = tx * v * way - ex * n * 0.14; k.vy = ty * v * way - ey * n * 0.14
      /* and the nose comes round with him */ const want = Math.atan2(ty * way, tx * way), d2 = wrap(want - k.a); if (fwd > -40) k.a = wrap(k.a + d2 * Math.min(1, dt * (Math.abs(d2) > 0.6 ? 13 : 8)))
      if (n > 260) { ev?.({ e: 'bump', id: k.id, v: Math.round(n) }); if (hit > 0.3) { k.dir = 0; k.charge = 0 } }
    }
  }
  // posts stand, softer things give way (the referee says when), movers push
  for (const p of T.posts) if (p.rib === k.k) hold(k, p.x, p.y, p.r, 0.3, ev)
  for (const m of T.movers) { const p = T.mover(m, t); if (Math.abs(m.h - k.z) < 160) hold(k, p.x, p.y, m.r, 0.45, ev) }
  // height: on the snow, or above it
  const lost = off || (free && Math.abs(k.l) > R.w[q.i] + R.edge * 0.4) || R.hole[q.i] > 0, h0 = lost ? -1e6 : T.high(k.k, k.s, k.l), /* below the lip there is no way back up */ h = !ground && k.z < h0 - 70 ? -1e6 : h0
  if (ground) { const rise = (h - k.z) / dt, fall = k.z + k.vz * dt - 0.5 * K.g * dt * dt; if (fall > h + 3) { k.air = dt; k.z = fall; k.vz -= K.g * dt } else { k.vz = clamp(rise, -1500, 1150); k.z = h; if (rise > 1500) { /* the back of a ramp is a wall */ k.vx *= 0.9; k.vy *= 0.9 } } }
  else { k.air += dt; k.vz -= K.g * dt; k.z += k.vz * dt; if (k.z <= h) { const v = -k.vz; k.z = h; k.vz = 0; if (k.air > 0.22) ev?.({ e: 'land', id: k.id, v: Math.round(v) }); k.air = 0 } }
}
/** Something round in the way. It takes some speed, and it turns him past itself: nobody is left standing with his nose against it. */
const hold = (k: Kart, x: number, y: number, r: number, e: number, ev?: (e: RaceEvent) => void) => {
  const dx = k.x - x, dy = k.y - y, m = r + KART.r * 0.8, d = Math.hypot(dx, dy); if (d >= m || d === 0) return
  const nx = dx / d, ny = dy / d, n = k.vx * nx + k.vy * ny; k.x = x + nx * m; k.y = y + ny * m; if (n >= 0) return
  const sp = Math.hypot(k.vx, k.vy), t = -k.vx * ny + k.vy * nx, way = Math.abs(t) > 0.06 * sp ? Math.sign(t) : -Math.sin(k.a - Math.atan2(-ny, -nx)) <= 0 ? 1 : -1, hit = -n / (sp || 1), v = Math.max(Math.abs(t) * (1 - 0.18 * hit), -n > 200 ? sp * KART.keep : 0)
  k.vx = -ny * way * v + nx * -n * e * 0.5; k.vy = nx * way * v + ny * -n * e * 0.5; const want = Math.atan2(nx * way, -ny * way), q = wrap(want - k.a); if (Math.abs(q) < 1.9) k.a = wrap(k.a + q * Math.min(1, 0.12 + 0.3 * hit))
  if (n < -260) { ev?.({ e: 'bump', id: k.id, v: Math.round(-n) }); k.dir = 0; k.charge = 0 }
}

type KS = (number | string)[]
/** A picture of the race. Arrays keep it small; the order of a kart's numbers is in pack and unpack only. */
export type RaceSnap = { n: number; p: RacePhase; t: number; f: KS[]; r: (number | string)[][]; /** boxes and soft things that are gone just now: number, ticks until they are back */ g: number[]; e: RaceEvent[] }

export class Race {
  readonly T: Track; f: Kart[]; rollers: Roller[] = []; n = 0; t = 0; phase: RacePhase = 'count'; result: Rank[] | null = null; laps: number
  gone = new Map<number, number>(); private ev: RaceEvent[] = []; private shown = new Set<string>(); private held = 0; private uid = 1; private first = 0; private home = 0
  /** who is driven by a robot, and by which one */ mind: ((r: Race, k: Kart) => Input) | null = null
  constructor(readonly info: { id: string; looks: RaceInfo['looks']; track: TrackId; laps?: number }, private rnd: () => number = Math.random, /** the browser's copy: it runs ahead but decides nothing */ readonly copy = false) {
    this.T = trackOf(info.track); this.laps = info.laps ?? this.T.plan.laps; const lot = info.looks.map((_, i) => i); if (!copy) lot.sort(() => this.rnd() - 0.5)
    this.f = info.looks.map((l, j) => { const p = this.T.grid(lot[j]); return { id: l.id, x: p.x, y: p.y, z: p.h, vx: 0, vy: 0, vz: 0, a: Math.atan2(p.ty, p.tx), k: 0, i: p.i, s: p.s, l: p.l, air: 0, dir: 0, charge: 0, boost: 0, spin: 0, guard: 0, draft: 0, item: 0, roll: 0, act: 0, left: 0, back: 0, lap: 0, gate: 0, way: this.T.lap(0, p.s) - this.T.len, best: 0, lapAt: 0, times: [], done: 0, out: false, place: lot[j] + 1, inp: { ...IDLE }, used: 0, helped: 0, ack: 0, online: true, awayFor: 0, stuck: 0, soft: 0 } })
  }
  get(id: string) { return this.f.find(k => k.id === id) }
  bot(id: string) { return !!this.info.looks.find(l => l.id === id)?.bot }
  here(id: string) { this.shown.add(id) }
  online(id: string, v: boolean) { const k = this.get(id); if (k) { k.online = v; k.awayFor = 0; if (v) { k.ack = 0; k.fresh = true; k.inp = { ...IDLE } } } }
  quit(id: string) { const k = this.get(id); if (!k || k.out || this.phase === 'done') return; k.out = true; this.ev.push({ e: 'left', id }); this.judge() }
  private say = (e: RaceEvent) => { if (!this.copy) this.ev.push(e) }
  /** The clock of the race: nought at the green light. */
  get clock() { return this.t - KART.count }
  /** One step of 1/60 s. `inputs` are this step's wishes; without one a kart keeps the last. */
  tick(inputs?: Map<string, Input>) {
    if (this.phase === 'done') return
    if (this.phase === 'count' && !this.copy && this.held < KART.patience && this.f.some(k => k.online && !k.out && !this.bot(k.id) && !this.shown.has(k.id))) { this.held += TICK; this.n++; return }
    this.n++; this.t += TICK
    if (this.phase === 'count') { if (this.t < KART.count) { for (const k of this.f) { const i = inputs?.get(k.id); if (i) { k.inp = i; k.used = i.u; k.helped = i.h } } return } this.phase = 'run'; this.say({ e: 'go' }) }
    const T = this.T
    for (const k of this.f) {
      if (k.out) continue
      if (!k.online && !this.bot(k.id)) { k.awayFor += TICK; if (k.awayFor > KART.away) { this.quit(k.id); continue } }
      const got = inputs?.get(k.id), robot = this.mind && (this.bot(k.id) || k.done > 0 || !k.online); if (robot) k.inp = { ...this.mind!(this, k), ...(this.bot(k.id) ? {} : { u: k.used, h: k.helped }) }; else if (got) { k.inp = got; if (k.fresh) { /* what he had pressed before the line broke is not pressed again */ k.used = got.u; k.helped = got.h; k.fresh = false } }
      if (k.inp.u !== k.used) { if (k.inp.u > k.used) this.use(k); k.used = k.inp.u } if (k.inp.h !== k.helped) { if (k.inp.h > k.helped && !k.back) this.rescue(k); k.helped = k.inp.h }
      if (k.roll > 0) { k.roll = less(k.roll, TICK); if (!k.roll && !this.copy) { k.item = this.draw(k); this.say({ e: 'got', id: k.id, k: k.item }) } }
      // the page does not know what the others are pressing now. The last it heard is soon out of date, so its guess goes over to what the bend asks for
      if (this.copy && !got) { const r = T.ribs[k.k], v = Math.hypot(k.vx, k.vy), s = clamp((r.bend[k.i] * v) / (KART.yaw - KART.fast * Math.min(1.27, v / KART.top)), -1, 1); k.inp = { ...k.inp, s: s + (k.inp.s - s) * 0.8 } }
      drive(T, k, k.inp, this.t, this.say); if (k.air <= 0) k.stand = k.k ? T.join[k.k].from - 50 : k.s; this.along(k)
      // on the road again after a fall, or when nothing moves
      if (!this.copy) { if (k.z < T.ribs[k.k].h[k.i] - 420) { this.say({ e: 'fall', id: k.id }); this.rescue(k) } else if (!k.back && k.spin <= 0 && Math.hypot(k.vx, k.vy) < 70 && k.inp.b & B.gas) { k.stuck += TICK; if (k.stuck > 1.6) this.rescue(k) } else k.stuck = 0 }
      for (const p of T.pads) if (k.air <= 0 && Math.abs(k.x - p.x) < 260 && Math.abs(k.y - p.y) < 260 && Math.abs(k.z - p.h) < 90) { const dx = k.x - p.x, dy = k.y - p.y; if (Math.abs(dx * p.tx + dy * p.ty) < 125 && Math.abs(-dx * p.ty + dy * p.tx) < p.w) { if (k.boost < 0.75 && k.vx * p.tx + k.vy * p.ty > 0) this.say({ e: 'turbo', id: k.id, n: 0 }); k.boost = Math.max(k.boost, 0.85) } }
      if (!this.copy && !k.done) this.touch(k)
    }
    this.crowd(); this.roll(); if (!this.copy) this.order(); for (const [g, n] of this.gone) if (n <= this.n) this.gone.delete(g)
    if (!this.copy) this.judge()
  }
  /** Laps are counted by gates passed one after the other, so a turn round the finish line is worth nothing. */
  private along(k: Kart) {
    if (this.copy || k.done) return; const T = this.T, at = T.lap(k.k, k.s), G = T.gates, next = (k.gate + 1) % G.length, d = ((at - G[next] + T.len * 1.5) % T.len) - T.len / 2
    if (!k.lap) { if (at < T.len / 2 && k.vx * T.ribs[k.k].tx[k.i] + k.vy * T.ribs[k.k].ty[k.i] > 0) { k.lap = 1; k.gate = 0 } }
    else if (d >= 0 && d < T.len / G.length + 700) { k.gate = next; if (next === 0) this.line(k) }
    const w = (k.lap - 1) * T.len + at; k.way = !k.lap ? at - T.len : k.gate === 0 && at > T.len / 2 ? w - T.len : k.gate === G.length - 1 && at < T.len / 2 ? w + T.len : w
  }
  private line(k: Kart) {
    const t = this.clock, one = t - k.lapAt; k.times.push(r3(one)); k.lapAt = t; if (!k.best || one < k.best) k.best = one; if (k.lap < this.laps) { k.lap++; this.say({ e: 'lap', id: k.id, n: k.lap, t: r3(one) }); return }
    k.done = t; k.place = this.f.filter(q => q.done && q.done <= t).length; k.item = 0; k.act = 0; k.roll = 0; if (!this.first) this.first = t; this.home++; this.say({ e: 'done', id: k.id, t: r3(t), place: k.place })
  }
  private order() { const l = this.f.filter(k => !k.done).sort((a, b) => +a.out - +b.out || b.way - a.way), n = this.f.length - l.length; l.forEach((k, i) => { k.place = n + i + 1 }) }
  private judge() {
    const run = this.f.filter(k => !k.done && !k.out), t = this.clock, people = this.f.filter(k => !this.bot(k.id)); if (this.phase === 'done') return
    if (run.length && t < KART.limit && !(this.first && t > this.first + KART.tail) && (!people.length || people.some(k => !k.out))) return
    this.finish()
  }
  /** Ends it now. Whoever is still on the road is placed by how far he came. */
  finish() { if (this.phase === 'done') return; this.order(); this.phase = 'done'; const name = (id: string) => this.info.looks.find(l => l.id === id)!; this.result = [...this.f].sort((a, b) => a.place - b.place).map(k => ({ id: k.id, name: name(k.id).name, place: k.place, time: r3(k.done), best: r3(k.best), lap: k.lap, ...(name(k.id).bot ? { bot: true } : {}), ...(k.out ? { out: true } : {}) })) }
  /** Back on the middle of the road, where he left it, looking the right way. */
  rescue(k: Kart) { const T = this.T; let s = (k.stand ?? k.s) - 200; const M = T.ribs[0]; for (let q = 0; q < 40; q++) { const i = Math.round((((s % M.len) + M.len) % M.len) / M.step) % M.n; if (!T.posts.some(p => !p.rib && Math.abs(p.i - i) < 8) && !M.ramps.some(p => i * M.step > p.a - 260 && i * M.step < p.b + 80)) break; s -= 60 } const p = T.point(0, s, 0); Object.assign(k, { x: p.x, y: p.y, z: p.h, vx: 0, vy: 0, vz: 0, a: Math.atan2(p.ty, p.tx), k: 0, i: p.i, s: ((s % M.len) + M.len) % M.len, l: 0, air: 0, dir: 0, charge: 0, boost: 0, spin: 0, back: 0.9, guard: 2.2, stuck: 0 }); this.say({ e: 'back', id: k.id }) }
  // ---------- boxes, prizes ----------
  private touch(k: Kart) {
    const T = this.T
    if (!k.item && !k.roll) for (let q = 0; q < T.boxes.length; q++) { const b = T.boxes[q]; if (Math.abs(b.x - k.x) < 105 && Math.abs(b.y - k.y) < 105 && Math.abs(b.h - k.z) < 170 && !this.gone.has(q)) { this.gone.set(q, this.n + Math.round(LAST.box / TICK)); k.roll = LAST.roll; this.say({ e: 'box', id: k.id, n: q }); break } }
    for (let q = 0; q < T.soft.length; q++) { const b = T.soft[q], g = 1000 + q; if (Math.hypot(b.x - k.x, b.y - k.y) < b.r + 40 && Math.abs(b.h - k.z) < 120 && !this.gone.has(g)) { this.gone.set(g, this.n + 480); if (k.act !== 2) { k.vx *= 0.66; k.vy *= 0.66 } this.say({ e: 'soft', n: q, id: k.id }) } }
  }
  /** The further back, the more often a push; the one in front gets something to keep his place with. Everybody can get everything. */
  private draw(k: Kart): Item { const n = this.f.filter(q => !q.out).length, u = n > 1 ? (k.place - 1) / (n - 1) : 0.5, w = [12 + 36 * u, 36 - 20 * u, 32 - 6 * u, 20 - 2 * u]; let q = this.rnd() * w.reduce((a, b) => a + b); for (let i = 0; i < 4; i++) { q -= w[i]; if (q < 0) return (i + 1) as Item } return 1 }
  /** One thing at a time: while something is working, the next has to wait. */
  private use(k: Kart) {
    if (!k.item || k.spin > 0 || k.back > 0 || k.done || (k.act && k.item !== 3)) return; const it = k.item; k.item = 0; if (!this.copy) this.say({ e: 'use', id: k.id, k: it })
    if (it === 1) { k.act = 1; k.left = LAST.rush } else if (it === 2) { k.act = 2; k.left = LAST.shell } else if (it === 4) { k.act = 4; k.left = LAST.hide }
    else if (!this.copy) { const lump = (k.inp.b & B.brake) > 0, s = k.s + (lump ? -190 : 170), T = this.T, R = T.ribs[k.k], q = R.closed ? (s + R.len) % R.len : clamp(s, 0, R.len), p = T.point(k.k, q, k.l); this.rollers.push({ id: this.uid++, by: k.id, k: k.k, i: p.i, s: q, l: k.l, x: p.x, y: p.y, z: p.h, left: lump ? LAST.lump : BALL.life, lump }) }
  }
  /** A big snowball keeps to the road and leans towards the next one in front of it. */
  private roll() {
    const T = this.T
    this.rollers = this.rollers.filter(b => {
      b.left -= TICK; if (b.left <= 0) { this.say({ e: 'burst', x: r1(b.x), y: r1(b.y), z: r1(b.z) }); return false }
      if (!b.lump) {
        let R = T.ribs[b.k]; b.s += BALL.v * TICK; if (R.closed) b.s %= R.len; else if (b.s >= R.len) { b.s = T.join[b.k].to % T.len; b.k = 0; b.l = 0; R = T.ribs[0] } const p = T.point(b.k, b.s, b.l); let best: Kart | null = null, near = BALL.sense
        for (const k of this.f) { if (k.id === b.by || k.out || k.k !== b.k || k.act === 4) continue; const d = (k.s - b.s + R.len) % R.len; if (d < near) { near = d; best = k } }
        if (best) b.l += clamp(best.l - b.l, -340 * TICK, 340 * TICK); b.i = p.i; const e = T.point(b.k, b.s, b.l); b.x = e.x; b.y = e.y; b.z = e.h
      }
      for (const k of this.f) {
        if (k.out || k.back > 0 || k.act === 4 || (k.id === b.by && (!b.lump || b.left > LAST.lump - 0.6)) || Math.abs(k.z - b.z) > 150 || Math.hypot(k.x - b.x, k.y - b.y) > BALL.r + KART.r * 0.8) continue
        if (this.copy) return false
        this.say({ e: 'burst', x: r1(b.x), y: r1(b.y), z: r1(b.z) }); this.hit(k, b.by); return false
      }
      return true
    })
  }
  private hit(k: Kart, by: string) { if (k.act === 2) { k.act = 0; k.left = 0; k.guard = 0.8; this.say({ e: 'block', id: k.id }); return } if (k.guard > 0 || k.done) return; k.spin = KART.spin; k.guard = KART.spin + KART.guard; k.boost = 0; if (k.act === 1) { k.act = 0; k.left = 0 } this.say({ e: 'spin', id: k.id, by, x: r1(k.x), y: r1(k.y) }) }
  /** Karts lean on each other, and one close behind another is pulled along. */
  private crowd() {
    const l = this.f.filter(k => !k.out && k.back <= 0)
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (a.act === 4 || b.act === 4) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = KART.r * 2; if (d >= m || Math.abs(a.z - b.z) > 90) continue; const nx = d ? dx / d : 1, ny = d ? dy / d : 0, p = (m - d) * 0.5; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p; const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (v > 0) { const w = v * 0.62, sa = a.act === 2 ? 0.35 : 1, sb = b.act === 2 ? 0.35 : 1; a.vx -= nx * w * sa; a.vy -= ny * w * sa; b.vx += nx * w * sb; b.vy += ny * w * sb; if (v > 180) { this.say({ e: 'bump', id: a.id, v: Math.round(v) }); this.say({ e: 'bump', id: b.id, v: Math.round(v) }) } } }
    for (const k of l) { let on = false; const c = Math.cos(k.a), s = Math.sin(k.a); if (Math.hypot(k.vx, k.vy) > 900) for (const q of l) if (q !== k && q.act !== 4) { const dx = q.x - k.x, dy = q.y - k.y, f = dx * c + dy * s; if (f > 120 && f < 620 && Math.abs(-dx * s + dy * c) < 80 && Math.abs(q.z - k.z) < 90) { on = true; break } } k.draft = clamp(k.draft + (on ? TICK * 1.3 : -TICK * 2.2), 0, 1) }
  }
  // ---------- on the line ----------
  events() { const e = this.ev; this.ev = []; return e }
  /** What somebody holds is told to him alone. */
  snap(e: RaceEvent[], to?: string): RaceSnap {
    return { n: this.n, p: this.phase, t: r3(this.t), e, g: [...this.gone].flatMap(([k, v]) => [k, v - this.n]), r: this.rollers.map(b => [b.id, b.by, b.k, b.i, r1(b.s), r1(b.l), r3(b.left), +b.lump]),
      f: this.f.map(k => [k.id, r1(k.x), r1(k.y), r1(k.z), r1(k.vx), r1(k.vy), r1(k.vz), Math.round(k.a * 1e4) / 1e4, k.k, k.i, r1(k.s), r1(k.l), r3(k.air), k.dir, r3(k.charge), r3(k.boost), r3(k.spin), r3(k.guard), r3(k.draft), to === undefined || to === k.id ? k.item : k.item ? -1 : 0, r3(k.roll), k.act, r3(k.left), r3(k.back), k.lap, Math.round(k.way), k.place, r3(k.done), r3(k.best), r3(k.lapAt), +k.out | (k.online ? 0 : 2), k.inp.s, k.inp.b, to === k.id ? k.used : 0, k.ack, r3(k.stuck), to === k.id ? k.helped : 0]) }
  }
  load(q: RaceSnap) {
    this.n = q.n; this.phase = q.p; this.t = q.t; this.gone.clear(); for (let i = 0; i < q.g.length; i += 2) this.gone.set(q.g[i], q.n + q.g[i + 1])
    this.rollers = q.r.map(b => { const p = this.T.point(b[2] as number, b[4] as number, b[5] as number); return { id: b[0] as number, by: b[1] as string, k: b[2] as number, i: b[3] as number, s: b[4] as number, l: b[5] as number, left: b[6] as number, lump: !!b[7], x: p.x, y: p.y, z: p.h } })
    for (const v of q.f) { const k = this.get(v[0] as string); if (!k) continue; const n = v as number[]; k.x = n[1]; k.y = n[2]; k.z = n[3]; k.vx = n[4]; k.vy = n[5]; k.vz = n[6]; k.a = n[7]; k.k = n[8]; k.i = n[9]; k.s = n[10]; k.l = n[11]; k.air = n[12]; k.dir = n[13] as -1; k.charge = n[14]; k.boost = n[15]; k.spin = n[16]; k.guard = n[17]; k.draft = n[18]; k.item = n[19] as Item; k.roll = n[20]; k.act = n[21] as Item; k.left = n[22]; k.back = n[23]; k.lap = n[24]; k.way = n[25]; k.place = n[26]; k.done = n[27]; k.best = n[28]; k.lapAt = n[29]; k.out = (n[30] & 1) > 0; k.online = !(n[30] & 2); k.inp = { s: n[31], b: n[32], u: n[33], h: 0 }; k.used = n[33]; k.helped = n[36]; k.inp.h = n[36]; k.ack = n[34]; k.stuck = n[35] }
  }
  state(): RaceInfo { return { id: this.info.id, phase: this.phase, looks: this.info.looks, track: this.info.track, laps: this.laps, result: this.result } }
}

/** Keeps the referee and the players' wishes in step. Every screen numbers its steps; each is used once, in order, one for each step of the referee. A line that hesitates gets its last wish repeated, a page that sends more than there is time for is cut back: nobody drives faster by sending more. */
const MAX_STEPS = 10
export class Heat {
  private q = new Map<string, { l: [number, Input][]; idle: number; on: boolean }>(); private acc = 0
  constructor(readonly R: Race) { R.info.looks.forEach(l => { if (!l.bot) this.q.set(l.id, { l: [], idle: 0, on: false }) }) }
  /** `c` numbers the last of these wishes; the ones before it count down from there. */
  push(id: string, c: unknown, list: unknown) {
    const q = this.q.get(id), k = this.R.get(id); if (!q || !k || !Number.isInteger(c) || (c as number) < 1 || (c as number) > 1e8 || !Array.isArray(list) || list.length > 12) return; q.idle = 0; q.on = true
    list.forEach((v, i) => { const n = (c as number) - list.length + 1 + i, last = q.l.length ? q.l[q.l.length - 1][0] : k.ack; if (!Array.isArray(v) || n <= last) return; const w = cleanInput(v[0], v[1], v[2], v[3]); if (w) q.l.push([n, w]) }); /* three quarters of a second in hand is more than any line needs; what is older than that is dropped */ if (q.l.length > 45) q.l.splice(0, q.l.length - 45)
  }
  waiting(id: string) { return this.q.get(id)?.l.length ?? 0 }
  back(id: string) { const q = this.q.get(id); if (q) { q.l = []; q.on = false; q.idle = 0 } }
  run(dt: number) {
    // a machine that was held up makes good the time it lost, a few steps at a go: the players' pages went on meanwhile, and would all be put back otherwise
    this.acc = Math.min(1, this.acc + dt); let n = 0
    while (this.acc >= TICK && n++ < MAX_STEPS) {
      this.acc -= TICK; const m = new Map<string, Input>()
      for (const [id, q] of this.q) { const k = this.R.get(id)!; q.idle += TICK; if (q.l.length) { const [n, w] = q.l.shift()!; k.ack = n; m.set(id, w) } else if (q.on) { k.ack++; if (q.idle > 0.7) m.set(id, { s: 0, b: 0, u: k.used, h: k.helped }) } }
      this.R.tick(m); if (this.R.phase === 'done') return
    }
  }
}
