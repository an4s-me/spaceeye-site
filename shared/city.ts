/**
 * «مدينة ثلجتي»: one connected winter town. The server uses this file for walls and spawns, every phone uses the same file to draw it,
 * so what looks solid is solid. Units are the battle's own; x goes east, y goes south (towards the camera).
 */
export const CITY = { w: 3400, h: 2600, x0: 70, x1: 3330, y0: 250, y1: 2520 }
export const PLAZA = { x: 1700, y: 1250, r: 470 }
type At = { x: number; y: number }
/** `low` things stop feet but let snowballs over. */
export type Wall = ({ t: 'c'; r: number } | { t: 'r'; w: number; h: number }) & At & { low?: boolean; k: 'tree' | 'fort' | 'house' | 'stall' | 'gift' | 'lamp' | 'palm' | 'mound' | 'fountain' | 'stream' | 'rail' | 'cart' | 'fire' | 'sled' }
const M = CITY.w, both = (l: Wall[]): Wall[] => l.flatMap(o => [o, { ...o, x: M - o.x }])
export const STREAM = { y: 1860, h: 140 }, BRIDGE = { x: 1700, w: 230 }, FORDS = [650, M - 650], FORD_W = 270
const streamParts = (): Wall[] => { const holes = [[FORDS[0] - FORD_W / 2, FORDS[0] + FORD_W / 2], [BRIDGE.x - BRIDGE.w / 2, BRIDGE.x + BRIDGE.w / 2], [FORDS[1] - FORD_W / 2, FORDS[1] + FORD_W / 2]], out: Wall[] = []; let a = 0; for (const [l, r] of [...holes, [M, M]]) { out.push({ t: 'r', k: 'stream', low: true, x: (a + l) / 2, y: STREAM.y, w: l - a, h: STREAM.h }); a = r } return out }
export const WALLS: Wall[] = [
  { t: 'c', k: 'tree', x: PLAZA.x, y: PLAZA.y, r: 126 },
  ...both([
    { t: 'c', k: 'fort', x: 1385, y: 1065, r: 60 }, { t: 'c', k: 'fort', x: 1385, y: 1450, r: 60 }, { t: 'c', k: 'gift', x: 1130, y: 1250, r: 46 },
    // the shanasheel quarter: two houses with an alley between, a street behind them, a small house on the corner
    { t: 'r', k: 'house', x: 560, y: 640, w: 360, h: 230 }, { t: 'r', k: 'house', x: 1070, y: 640, w: 360, h: 230 }, { t: 'r', k: 'house', x: 815, y: 1010, w: 270, h: 170 },
    { t: 'c', k: 'lamp', x: 1300, y: 860, r: 17 }, { t: 'c', k: 'lamp', x: 1330, y: 1690, r: 17 }, { t: 'c', k: 'lamp', x: 640, y: 776, r: 17 }, { t: 'c', k: 'lamp', x: 400, y: 1650, r: 17 },
    { t: 'c', k: 'mound', x: 1470, y: 430, r: 52 }, { t: 'c', k: 'mound', x: 250, y: 1050, r: 50 }, { t: 'c', k: 'fort', x: 930, y: 1590, r: 56 },
    // small warm things to hide behind on the way: turnip and chickpea carts, coal braziers, sleds
    { t: 'c', k: 'cart', x: 1010, y: 1405, r: 48 }, { t: 'c', k: 'fire', x: 470, y: 1190, r: 26, low: true }, { t: 'c', k: 'fire', x: 1190, y: 1600, r: 26, low: true }, { t: 'c', k: 'sled', x: 235, y: 1480, r: 38, low: true }, { t: 'c', k: 'fire', x: 1180, y: 2205, r: 26, low: true }
  ]),
  { t: 'r', k: 'stall', x: 1700, y: 640, w: 230, h: 100 },
  ...streamParts(),
  // palm grove, south-west
  ...([[300, 2090], [540, 2240], [770, 2100], [690, 2400], [935, 2330], [330, 2400], [1290, 2360], [1370, 2110]] as const).map(([x, y]): Wall => ({ t: 'c', k: 'palm', x, y, r: 30 })),
  // market, south-east
  ...([[2040, 2110], [2110, 2370], [2470, 2370], [2640, 2110], [2850, 2330], [3080, 2110]] as const).map(([x, y]): Wall => ({ t: 'r', k: 'stall', x, y, w: 180, h: 92 })),
  { t: 'c', k: 'fountain', x: 1700, y: 2240, r: 92 }
]
/** Six doorsteps, all exactly the same distance from the tree. Fewer players get the ones farthest apart. */
const R0 = 1100, spot = (d: number): At => ({ x: Math.round(PLAZA.x + Math.cos((d * Math.PI) / 180) * R0), y: Math.round(PLAZA.y + Math.sin((d * Math.PI) / 180) * R0) })
export const SPAWNS: At[] = [180, 235, 305, 0, 55, 125].map(spot)
const PICKS: Record<number, number[]> = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [1, 2, 4, 5], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] }
export const spawnsFor = (n: number) => PICKS[Math.min(6, Math.max(1, n))].map(i => SPAWNS[i])

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)
/** Pushes a round body out of anything solid and back inside the town. */
export const settle = (b: { x: number; y: number }, r: number) => {
  for (let n = 0; n < 2; n++) for (const o of WALLS) {
    if (o.t === 'c') { const dx = b.x - o.x, dy = b.y - o.y, m = o.r + r, d2 = dx * dx + dy * dy; if (d2 >= m * m) continue; const d = Math.sqrt(d2); if (d > 0.01) { b.x = o.x + (dx * m) / d; b.y = o.y + (dy * m) / d } else b.y = o.y + m; continue }
    const hw = o.w / 2, hh = o.h / 2, dx = b.x - o.x, dy = b.y - o.y; if (Math.abs(dx) >= hw + r || Math.abs(dy) >= hh + r) continue
    const cx = clamp(dx, -hw, hw), cy = clamp(dy, -hh, hh), ex = dx - cx, ey = dy - cy, d = Math.hypot(ex, ey)
    if (d > 0.01) { if (d < r) { b.x = o.x + cx + (ex * r) / d; b.y = o.y + cy + (ey * r) / d } }
    else { const px = hw + r - Math.abs(dx), py = hh + r - Math.abs(dy); if (px < py) b.x = o.x + (dx < 0 ? -1 : 1) * (hw + r); else b.y = o.y + (dy < 0 ? -1 : 1) * (hh + r) }
  }
  b.x = clamp(b.x, CITY.x0 + r, CITY.x1 - r); b.y = clamp(b.y, CITY.y0 + r, CITY.y1 - r)
}
/** Does a snowball of this size burst here? */
export const blocks = (x: number, y: number, r: number) => { if (x < CITY.x0 || x > CITY.x1 || y < CITY.y0 - 20 || y > CITY.y1 + 20) return true; for (const o of WALLS) { if (o.low) continue; if (o.t === 'c' ? (x - o.x) ** 2 + (y - o.y) ** 2 < (o.r + r) ** 2 : Math.abs(x - o.x) < o.w / 2 + r && Math.abs(y - o.y) < o.h / 2 + r) return true } return false }
/** Nothing solid between two points: used for aiming help and for placing ice. */
export const clear = (a: At, b: At, r = 10) => { const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 28); for (let i = 1; i < n; i++) if (blocks(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, r)) return false; return true }
/** The two fords are bare ice: feet slide there. The bridge is not. */
export const icy = (x: number, y: number) => Math.abs(y - STREAM.y) < STREAM.h / 2 && Math.abs(x - BRIDGE.x) > BRIDGE.w / 2
/** Height of the little bridge under your feet. Only for the eye. */
export const lift = (x: number, y: number) => { const v = Math.abs(y - STREAM.y) / (STREAM.h / 2 + 70); return Math.abs(x - BRIDGE.x) < BRIDGE.w / 2 + 20 && v < 1 ? 30 * Math.cos((v * Math.PI) / 2) : 0 }
export const placeOf = (x: number, y: number): 'plaza' | 'bridge' | 'alleys' | 'palms' | 'market' | 'river' | 'north' => (Math.hypot(x - PLAZA.x, y - PLAZA.y) < PLAZA.r ? 'plaza' : Math.abs(y - STREAM.y) < 130 ? (Math.abs(x - BRIDGE.x) < 200 ? 'bridge' : 'river') : y > STREAM.y ? (x < BRIDGE.x ? 'palms' : 'market') : Math.abs(x - PLAZA.x) < 380 ? 'north' : 'alleys')
