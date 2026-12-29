/** Race tracks. One plan for the referee, the robots and the picture: a ribbon of points with height and width, side ways, and what stands or lies on it. Units are those of the snow war: a snowman is about 170 tall. */
export type TrackId = 'baghdad' | 'sixth' | 'peak' | 'fair'
/** The list may only grow at its end: votes, records and pages remember these names. */
export const TRACKS: TrackId[] = ['baghdad', 'sixth', 'peak']
/** What is under the runners: packed snow, ice, deep snow, floor tiles, street, planks. */
export type Ground = 'snow' | 'ice' | 'deep' | 'tile' | 'road' | 'wood'
export const GRIP: Record<Ground, { top: number; grip: number; yaw: number }> = { snow: { top: 1, grip: 1, yaw: 1 }, ice: { top: 1.03, grip: 0.34, yaw: 0.92 }, deep: { top: 0.62, grip: 0.8, yaw: 0.9 }, tile: { top: 1.02, grip: 0.8, yaw: 1 }, road: { top: 1.02, grip: 1.06, yaw: 1 }, wood: { top: 1, grip: 0.95, yaw: 1 } }
/** x, y, height, half width. */
export type Node = [x: number, y: number, h: number, w: number]
/** Places along a way are written as node numbers: 3.5 is half way between the fourth and the fifth node. */
export type Zone = { a: number; b: number; k: Ground }
/** What a stretch looks like. The referee does not care, except that an open edge has nothing to hold a sledge back. */
export type Look = { a: number; b: number; k: string }
export type Thing =
  | { k: 'pad'; at: number; l: number; w?: number }
  | { k: 'box'; at: number; l: number }
  | { k: 'ramp'; at: number; l: number; w: number; len: number; h: number }
  | { k: 'post'; at: number; l: number; r: number; look: string }
  | { k: 'soft'; at: number; l: number; r: number; look: string }
  | { k: 'mover'; at: number; l: number; r: number; look: string; /** goes from l to l2 and back in this many seconds */ l2: number; time: number; phase?: number }
export type Way = { nodes: Node[]; zones?: Zone[]; looks: Look[]; things: Thing[]; /** no wall here: whoever slips over the edge falls and is brought back */ open?: { a: number; b: number; side: -1 | 1 | 0 }[]; /** snow beside the road before the wall */ edge?: number; /** nothing at all under the runners from here to there: only a jump gets across */ hole?: [a: number, b: number][] }
export type Plan = { id: TrackId; main: Way; side: (Way & { /** how brave a robot must be to take it, 0 to 1 */ nerve: number })[]; start: number; laps: number }

/** One sampled ribbon. */
export type Rib = { n: number; closed: boolean; step: number; len: number; x: Float64Array; y: Float64Array; h: Float64Array; tx: Float64Array; ty: Float64Array; w: Float64Array; edge: number; slope: Float64Array; bend: Float64Array; ground: Ground[]; open: Int8Array; hole: Uint8Array; /** where each sample lies on the lap, in units */ s: Float64Array; ramps: { a: number; b: number; l: number; w: number; h: number }[]; look: string[]; /** the quick line, as a distance from the middle */ quick: Float64Array; /** how fast a good driver may be here */ pace: Float64Array; node: (t: number) => number }
export type Spot = { x: number; y: number; h: number; rib: number; i: number; l: number }
export const STEP = 40
const cat = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)

