import type { Scene, Item, Man, Tree } from '../../shared/scene'
import { W, H, BLEED, SQUARE } from '../../shared/scene'
import { DEFS, G } from './paint'
import { FIR_DEFS } from './firs'
import { bodyOf, girth, manBox } from './body'
import { edge, SHAPE, slots, TK, tree, treeRing } from './tree'
import { angleAt, depthOf, reach, wrapDeg } from './spin'
import { snowfall } from './sky'
import { item, base, shade } from './items'
import { frameArt, photoSvg } from './photo'
import { photo } from '../photos'

export const treeAt = (t: Tree) => ({ x: t.x * W, y: t.y * H, s: t.s })
// ---------- turning ----------
// A pinned decoration remembers its angle and height. Its stored x is where it would sit with the subject facing front.
/** Seen slightly from above, the far side of the tree rides a little higher. */
const LIFT = 0.1
/** A decoration as it appears right now: x and y on the picture, z towards us (1 front, -1 back). */
export type Seen = Item & { z: number }
const treeSpot = (t: Tree, a: number, ly: number) => { const R = treeRing(t.shape, ly, t.a), f = a + t.a; return { x: t.x + ((R.cx + R.r * reach(f, TK)) * t.s) / W, y: t.y + ((ly + LIFT * R.r * (depthOf(f) - 1)) * t.s) / H, z: depthOf(f) } }
const manSpot = (m: Man, a: number, ly: number) => { const B = bodyOf(m), k = B.k * m.s, g = girth(B, ly), f = a + m.a; return { x: m.x + ((g.x + g.r * 0.97 * reach(f)) * k) / W, y: m.y + (ly * k) / H, z: depthOf(f) } }
const treeLy = (t: Tree, y: number) => ((y - t.y) * H) / t.s
export const manLy = (m: Man, y: number) => ((y - m.y) * H) / (bodyOf(m).k * m.s)
/** Angle of a pinned item, worked out from its place when an older draft has none. */
export const angleOf = (i: Item, s: Pick<Scene, 'tree' | 'man'>) => {
  if (i.a !== undefined) return i.a
  if (i.t) { const R = treeRing(s.tree.shape, treeLy(s.tree, i.y)); return angleAt((((i.x - s.tree.x) * W) / s.tree.s - R.cx) / R.r, TK) }
  const B = bodyOf(s.man), g = girth(B, manLy(s.man, i.y)); return angleAt((((i.x - s.man.x) * W) / (B.k * s.man.s) - g.x) / Math.max(1, g.r * 0.97))
}
export const see = (i: Item, s: Pick<Scene, 'tree' | 'man' | 'mode'>): Seen => {
  if (i.t && s.mode !== 'man') return { ...i, ...treeSpot(s.tree, angleOf(i, s), treeLy(s.tree, i.y)) }
  if (i.m && s.mode !== 'tree') return { ...i, ...manSpot(s.man, angleOf(i, s), manLy(s.man, i.y)) }
  return { ...i, z: 1 }
}
/** Is this point over the snowman himself (not his arms)? */
export const onMan = (m: Man, x: number, y: number) => { const B = bodyOf(m), ly = manLy(m, y), g = girth(B, ly); return ly < 0 && g.r > 0 && Math.abs(((x - m.x) * W) / (B.k * m.s) - g.x) < g.r * 0.99 }
/** Drop a decoration at a point on the picture: onto the snowman, onto the tree, or loose in the scene. Returns what to store. */
export const pin = (s: Pick<Scene, 'tree' | 'man' | 'mode'>, x: number, y: number, loose = false): Partial<Item> & { x: number; y: number } => {
  if (!loose && s.mode !== 'tree' && onMan(s.man, x, y)) {
    const m = s.man, B = bodyOf(m), ly = manLy(m, y), g = girth(B, ly), a = wrapDeg(angleAt((((x - m.x) * W) / (B.k * m.s) - g.x) / (g.r * 0.97)) - m.a)
    return { t: undefined, m: true, a, x: manSpot({ ...m, a: 0 }, a, ly).x, y }
  }
  if (!loose && s.mode !== 'man' && onTree(s.tree, x, y)) {
    const t = s.tree; let ly = treeLy(t, y), a = 0
    // the far side sits a touch higher, so solve height and angle together
    for (let n = 0; n < 3; n++) { const R = treeRing(t.shape, ly, t.a), f = angleAt((((x - t.x) * W) / t.s - R.cx) / R.r, TK); a = f; ly = treeLy(t, y) - LIFT * R.r * (depthOf(f) - 1) }
    a = wrapDeg(a - t.a); const o = treeSpot({ ...t, a: 0 }, a, ly)
    return { m: undefined, t: true, a, x: o.x, y: t.y + (ly * t.s) / H }
  }
  return { t: undefined, m: undefined, a: undefined, x, y }
}
/** Every snap point round the tree, as stored values plus how it looks from here. */
export const ring = (t: Tree) => slots(t.shape).map(([a, ly]) => { const o = treeSpot({ ...t, a: 0 }, a, ly), v = treeSpot(t, a, ly); return { a, x: o.x, y: t.y + (ly * t.s) / H, vx: v.x, vy: v.y, z: v.z } })
/** Snap points on the side facing us, in scene coordinates. */
export const slotPts = (t: Tree): [number, number][] => ring(t).filter(p => p.z > 0.3).map(p => [p.vx, p.vy])
/** Is this scene point over the boughs? Decides whether an ornament travels with the tree. */
export const onTree = (t: Tree, x: number, y: number) => { const lo = edge(t.shape, 1.02), hi = edge(t.shape, 0), ly = treeLy(t, y); if (ly > lo.y + 60 || ly < hi.y - 60) return false; const e = edge(t.shape, Math.min(1, Math.max(0, (ly - hi.y) / (lo.y - hi.y))), t.a); return Math.abs(((x - t.x) * W) / t.s - e.cx) < e.hw * 1.02 + 18 }
/** Carry hung ornaments along when the tree moves or changes size. */
export const follow = (items: Item[], a: Tree, b: Tree) => (a.x === b.x && a.y === b.y && a.s === b.s ? items : items.map(i => (i.t ? { ...i, x: b.x + ((i.x - a.x) * b.s) / a.s, y: b.y + ((i.y - a.y) * b.s) / a.s, s: Math.min(3, Math.max(0.25, (i.s * b.s) / a.s)) } : i)))
/** The same for pins on the snowman, also when his build changes. */
export const followMan = (items: Item[], a: Man, b: Man) => {
  if (a.x === b.x && a.y === b.y && a.s === b.s && a.body === b.body && a.w === b.w && a.h === b.h && a.hd === b.hd && a.balls.join() === b.balls.join()) return items
  const top = (m: Man) => { const B = bodyOf(m); return B.head[1] - B.head[3] }, k = top(b) / top(a), Z = b.s / a.s
  return items.map(i => { if (!i.m) return i; const an = angleOf(i, { man: a, tree: {} as Tree }), ly = manLy(a, i.y) * k, o = manSpot({ ...b, a: 0 }, an, ly); return { ...i, a: an, x: o.x, y: o.y, s: Math.min(4, Math.max(0.08, i.s * Z)) } })
}
export const itemBody = (i: Item) => shade(i.k) + (i.k === 'photo' ? photoSvg(photo(i.img), i.fr ?? 'ball', i.c) : item(i.k, 1, i.c))
export const itemArt = (i: Item) => G(itemBody(i), itemTransform(i))
export const itemTransform = (i: Item) => `translate(${(i.x * W).toFixed(1)} ${(i.y * H).toFixed(1)}) rotate(${i.r.toFixed(1)}) scale(${((i.f ? -1 : 1) * i.s * base(i.k)).toFixed(3)} ${(i.s * base(i.k)).toFixed(3)})`
export const manTransform = (m: Man) => `translate(${(m.x * W).toFixed(1)} ${(m.y * H).toFixed(1)}) scale(${m.s.toFixed(3)})`
export const treeTransform = (t: Tree) => `translate(${(t.x * W).toFixed(1)} ${(t.y * H).toFixed(1)}) scale(${t.s.toFixed(3)})`

