import { cityPlot } from './city'
import { both, HUB, Land, type MapId, type Plot, type Wall, type Way, type Zone } from './land'
export type { MapId } from './land'
/** The list may only grow at its end: votes and pages remember these names. */
export const MAPS: MapId[] = ['city', 'school', 'eid', 'snowy']
const c = (k: Wall['k'], x: number, y: number, r: number, low = false): Wall => ({ t: 'c', k, x, y, r, ...(low ? { low } : {}) })
const r = (k: Wall['k'], x: number, y: number, w: number, h: number, low = false): Wall => ({ t: 'r', k, x, y, w, h, ...(low ? { low } : {}) })
const tree = c('tree', HUB.x, HUB.y, 126), M = HUB.x * 2, near = (x: number, y: number, d: number) => Math.hypot(x - HUB.x, y - HUB.y) < d
const mirror = (w: Way[]): Way[] => w.flatMap(([p, q]) => [[p, q], [p.map(([x, y]) => [M - x, y] as [number, number]), q]] as Way[])

// ---------- مدرسة السادس: a yard, a long corridor of pillars, two classrooms with desks and a stove ----------
export const ROOM = { x: 680, y: 1110, w: 900, h: 700, wall: 34 }
const school: Plot = {
  id: 'school', x0: 60, x1: 3340, y0: 260, y1: 2360,
  walls: [tree,
    ...both([
      // the corridor
      ...[170, 390, 610, 830, 1050, 1270].map(x => c('pillar', x, 510, 22)),
      // one classroom: doors north, south and towards the yard
      r('wall', 395, 760, 330, 34), r('wall', 935, 760, 390, 34), r('wall', 435, 1460, 410, 34), r('wall', 975, 1460, 310, 34), r('wall', 247, 890, 34, 260), r('wall', 247, 1330, 34, 260), r('wall', 1113, 885, 34, 250), r('wall', 1113, 1330, 34, 260),
      ...[410, 660, 910].flatMap(x => [960, 1130, 1300].map(y => r('desk', x, y, 130, 70, true))), c('heater', 330, 850, 26, true),
      // the yard
      c('books', 1385, 1065, 60), c('books', 1385, 1450, 60), c('bell', 1450, 690, 26), r('taps', 330, 1700, 250, 46), r('bus', 480, 2060, 340, 140), c('hoop', 1130, 2190, 18), r('bricks', 1190, 1850, 220, 34), r('bricks', 930, 1700, 34, 190), c('books', 1420, 2060, 54), c('mound', 840, 2230, 52), c('palm', 160, 1960, 30), c('palm', 160, 2270, 30), c('lamp', 1300, 860, 17), c('lamp', 1330, 1690, 17), c('lamp', 700, 1600, 17), c('lamp', 1000, 2300, 17)
    ]),
    r('canteen', HUB.x, 2210, 300, 110)],
  zones: [{ k: 'tile', t: 'r', x: HUB.x, y: 385, w: 3280, h: 250 }, ...both<Zone>([{ k: 'warm', t: 'e', x: 330, y: 850, rx: 150, ry: 130 }])], ways: [],
  spawns: [[535, 1215], [1160, 395], [1260, 2170], [M - 535, 1215], [M - 1160, 395], [M - 1260, 2170]].map(([x, y]) => ({ x, y })),
  place: (x, y) => { const u = x > HUB.x ? M - x : x; if (y < 540) return 'corridor'; if (Math.abs(u - ROOM.x) < 450 && Math.abs(y - ROOM.y) < 350) return x < HUB.x ? 'class1' : 'class2'; if (near(x, y, 470)) return 'flag'; return y > 1980 && Math.abs(x - HUB.x) < 420 ? 'canteen' : 'yard' }
}