const ribbon = (way: Way, closed: boolean): Rib => {
  const N = way.nodes, m = N.length, segs = closed ? m : m - 1, at = (i: number) => (closed ? N[((i % m) + m) % m] : N[Math.max(0, Math.min(m - 1, i))]), fine: number[][] = [], K = 48
  for (let i = 0; i < segs; i++) for (let j = 0; j < K; j++) { const t = j / K, p = [at(i - 1), at(i), at(i + 1), at(i + 2)]; fine.push([0, 1, 2, 3].map(q => cat(p[0][q], p[1][q], p[2][q], p[3][q], t)).concat(i + t)) }
  fine.push(closed ? [...fine[0].slice(0, 4), segs] : [...N[m - 1], segs])
  const d = [0]; for (let i = 1; i < fine.length; i++) d.push(d[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]))
  const len = d[d.length - 1], n = Math.round(len / STEP) + (closed ? 0 : 1), step = len / (closed ? n : n - 1), F = () => new Float64Array(n), r: Rib = { n, closed, step, len, x: F(), y: F(), h: F(), tx: F(), ty: F(), w: F(), edge: way.edge ?? 110, slope: F(), bend: F(), ground: [], open: new Int8Array(n), hole: new Uint8Array(n), s: F(), ramps: [], look: [], quick: F(), pace: F(), node: () => 0 }, node = F()
  for (let i = 0, j = 0; i < n; i++) { const q = Math.min(len, i * step); while (j < d.length - 2 && d[j + 1] < q) j++; const t = Math.max(0, Math.min(1, (q - d[j]) / (d[j + 1] - d[j] || 1))), a = fine[j], b = fine[j + 1], g = (k: number) => a[k] + (b[k] - a[k]) * t; r.x[i] = g(0); r.y[i] = g(1); r.h[i] = g(2); r.w[i] = g(3); node[i] = g(4); r.s[i] = q }
  const o = (i: number) => (closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i)))
  for (let i = 0; i < n; i++) { const a = o(i - 1), b = o(i + 1), dx = r.x[b] - r.x[a], dy = r.y[b] - r.y[a], l = Math.hypot(dx, dy) || 1; r.tx[i] = dx / l; r.ty[i] = dy / l; r.slope[i] = (r.h[b] - r.h[a]) / l }
  for (let i = 0; i < n; i++) { const a = o(i - 2), b = o(i + 2); r.bend[i] = Math.atan2(r.tx[a] * r.ty[b] - r.ty[a] * r.tx[b], r.tx[a] * r.tx[b] + r.ty[a] * r.ty[b]) / (step * (closed ? 4 : Math.max(1, b - a))) }
  const inside = (t: number, a: number, b: number) => (a <= b ? t >= a && t < b : t >= a || t < b)
  for (let i = 0; i < n; i++) { const t = node[i]; r.ground.push(way.zones?.find(z => inside(t, z.a, z.b))?.k ?? 'snow'); r.look.push(way.looks.find(z => inside(t, z.a, z.b))?.k ?? ''); const e = way.open?.find(z => inside(t, z.a, z.b)); r.open[i] = e ? (e.side === 0 ? 2 : e.side) : 0; r.hole[i] = way.hole?.some(z => t >= z[0] && t < z[1]) ? 1 : 0 }
  r.node = t => { let a = 0, b = n - 1; while (a < b) { const m2 = (a + b) >> 1; if (node[m2] < t) a = m2 + 1; else b = m2 } return a * step }
  for (const q of way.things) if (q.k === 'ramp') { const a = r.node(q.at); r.ramps.push({ a, b: a + q.len, l: q.l, w: q.w, h: q.h }) }
  // the quick line: a rubber band pulled tight inside the road
  const L = r.quick, X = (i: number) => r.x[i] - r.ty[i] * L[i], Y = (i: number) => r.y[i] + r.tx[i] * L[i], G = 5
  for (let k = 0; k < 420; k++) for (let i = 0; i < n; i++) { const a = o(i - G), b = o(i + G); if (a === i || b === i) continue; const mx = (X(a) + X(b)) / 2 - r.x[i], my = (Y(a) + Y(b)) / 2 - r.y[i], want = -mx * r.ty[i] + my * r.tx[i], m2 = Math.max(0, r.w[i] - 105); L[i] = Math.max(-m2, Math.min(m2, L[i] + (want - L[i]) * 0.5)) }
  const bend = F(); for (let i = 0; i < n; i++) { const a = o(i - 4), b = o(i + 4); if (a === i || b === i) continue; const ax = X(i) - X(a), ay = Y(i) - Y(a), bx = X(b) - X(i), by = Y(b) - Y(i); bend[i] = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)) / ((Math.hypot(ax, ay) + Math.hypot(bx, by)) / 2 || 1) }
  for (let i = 0; i < n; i++) { let b = 0; for (let j = -3; j <= 3; j++) b = Math.max(b, bend[o(i + j)]); r.pace[i] = Math.min(2400, (r.ground[i] === 'ice' ? 1.55 : 2.15) / Math.max(1e-5, b)) }
  return r
}