/** Everything that sits on the painted backdrop (no text). Single source for PNG export and thumbnails. */
export const sceneArt = (s: Scene) => sceneLayers(s).map(l => (typeof l === 'string' ? l : '')).join('')
/** A picture to be drawn directly on the export canvas. Some browsers skip bitmaps nested inside an SVG image, so they never go through one. */
export type Pic = { src: string; clip: string; box: [number, number, number, number]; x: number; y: number; r: number; sx: number; sy: number }
/** The snowman is a solid, not a drawing: whoever paints the card asks for his picture at the size it needs. */
export type Figure = { man: Man }
export type Layer = string | Pic | Figure
export const sceneLayers = (s: Scene): Layer[] => {
  const out: Layer[] = [''], put = (a: string) => { const n = out.length - 1; if (typeof out[n] === 'string') out[n] += a; else out.push(a) }
  const hang = (i: Item) => {
    if (i.k !== 'photo') return put(itemArt(i))
    const f = frameArt(i.fr ?? 'ball', i.c), src = photo(i.img), t = itemTransform(i), k = i.s * base(i.k)
    put(G(shade(i.k) + f.back, t)); if (src) out.push({ src, clip: f.clip, box: f.box, x: i.x * W, y: i.y * H, r: i.r, sx: i.f ? -k : k, sy: k }); put(G(f.front, t))
  }
  const L = layers(s)
  put(snowfall(s.snow, true, s.bg)); L.behind.forEach(hang); L.treeBack.forEach(hang); if (s.mode !== 'man') put(G(tree(s.tree), treeTransform(s.tree))); L.treeFront.forEach(hang)
  L.manBack.forEach(hang); if (s.mode !== 'tree') out.push({ man: s.man }); L.manFront.forEach(hang)
  L.free.forEach(hang); put(snowfall(s.snow, false, s.bg))
  return out
}
/** Decorations sorted by what they hang behind or in front of, from where we are standing. The far side is left out once the body covers it. */
export const layers = (s: Scene) => {
  const all = s.items.filter(i => !i.h).map(i => see(i, s)), T = all.filter(i => i.t && s.mode !== 'man'), M = all.filter(i => i.m && !i.t && s.mode !== 'tree'), hid = -0.42
  return { treeBack: T.filter(i => i.z < 0 && i.z > hid), treeFront: T.filter(i => i.z >= 0), manBack: M.filter(i => i.z < 0 && i.z > hid), manFront: M.filter(i => i.z >= 0), ...((loose: Seen[]) => ({ behind: loose.filter(i => i.bk), free: loose.filter(i => !i.bk) }))(all.filter(i => !((i.t && s.mode !== 'man') || (i.m && s.mode !== 'tree')))) }
}