// ---------- مدينة العيد: a ring of ice round the tree, two brass trays that turn, stalls and an arch of lights ----------
export const RINK = { rx: 640, ry: 470, isle: 215, gate: 0.2 }, TRAY = { x: 520, y: 1700, r: 235, w: 0.62 }
/** Low red-and-white boards round the ice, open in eight places. */
const boards = (): Wall[] => { const out: Wall[] = []; for (let i = 0; i < 96; i++) { const a = ((i + 0.5) / 96) * Math.PI * 2, g = Math.abs(((a + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8); if (g < RINK.gate) continue; out.push(c('curb', Math.round(HUB.x + Math.cos(a) * (RINK.rx + 30)), Math.round(HUB.y + Math.sin(a) * (RINK.ry + 30)), 20, true)) } return out }
const eid: Plot = {
  id: 'eid', x0: 40, x1: 3360, y0: 260, y1: 2440,
  walls: [tree, ...boards(),
    ...both([
      c('glass', TRAY.x, TRAY.y, 66), c('arch', 1490, 420, 30), r('stall', 510, 450, 180, 92), r('stall', 840, 420, 180, 92), r('stall', 180, 760, 180, 92), r('stall', 1370, 1950, 180, 92), r('stall', 1130, 2290, 180, 92), r('stall', 300, 2230, 180, 92), r('stall', 680, 2210, 180, 92),
      c('candy', 340, 1010, 46), c('gift', 800, 960, 50), c('fort', 830, 1450, 58), c('gift', 1050, 1960, 46), c('candy', 1240, 700, 46), c('mound', 170, 1290, 50), c('lamp', 700, 760, 17), c('lamp', 930, 1720, 17), c('lamp', 230, 1920, 17), c('lamp', 1500, 2270, 17), c('fire', 1010, 560, 26, true), c('fire', 420, 1330, 26, true), c('sled', 820, 2010, 38, true)
    ]),
    c('fountain', HUB.x, 2130, 92)],
  zones: [{ k: 'pack', t: 'e', x: HUB.x, y: HUB.y, rx: RINK.isle, ry: RINK.isle * 0.86 }, { k: 'ice', t: 'e', x: HUB.x, y: HUB.y, rx: RINK.rx, ry: RINK.ry }, { k: 'spin', t: 'e', x: TRAY.x, y: TRAY.y, rx: TRAY.r, ry: TRAY.r, ax: TRAY.w }, { k: 'spin', t: 'e', x: M - TRAY.x, y: TRAY.y, rx: TRAY.r, ry: TRAY.r, ax: -TRAY.w }], ways: [],
  spawns: [[620, 1200], [1180, 390], [1250, 2110], [M - 620, 1200], [M - 1180, 390], [M - 1250, 2110]].map(([x, y]) => ({ x, y })),
  lift: (x, y) => { for (const q of [TRAY.x, M - TRAY.x]) { const d = Math.hypot(x - q, y - TRAY.y); if (d < TRAY.r + 24) return 15 * clamp01((TRAY.r + 24 - d) / 24) } return 0 },
  place: (x, y) => { if (((x - HUB.x) / 700) ** 2 + ((y - HUB.y) / 530) ** 2 < 1) return 'rink'; if (Math.min(Math.hypot(x - TRAY.x, y - TRAY.y), Math.hypot(M - x - TRAY.x, y - TRAY.y)) < TRAY.r + 60) return 'tray'; return y < 640 && Math.abs(x - HUB.x) < 420 ? 'arch' : y > 1850 ? 'stalls' : 'eidst' }
}
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

// ---------- جبل الثلج: deep snow, trodden paths, two caves, chutes that carry you down to the tree ----------
export const CAVE = { x: 760, y: 1250, w: 460, gap: 164, h: 116 }, CHUTES = [{ x: 1235, y: 800, w: 128, h: 400, ay: 430 }, { x: 1235, y: 1760, w: 128, h: 380, ay: -430 }]
const snowy: Plot = {
  id: 'snowy', x0: 40, x1: 3360, y0: 260, y1: 2500, deep: true,
  walls: [tree,
    ...both([
      r('cliff', CAVE.x, CAVE.y - (CAVE.gap + CAVE.h) / 2, CAVE.w, CAVE.h), r('cliff', CAVE.x, CAVE.y + (CAVE.gap + CAVE.h) / 2, CAVE.w, CAVE.h),
      r('lion', 860, 760, 200, 96), r('camel', 900, 1790, 180, 88), r('cabin', 330, 700, 250, 170), c('fire', 520, 860, 26, true), c('fire', 470, 1990, 26, true), r('cabin', 270, 1830, 230, 160),
      c('rock', 1090, 640, 58), c('rock', 1420, 900, 46), c('rock', 1080, 1900, 58), c('rock', 1420, 1640, 46), c('rock', 1450, 480, 66), c('rock', 170, 1100, 62), c('rock', 180, 1420, 54), c('rock', 660, 2270, 62), c('rock', 1420, 2130, 60), c('fort', 1190, 1130, 54), c('mound', 1190, 1390, 48),
      ...([[620, 330], [980, 350], [1230, 390], [130, 480], [560, 560], [120, 900], [1020, 930], [420, 1050], [400, 1480], [1040, 1600], [640, 1640], [130, 1620], [760, 2060], [130, 2130], [350, 2380], [980, 2130], [900, 2400], [1240, 2320], [1580, 2380], [1560, 640]] as const).map(([x, y]) => c('pine', x, y, 26))
    ]),
    c('giant', HUB.x, 2210, 96)],
  zones: [{ k: 'pack', t: 'e', x: HUB.x, y: HUB.y, rx: 390, ry: 330 }, ...both<Zone>([...CHUTES.map(q => ({ k: 'chute' as const, t: 'r' as const, ...q })), { k: 'pack', t: 'r', x: CAVE.x, y: CAVE.y, w: CAVE.w + 60, h: CAVE.gap }, { k: 'warm', t: 'e', x: 520, y: 860, rx: 140, ry: 120 }, { k: 'warm', t: 'e', x: 470, y: 1990, rx: 140, ry: 120 }])],
  ways: [...mirror([
    [[[290, 1250], [470, 1250], [1060, 1250], [1340, 1250]], 150],
    [[[290, 1250], [300, 1020], [470, 940], [640, 860], [700, 640], [740, 480], [980, 470], [1235, 560], [1235, 620]], 140],
    [[[290, 1250], [300, 1560], [470, 1700], [620, 1880], [740, 1960], [960, 1960], [1180, 2060], [1235, 1980]], 140],
    [[[740, 480], [560, 420], [300, 520]], 120], [[[740, 1960], [560, 2120], [540, 2300]], 120],
    [[[700, 700], [900, 880], [1060, 1040], [1320, 1130]], 120], [[[740, 1880], [820, 1680], [1040, 1470], [1330, 1370]], 120], [[[1235, 560], [1500, 340], [1700, 340]], 130], [[[1180, 2060], [1400, 2260], [1500, 2060], [1700, 2050]], 130]
  ]), [[[1700, 340], [1700, 700], [1700, 950]], 140], [[[1700, 1550], [1700, 1800], [1700, 2050]], 140]],
  spawns: [[330, 1250], [1000, 474], [960, 1965], [M - 330, 1250], [M - 1000, 474], [M - 960, 1965]].map(([x, y]) => ({ x, y })),
  place: (x, y) => { const u = x > HUB.x ? M - x : x; if (near(x, y, 400)) return 'glade'; if (Math.abs(u - CAVE.x) < CAVE.w / 2 && Math.abs(y - CAVE.y) < CAVE.gap / 2) return 'cave'; if (Math.abs(u - 1235) < 80 && (Math.abs(y - 800) < 210 || Math.abs(y - 1760) < 200)) return 'chute'; return u < 560 && (y < 960 || y > 1740) ? 'cabins' : 'woods' }
}

const made = new Map<MapId, Land>(), PLOTS: Record<MapId, Plot> = { city: cityPlot, school, eid, snowy }
export const isMap = (v: unknown): v is MapId => typeof v === 'string' && (MAPS as string[]).includes(v)
export const landOf = (id: MapId): Land => { let l = made.get(id); if (!l) made.set(id, (l = new Land(PLOTS[id]))); return l }