export class Track {
  readonly ribs: Rib[]; readonly len: number; /** a side way leaves the lap here and comes back there */ readonly join: { from: number; to: number }[] = []; readonly posts: { x: number; y: number; h: number; r: number; look: string; rib: number; i: number }[] = []; readonly soft: { x: number; y: number; h: number; r: number; look: string }[] = []; readonly movers: { ax: number; ay: number; bx: number; by: number; h: number; r: number; look: string; time: number; phase: number }[] = []; readonly boxes: { x: number; y: number; h: number }[] = []; readonly pads: { x: number; y: number; h: number; tx: number; ty: number; w: number; rib: number; s: number }[] = []; readonly gates: number[] = []; readonly start: number
  constructor(readonly plan: Plan) {
    const M = ribbon(plan.main, true); this.ribs = [M, ...plan.side.map(w => ribbon(w, false))]; this.len = M.len; this.start = M.node(plan.start)
    this.join.push({ from: 0, to: 0 })
    // a side way counts as much of the lap as the road it leaves out, whatever its own length
    this.ribs.slice(1).forEach(r => { const f = this.near(0, r.x[0], r.y[0]), t = this.near(0, r.x[r.n - 1], r.y[r.n - 1]), a = M.s[f], b = M.s[t] < a ? M.s[t] + M.len : M.s[t]; this.join.push({ from: a, to: b }); for (let i = 0; i < r.n; i++) r.s[i] = a + ((b - a) * i) / (r.n - 1) })
    ;[plan.main, ...plan.side].forEach((w, k) => { const r = this.ribs[k]; for (const q of w.things) { const p = (l: number) => this.point(k, r.node(q.at), l * r.w[Math.min(r.n - 1, Math.round(r.node(q.at) / r.step) % r.n)]), a = p(q.l); if (q.k === 'pad') { const i = Math.min(r.n - 1, Math.round(r.node(q.at) / r.step) % r.n); this.pads.push({ x: a.x, y: a.y, h: a.h, tx: r.tx[i], ty: r.ty[i], w: q.w ?? 105, rib: k, s: r.node(q.at) }) } else if (q.k === 'box') this.boxes.push({ x: a.x, y: a.y, h: a.h }); else if (q.k === 'post') this.posts.push({ x: a.x, y: a.y, h: a.h, r: q.r, look: q.look, rib: k, i: Math.round(r.node(q.at) / r.step) % r.n }); else if (q.k === 'soft') this.soft.push({ x: a.x, y: a.y, h: a.h, r: q.r, look: q.look }); else if (q.k === 'mover') { const b = p(q.l2); this.movers.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, h: (a.h + b.h) / 2, r: q.r, look: q.look, time: q.time, phase: q.phase ?? 0 }) } } })
    const G = 14; for (let i = 0; i < G; i++) this.gates.push((i * this.len) / G)
  }
  /** Nearest sample of a ribbon, looking at all of it. */
  near(k: number, x: number, y: number) { const r = this.ribs[k]; let b = 0, d = Infinity; for (let i = 0; i < r.n; i++) { const q = (r.x[i] - x) ** 2 + (r.y[i] - y) ** 2; if (q < d) { d = q; b = i } } return b }
  /** A point on a ribbon: so far along, so far to the side (right is plus). */
  point(k: number, s: number, l: number) { const r = this.ribs[k], q = r.closed ? ((s % r.len) + r.len) % r.len : Math.max(0, Math.min(r.len, s)), f = q / r.step, i = Math.min(r.n - 1, Math.floor(f)), j = r.closed ? (i + 1) % r.n : Math.min(r.n - 1, i + 1), t = f - i, g = (a: Float64Array) => a[i] + (a[j] - a[i]) * t, tx = g(r.tx), ty = g(r.ty), n = Math.hypot(tx, ty) || 1; return { x: g(r.x) - (ty / n) * l, y: g(r.y) + (tx / n) * l, h: this.high(k, q, l), tx: tx / n, ty: ty / n, i } }
  /** How high the snow is there, with any ramp on it. */
  high(k: number, s: number, l: number) { const r = this.ribs[k], f = s / r.step, i = Math.max(0, Math.min(r.n - 1, Math.floor(f))), j = r.closed ? (i + 1) % r.n : Math.min(r.n - 1, i + 1), t = Math.max(0, Math.min(1, f - i)); let h = r.h[i] + (r.h[j] - r.h[i]) * t; for (const q of r.ramps) if (s >= q.a && s < q.b && Math.abs(l - q.l * r.w[i]) < q.w) h += (q.h * (s - q.a)) / (q.b - q.a); return h }
  /** Follows a sledge along a ribbon from the sample it was at: only a few steps are looked at, so a bridge above another road is never confused with it. */
  follow(k: number, i: number, x: number, y: number) {
    const r = this.ribs[k], o = (q: number) => (r.closed ? ((q % r.n) + r.n) % r.n : Math.max(0, Math.min(r.n - 1, q))); let b = o(i), d = (r.x[b] - x) ** 2 + (r.y[b] - y) ** 2
    for (const dir of [1, -1]) { let miss = 0; for (let q = 1; q < 14 && miss < 4; q++) { const j = o(i + q * dir), e = (r.x[j] - x) ** 2 + (r.y[j] - y) ** 2; if (e < d) { d = e; b = j; miss = 0 } else miss++ } }
    const dx = x - r.x[b], dy = y - r.y[b], along = dx * r.tx[b] + dy * r.ty[b], l = -dx * r.ty[b] + dy * r.tx[b]; let s = b * r.step + along; if (r.closed) s = ((s % r.len) + r.len) % r.len
    return { i: b, s, l, out: !r.closed && (s < -20 || s > r.len + 20) }
  }
  /** Where on the lap a place on some ribbon is, 0 to len from the start line. */
  lap(k: number, s: number) { const r = this.ribs[k], q = k ? this.join[k].from + (Math.max(0, Math.min(r.len, s)) / r.len) * (this.join[k].to - this.join[k].from) : s; return (((q - this.start) % this.len) + this.len) % this.len }
  /** The way back: a ribbon and a place on it for so much of the lap. */
  place(lap: number) { return (((lap + this.start) % this.len) + this.len) % this.len }
  mover(m: Track['movers'][number], t: number) { const q = (((t + m.phase) / m.time) % 1 + 1) % 1, k = 0.5 - 0.5 * Math.cos(q * 2 * Math.PI); return { x: m.ax + (m.bx - m.ax) * k, y: m.ay + (m.by - m.ay) * k, v: Math.sin(q * 2 * Math.PI) } }
  /** Two by two behind the line. */
  grid(i: number) { const s = this.place(this.len - 260 - Math.floor(i / 2) * 300 - (i % 2) * 90), l = i % 2 ? 150 : -150; const p = this.point(0, s, l); return { ...p, s, l } }
}
const row = (at: number, ls: number[]): Thing[] => ls.map(l => ({ k: 'box', at, l }))

