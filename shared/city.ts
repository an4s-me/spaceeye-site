/**
 * «مدينة ثلجتي»: one connected winter town. The server uses this file for walls and spawns, every phone uses the same file to draw it,
 * so what looks solid is solid. Units are the battle's own; x goes east, y goes south (towards the camera).
 */
/** `w` is twice the way from the west edge of the old town to the tree: halves mirror about PLAZA.x. The walls of today's town are x0..x1 and y0..y1. */
export const CITY = { w: 3400, x0: -730, x1: 4130, y0: 250, y1: 3450 }
export const PLAZA = { x: 1700, y: 1250, r: 470 }
type At = { x: number; y: number }
/** `low` things stop feet but let snowballs over. */
export type Wall = ({ t: 'c'; r: number } | { t: 'r'; w: number; h: number }) & At & { low?: boolean; k: 'tree' | 'fort' | 'house' | 'stall' | 'gift' | 'lamp' | 'palm' | 'mound' | 'fountain' | 'stream' | 'rail' | 'cart' | 'fire' | 'sled' | 'bricks' | 'giant' }
const M = CITY.w, both = (l: Wall[]): Wall[] => l.flatMap(o => [o, { ...o, x: M - o.x }])
export const STREAM = { y: 1860, h: 140 }, BRIDGE = { x: 1700, w: 230 }, FORDS = [-330, 650, M - 650, M + 330], FORD_W = 270
/** The skating pond in the south: bare ice, nothing to hold on to. */
export const POND = { x: PLAZA.x, y: 2965, rx: 430, ry: 300 }
const streamParts = (): Wall[] => { const holes = [...FORDS.map(f => [f, FORD_W]), [BRIDGE.x, BRIDGE.w]].sort((a, b) => a[0] - b[0]).map(([x, w]) => [x - w / 2, x + w / 2]), out: Wall[] = [], end = CITY.x1 + 70; let a = CITY.x0 - 70; for (const [l, r] of [...holes, [end, end]]) { out.push({ t: 'r', k: 'stream', low: true, x: (a + l) / 2, y: STREAM.y, w: l - a, h: STREAM.h }); a = r } return out }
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
  { t: 'c', k: 'fountain', x: 1700, y: 2240, r: 92 },
  // the new quarters, east and west alike: a row of houses, a snow-brick yard, a corner coffee stall
  ...both([
    { t: 'r', k: 'house', x: -420, y: 640, w: 320, h: 230 }, { t: 'r', k: 'house', x: -10, y: 690, w: 230, h: 170 }, { t: 'r', k: 'house', x: -260, y: 1110, w: 300, h: 180 }, { t: 'r', k: 'stall', x: -545, y: 1430, w: 200, h: 96 },
    { t: 'r', k: 'bricks', x: -70, y: 1385, w: 210, h: 34 }, { t: 'r', k: 'bricks', x: 18, y: 1480, w: 34, h: 156 }, { t: 'c', k: 'fort', x: -330, y: 1620, r: 58 }, { t: 'c', k: 'mound', x: -620, y: 930, r: 50 }, { t: 'c', k: 'gift', x: -80, y: 940, r: 46 },
    { t: 'c', k: 'fire', x: -400, y: 1330, r: 26, low: true }, { t: 'c', k: 'lamp', x: -180, y: 860, r: 17 }, { t: 'c', k: 'lamp', x: -600, y: 1650, r: 17 }, { t: 'c', k: 'lamp', x: 110, y: 1690, r: 17 }, { t: 'c', k: 'sled', x: -560, y: 1190, r: 38, low: true },
    // across the stream
    { t: 'r', k: 'bricks', x: -420, y: 2200, w: 240, h: 34 }, { t: 'r', k: 'bricks', x: -120, y: 2380, w: 34, h: 200 }, { t: 'c', k: 'mound', x: -600, y: 2420, r: 52 }, { t: 'c', k: 'cart', x: -330, y: 2560, r: 48 }, { t: 'c', k: 'lamp', x: -120, y: 2090, r: 17 },
    // round the pond
    { t: 'c', k: 'lamp', x: 1190, y: 2700, r: 17 }, { t: 'c', k: 'lamp', x: 1190, y: 3230, r: 17 }, { t: 'c', k: 'fort', x: 1010, y: 2965, r: 60 }, { t: 'r', k: 'bricks', x: 1330, y: 2590, w: 220, h: 34 }, { t: 'c', k: 'sled', x: 1300, y: 3350, r: 38, low: true }, { t: 'c', k: 'fire', x: 800, y: 3260, r: 26, low: true }
  ]),
  // the orchard, south-west: palms in rows, and the biggest snowman of the city
  ...([[560, 2640], [780, 2790], [120, 2720], [60, 3010], [610, 3060], [330, 3330], [700, 3360], [-240, 2890], [-470, 3060], [-250, 3290], [-600, 2760], [-610, 3340]] as const).map(([x, y]): Wall => ({ t: 'c', k: 'palm', x, y, r: 30 })),
  { t: 'c', k: 'giant', x: 330, y: 2940, r: 96 },
  // the khan, south-east: an old caravan yard, open on three sides, stalls inside
  { t: 'r', k: 'house', x: 2700, y: 2800, w: 340, h: 180 }, { t: 'r', k: 'house', x: 3290, y: 2800, w: 340, h: 180 }, { t: 'r', k: 'bricks', x: 2500, y: 3120, w: 34, h: 250 }, { t: 'r', k: 'bricks', x: 3500, y: 3120, w: 34, h: 250 }, { t: 'r', k: 'stall', x: 2720, y: 3300, w: 200, h: 92 }, { t: 'r', k: 'stall', x: 3270, y: 3300, w: 200, h: 92 },
  { t: 'c', k: 'fire', x: 2995, y: 3080, r: 26, low: true }, { t: 'c', k: 'cart', x: 2995, y: 2660, r: 48 }, { t: 'r', k: 'stall', x: 3870, y: 2790, w: 200, h: 92 }, { t: 'c', k: 'fort', x: 3800, y: 3130, r: 58 }, { t: 'c', k: 'mound', x: 3960, y: 3340, r: 50 }, { t: 'c', k: 'lamp', x: 2995, y: 2880, r: 17 }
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
/** Room for a body of this size to stand. */
export const free = (x: number, y: number, r: number) => { const p = { x, y }; settle(p, r); return Math.abs(p.x - x) + Math.abs(p.y - y) < 0.5 }
/** Nothing solid between two points: used for aiming help and for placing ice. */
export const clear = (a: At, b: At, r = 10) => { const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(d / 28); for (let i = 1; i < n; i++) if (blocks(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, r)) return false; return true }
/** The fords and the pond are bare ice: feet slide there. The bridge is not. */
export const icy = (x: number, y: number) => (Math.abs(y - STREAM.y) < STREAM.h / 2 && Math.abs(x - BRIDGE.x) > BRIDGE.w / 2) || ((x - POND.x) / POND.rx) ** 2 + ((y - POND.y) / POND.ry) ** 2 < 1
/** Height of the little bridge under your feet. Only for the eye. */
export const lift = (x: number, y: number) => { const v = Math.abs(y - STREAM.y) / (STREAM.h / 2 + 70); return Math.abs(x - BRIDGE.x) < BRIDGE.w / 2 + 20 && v < 1 ? 30 * Math.cos((v * Math.PI) / 2) : 0 }
export type Place = 'plaza' | 'bridge' | 'alleys' | 'palms' | 'market' | 'river' | 'north' | 'west' | 'east' | 'pond' | 'orchard' | 'khan'
export const placeOf = (x: number, y: number): Place => {
  if (Math.hypot(x - PLAZA.x, y - PLAZA.y) < PLAZA.r) return 'plaza'
  if (Math.abs(y - STREAM.y) < 130) return Math.abs(x - BRIDGE.x) < 200 ? 'bridge' : 'river'
  if (y > 2560) return Math.abs(x - POND.x) < 560 ? 'pond' : x < POND.x ? 'orchard' : 'khan'
  if (y > STREAM.y) return x < BRIDGE.x ? 'palms' : 'market'
  return x < 130 ? 'west' : x > CITY.w - 130 ? 'east' : Math.abs(x - PLAZA.x) < 380 ? 'north' : 'alleys'
}