// ---------- the whole room in one place ----------
/** Places round the shared tree for one to six people: feet x, feet y, and the room each may fill (width, height). Nobody covers a face or a name. */
const CREW: [number, number, number, number][][] = [
  [[196, 1470, 400, 600]], [[218, 1450, 420, 560], [862, 1450, 420, 560]], [[172, 1230, 324, 440], [908, 1230, 324, 440], [540, 1560, 460, 380]], [[160, 1180, 304, 420], [920, 1180, 304, 420], [318, 1575, 430, 322], [762, 1575, 430, 322]],
  [[150, 1150, 290, 420], [930, 1150, 290, 420], [190, 1555, 352, 335], [540, 1575, 340, 350], [890, 1555, 352, 335]], [[150, 1140, 290, 420], [930, 1140, 290, 420], [142, 1545, 268, 335], [407, 1565, 262, 355], [673, 1565, 262, 355], [938, 1545, 268, 335]]
]
/** Everyone is scaled to fit his own place, so a tower of six balls and a wide little one both stand clear of their neighbours. */
export const crewStand = (men: Man[]): [number, number, number][] => { const P = CREW[Math.min(6, Math.max(1, men.length)) - 1]; return men.map((m, i) => { const [x, y, w, h] = P[i] ?? P[0], b = manBox(m); return [x, y, Math.min(0.72, h / Math.max(-b.bare, -b.top * (y > 1500 ? 1 : 0.84)), (w * 1.12) / (b.w * 2))] /* a tall hat in the front row must not reach the names behind it */ }) }
/** How wide a name card may be at this place. */
export const plateW = (n: number) => { const P = CREW[Math.min(6, Math.max(1, n)) - 1]; return Math.min(...P.map(p => p[2])) - 14 }
/** The name card stands in the snow at his feet. */
export const nameAt = (m: Man): [number, number] => [m.x * W, m.y * H + 34]
/** The smallest frame that holds the whole tree, everyone and their names. */
export const crewRect = (t: Tree, men: Man[]) => {
  const T = treeAt(t); let l = T.x - 330 * T.s, r = T.x + 330 * T.s, u = T.y - ((SHAPE[t.shape]?.h ?? 930) + 95) * T.s, d = T.y + 60
  for (const m of men) { const b = manBox(m), x = m.x * W, y = m.y * H, w = Math.max(b.w * m.s, 118); l = Math.min(l, x - w); r = Math.max(r, x + w); u = Math.min(u, y + b.top * m.s); d = Math.max(d, y + 74) }
  return { x: l - 12, y: u - 16, w: r - l + 24, h: d - u + 28 }
}
/** Pins on a snowman are stored for this pose, so they stay put when people come and go and everyone shuffles along. */
export const HOME_POSE = { x: 0.5, y: 0.775, s: 1 }
export const standAt = (m: Man, [x, y, s]: [number, number, number]): Man => ({ ...m, x: x / W, y: y / H, s })
export const pinsOut = (items: Item[], at: Man) => followMan(items, { ...at, ...HOME_POSE }, at)
export const pinsIn = (items: Item[], at: Man) => followMan(items, at, { ...at, ...HOME_POSE })
export type Pal = { id: string; name: string; man: Man; pins: Item[]; online: boolean }
/** Card art for a room: one tree, everyone round it, back row first. `pals` are already standing on their spots. */
export const crewLayers = (tree: Tree, items: Item[], pals: Pal[], bg: string): Layer[] => {
  const base0 = { v: 1, bg, snow: 'none', credit: true, text: {} } as unknown as Scene, all: Layer[] = [snowfall('light', true, bg)]
  all.push(...sceneLayers({ ...base0, mode: 'tree', tree, items: items.filter(i => i.t || i.bk) }))
  for (const p of [...pals].sort((a, b) => a.man.y - b.man.y)) all.push(...sceneLayers({ ...base0, mode: 'man', man: p.man, items: p.pins }))
  all.push(items.filter(i => !i.t && !i.m && !i.bk && !i.h).map(itemArt).join('') + snowfall('light', false, bg))
  return all
}

/** Shared paint, plus the fir sprites only for art that uses them. */
export const defsFor = (art: string) => DEFS + (art.includes('#fir_') ? FIR_DEFS : '')
export const wrapSvg = (art: string, shape: 'story' | 'square', px = W) => {
  const v = shape === 'story' ? { x: 0, y: 0, w: W, h: H } : SQUARE
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${Math.round((px * v.h) / v.w)}" viewBox="${v.x} ${v.y} ${v.w} ${v.h}"><defs>${defsFor(art)}</defs>${art}</svg>`
}
export { BLEED }