// ---------- سباق ثلجتي · بغداد: along the river, over the big bridge, through the old lanes and the roofed market, back over the plank bridge ----------
const baghdad: Plan = {
  id: 'baghdad', laps: 3, start: 1.15,
  main: {
    nodes: [[-5600, 2150, 0, 400], [-3000, 2050, 0, 420], [-300, 2250, 0, 420], [2300, 2000, 0, 420], [4500, 1950, 10, 420], [6000, 1450, 120, 400], [6500, 200, 430, 380], [6450, -1150, 430, 380], [6150, -2450, 120, 400], [5150, -3350, 0, 390], [3700, -3400, 0, 360], [2750, -4300, 0, 330], [1750, -5150, 0, 330], [500, -4900, 0, 330], [-250, -3750, 0, 340], [-1500, -3350, 0, 360], [-2900, -3750, 0, 360], [-4400, -4350, 0, 360], [-5900, -4200, 0, 430], [-7050, -3200, 0, 420], [-7500, -1700, 30, 360], [-7600, -100, 110, 330], [-7350, 1350, 20, 380], [-6650, 2050, 0, 400]],
    zones: [{ a: 5.3, b: 8.1, k: 'road' }, { a: 20.2, b: 22.1, k: 'wood' }, { a: 15.2, b: 17.6, k: 'tile' }],
    looks: [{ a: 0, b: 5, k: 'river' }, { a: 5, b: 8.2, k: 'bridge' }, { a: 8.2, b: 15.1, k: 'lane' }, { a: 15.1, b: 17.7, k: 'souq' }, { a: 17.7, b: 20.1, k: 'square' }, { a: 20.1, b: 22.2, k: 'planks' }, { a: 22.2, b: 24, k: 'river' }],
    things: [...row(3.1, [-0.66, -0.22, 0.22, 0.66]), ...row(9.4, [-0.6, 0, 0.6]), ...row(14.6, [-0.6, 0, 0.6]), ...row(19.4, [-0.66, -0.22, 0.22, 0.66]), { k: 'pad', at: 2.2, l: 0.5 }, { k: 'pad', at: 7.5, l: -0.4 }, { k: 'pad', at: 7.5, l: 0.4 }, { k: 'pad', at: 16.2, l: 0 }, { k: 'pad', at: 21.9, l: 0.45 }, { k: 'ramp', at: 4.35, l: -0.45, w: 150, len: 330, h: 95 }, { k: 'mover', at: 18.3, l: -0.62, l2: 0.62, r: 78, look: 'teacart', time: 6.5 }, { k: 'soft', at: 1.7, l: -0.75, r: 60, look: 'pile' }, { k: 'soft', at: 12.4, l: 0.62, r: 58, look: 'jars' }, { k: 'soft', at: 13.6, l: -0.6, r: 58, look: 'jars' }, { k: 'post', at: 18.9, l: 0.02, r: 96, look: 'fountain' }]
  },
  side: [{ // the thin lane behind the houses: shorter, but there is barely room for one sledge and the canal has no bridge, only a jump
    nerve: 0.62, edge: 30, nodes: [[4150, -3350, 0, 230], [3300, -3430, 0, 190], [2200, -3480, 0, 185], [1050, -3420, 0, 185], [100, -3400, 0, 200], [-900, -3420, 0, 240]], looks: [{ a: 0, b: 5, k: 'alley' }], hole: [[2.65, 3.02]], things: [{ k: 'ramp', at: 2.35, l: 0, w: 230, len: 300, h: 90 }, { k: 'pad', at: 1.7, l: 0, w: 95 }, { k: 'box', at: 3.6, l: 0 }, { k: 'mover', at: 4.05, l: -0.75, l2: 0.75, r: 46, look: 'cat', time: 4.4 }]
  }]
}
// ---------- مضمار السادس: from the yard down the corridor, through the classroom and out of its window, round the pitch and the buses ----------
const sixth: Plan = {
  id: 'sixth', laps: 3, start: 0.95,
  main: {
    nodes: [[-3300, 3100, 0, 430], [-700, 3000, 0, 430], [1900, 3150, 0, 430], [4200, 2950, 0, 430], [5800, 2100, 0, 420], [6300, 650, 0, 400], [5600, -650, 0, 380], [4100, -1150, 0, 360], [2300, -1150, 0, 360], [500, -1150, 0, 360], [-1000, -1350, 0, 370], [-2050, -2250, 0, 380], [-1950, -3500, 0, 390], [-800, -4250, 0, 380], [900, -4350, 0, 400], [2800, -4300, 0, 430], [4600, -4800, 0, 430], [5300, -6100, 0, 430], [4300, -7350, 0, 430], [2400, -7600, 0, 430], [400, -6900, 0, 420], [-1700, -7000, 0, 420], [-3700, -7100, 0, 420], [-5400, -6200, 0, 420], [-5900, -4600, 0, 410], [-5250, -3000, 0, 400], [-5000, -1400, 0, 400], [-5900, 200, 0, 410], [-5900, 1900, 0, 420], [-4900, 2850, 0, 430]],
    zones: [{ a: 6.4, b: 13.5, k: 'tile' }],
    looks: [{ a: 0, b: 5.6, k: 'yard' }, { a: 5.6, b: 6.4, k: 'yard' }, { a: 6.4, b: 10.6, k: 'corridor' }, { a: 10.6, b: 13.55, k: 'class' }, { a: 13.55, b: 19.7, k: 'pitch' }, { a: 19.7, b: 23.4, k: 'buses' }, { a: 23.4, b: 27.2, k: 'books' }, { a: 27.2, b: 30, k: 'yard' }],
    things: [...row(2.6, [-0.66, -0.22, 0.22, 0.66]), ...row(7.7, [-0.6, 0, 0.6]), ...row(15.8, [-0.66, -0.22, 0.22, 0.66]), ...row(24.6, [-0.6, 0, 0.6]), { k: 'pad', at: 8.6, l: 0 }, { k: 'pad', at: 3.6, l: -0.5 }, { k: 'pad', at: 22.4, l: 0.45 }, { k: 'pad', at: 26.1, l: -0.4 }, { k: 'ramp', at: 13.15, l: 0, w: 260, len: 420, h: 150 }, { k: 'ramp', at: 28.3, l: 0.45, w: 150, len: 320, h: 95 }, { k: 'mover', at: 9.5, l: -0.55, l2: 0.55, r: 70, look: 'bell', time: 3.8 }, { k: 'post', at: 11.9, l: -0.1, r: 74, look: 'globe' }, { k: 'soft', at: 20.4, l: 0.45, r: 66, look: 'cones' }, { k: 'soft', at: 21.2, l: -0.45, r: 66, look: 'cones' }, { k: 'soft', at: 21.9, l: 0.4, r: 66, look: 'cones' }, { k: 'soft', at: 25.4, l: 0.55, r: 72, look: 'notes' }, { k: 'soft', at: 26.8, l: -0.55, r: 72, look: 'notes' }, { k: 'mover', at: 17.5, l: -0.7, l2: 0.7, r: 72, look: 'ball', time: 5.2 }]
  },
  side: [{ // straight across the pitch, through the goal: deep snow, worth it only with a push behind you
    nerve: 0.5, edge: 60, nodes: [[3500, -4400, 0, 300], [3750, -5200, 0, 250], [3650, -6100, 0, 230], [3050, -6900, 0, 250], [1900, -7450, 0, 300]], zones: [{ a: 0.55, b: 3.3, k: 'deep' }], looks: [{ a: 0, b: 4, k: 'goal' }], things: [{ k: 'pad', at: 0.75, l: 0, w: 130 }, { k: 'pad', at: 2.2, l: 0, w: 120 }, { k: 'box', at: 3, l: 0 }]
  }]
}
// ---------- الجبل: up the bends, through the crystal cave, along the ridge and down, down to the frozen lake ----------
const peak: Plan = {
  id: 'peak', laps: 3, start: 1.0,
  main: {
    nodes: [[-3000, 3850, 0, 430], [-400, 3750, 0, 430], [2200, 3850, 10, 430], [4400, 3550, 70, 420], [5900, 2350, 200, 410], [5650, 900, 340, 400], [4050, 350, 450, 390], [2300, 800, 550, 390], [800, 250, 660, 390], [900, -1150, 780, 390], [2350, -1950, 890, 390], [4250, -1900, 980, 390], [5900, -2850, 1080, 390], [5550, -4450, 1180, 390], [3850, -5100, 1240, 370], [1900, -4850, 1260, 360], [0, -5200, 1250, 370], [-1900, -5700, 1190, 390], [-3700, -5150, 1050, 390], [-4400, -3600, 850, 390], [-3450, -2200, 660, 390], [-4050, -750, 470, 400], [-5700, -150, 290, 410], [-6750, 1050, 120, 430], [-6350, 2700, 10, 460], [-4850, 3700, 0, 450]],
    zones: [{ a: 23.4, b: 25.4, k: 'ice' }, { a: 14.3, b: 15.8, k: 'ice' }],
    looks: [{ a: 0, b: 3.2, k: 'village' }, { a: 3.2, b: 13.2, k: 'climb' }, { a: 13.2, b: 16.5, k: 'cave' }, { a: 16.5, b: 19, k: 'ridge' }, { a: 19, b: 23.3, k: 'pines' }, { a: 23.3, b: 25.5, k: 'lake' }, { a: 25.5, b: 26, k: 'village' }],
    open: [{ a: 16.9, b: 18.9, side: -1 }, { a: 11.2, b: 12.6, side: 1 }],
    things: [...row(2.7, [-0.66, -0.22, 0.22, 0.66]), ...row(9.6, [-0.6, 0, 0.6]), ...row(15.6, [-0.6, 0, 0.6]), ...row(22.6, [-0.66, -0.22, 0.22, 0.66]), { k: 'pad', at: 4.1, l: 0.3 }, { k: 'pad', at: 10.4, l: 0 }, { k: 'pad', at: 13.4, l: -0.35 }, { k: 'pad', at: 21.1, l: 0.4 }, { k: 'ramp', at: 20.25, l: 0, w: 280, len: 330, h: 100 }, { k: 'ramp', at: 7.4, l: -0.4, w: 160, len: 300, h: 85 }, { k: 'mover', at: 5.5, l: -0.75, l2: 0.75, r: 84, look: 'roller', time: 4.6 }, { k: 'mover', at: 22.1, l: 0.75, l2: -0.75, r: 84, look: 'roller', time: 5 }, { k: 'post', at: 14.7, l: 0.05, r: 62, look: 'crystal' }, { k: 'soft', at: 1.9, l: 0.7, r: 62, look: 'pile' }, { k: 'soft', at: 24.3, l: -0.3, r: 62, look: 'pile' }]
  },
  side: [{ // off the ridge and over the gap: whoever comes too slowly does not reach the other side
    nerve: 0.72, edge: 30, nodes: [[-2700, -5560, 1140, 260], [-3150, -4700, 1070, 200], [-3180, -3900, 960, 200], [-3230, -3050, 800, 230], [-3480, -2350, 690, 280]], looks: [{ a: 0, b: 4, k: 'gap' }], open: [{ a: 1.2, b: 2.9, side: 0 }], hole: [[1.58, 2.2]], things: [{ k: 'pad', at: 0.75, l: 0, w: 140 }, { k: 'ramp', at: 1.25, l: 0, w: 220, len: 300, h: 95 }]
  }]
}
export const PLANS: Record<TrackId, Plan> = { baghdad, sixth, peak, fair: baghdad }
const made = new Map<TrackId, Track>()
export const trackOf = (id: TrackId): Track => { let t = made.get(id); if (!t) { t = new Track(PLANS[id]); made.set(id, t) } return t }
export const isTrack = (v: unknown): v is TrackId => (TRACKS as unknown[]).includes(v)
