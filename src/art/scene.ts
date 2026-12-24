import type { Scene, Item, Man, Tree } from '../../shared/scene'
import { W, H, BLEED, SQUARE } from '../../shared/scene'
import { DEFS, G } from './paint'
import { man } from './man'
import { edge, slots, tree } from './tree'
import { snowfall } from './sky'
import { item, base, shade } from './items'
import { frameArt, photoSvg } from './photo'
import { photo } from '../photos'

export const treeAt = (t: Tree) => ({ x: t.x * W, y: t.y * H, s: t.s })
/** The tree's snap points in normalised scene coordinates. */
export const slotPts = (t: Tree): [number, number][] => slots(t.shape).map(([x, y]) => [t.x + (x * t.s) / W, t.y + (y * t.s) / H])
/** Is this scene point over the boughs? Decides whether an ornament travels with the tree. */
export const onTree = (t: Tree, x: number, y: number) => { const lo = edge(t.shape, 1.02), hi = edge(t.shape, 0), ly = ((y - t.y) * H) / t.s; if (ly > lo.y + 60 || ly < hi.y - 60) return false; const e = edge(t.shape, Math.min(1, Math.max(0, (ly - hi.y) / (lo.y - hi.y)))); return Math.abs(((x - t.x) * W) / t.s - e.cx) < e.hw * 1.12 + 30 }
/** Carry hung ornaments along when the tree moves or changes size. */
export const follow = (items: Item[], a: Tree, b: Tree) => (a.x === b.x && a.y === b.y && a.s === b.s ? items : items.map(i => (i.t ? { ...i, x: b.x + ((i.x - a.x) * b.s) / a.s, y: b.y + ((i.y - a.y) * b.s) / a.s, s: Math.min(3, Math.max(0.25, (i.s * b.s) / a.s)) } : i)))
export const itemBody = (i: Item) => shade(i.k) + (i.k === 'photo' ? photoSvg(photo(i.img), i.fr ?? 'ball', i.c) : item(i.k, 1, i.c))
export const itemArt = (i: Item) => G(itemBody(i), itemTransform(i))
export const itemTransform = (i: Item) => `translate(${(i.x * W).toFixed(1)} ${(i.y * H).toFixed(1)}) rotate(${i.r.toFixed(1)}) scale(${((i.f ? -1 : 1) * i.s * base(i.k)).toFixed(3)} ${(i.s * base(i.k)).toFixed(3)})`
export const manTransform = (m: Man) => `translate(${(m.x * W).toFixed(1)} ${(m.y * H).toFixed(1)}) scale(${m.s.toFixed(3)})`
export const treeTransform = (t: Tree) => `translate(${(t.x * W).toFixed(1)} ${(t.y * H).toFixed(1)}) scale(${t.s.toFixed(3)})`

/** Everything that sits on the painted backdrop (no text). Single source for PNG export and thumbnails. */
export const sceneArt = (s: Scene) => sceneLayers(s).map(l => (typeof l === 'string' ? l : '')).join('')
/** A picture to be drawn directly on the export canvas. Some browsers skip bitmaps nested inside an SVG image, so they never go through one. */
export type Pic = { src: string; clip: string; box: [number, number, number, number]; x: number; y: number; r: number; sx: number; sy: number }
export type Layer = string | Pic
export const sceneLayers = (s: Scene): Layer[] => {
  const out: Layer[] = [''], put = (a: string) => { const n = out.length - 1; if (typeof out[n] === 'string') out[n] += a; else out.push(a) }
  const hang = (i: Item) => {
    if (i.k !== 'photo') return put(itemArt(i))
    const f = frameArt(i.fr ?? 'ball', i.c), src = photo(i.img), t = itemTransform(i), k = i.s * base(i.k)
    put(G(shade(i.k) + f.back, t)); if (src) out.push({ src, clip: f.clip, box: f.box, x: i.x * W, y: i.y * H, r: i.r, sx: i.f ? -k : k, sy: k }); put(G(f.front, t))
  }
  const hung = s.mode === 'man' ? [] : s.items.filter(i => i.t), free = s.mode === 'man' ? s.items : s.items.filter(i => !i.t)
  put(snowfall(s.snow, true, s.bg) + (s.mode === 'man' ? '' : G(tree(s.tree), treeTransform(s.tree)))); hung.forEach(hang)
  if (s.mode !== 'tree') put(G(man(s.man), manTransform(s.man)))
  free.forEach(hang); put(snowfall(s.snow, false, s.bg))
  return out
}

export type GroupMan = { name: string; man: Man }
/** Places 2–6 snowmen in two gentle rows, back row first. */
export const groupSpots = (n: number): [number, number, number][] => {
  const LAY: Record<number, [number, number, number][]> = {
    1: [[540, 1500, 1]], 2: [[298, 1500, 0.8], [782, 1510, 0.8]], 3: [[540, 1360, 0.68], [252, 1556, 0.68], [828, 1562, 0.68]],
    4: [[330, 1376, 0.55], [752, 1370, 0.55], [212, 1604, 0.57], [866, 1610, 0.57]].map(p => p as [number, number, number]),
    5: [[330, 1360, 0.5], [750, 1356, 0.5], [178, 1600, 0.52], [540, 1626, 0.54], [902, 1600, 0.52]], 6: [[210, 1350, 0.48], [540, 1330, 0.48], [870, 1350, 0.48], [190, 1610, 0.5], [540, 1634, 0.52], [890, 1610, 0.5]]
  }
  return LAY[Math.min(6, Math.max(1, n))]
}
export const groupArt = (men: GroupMan[]) => {
  const lay = groupSpots(men.length)
  return snowfall('light', true) + men.slice(0, 6).map((m, i) => G(man(m.man), `translate(${lay[i][0]} ${lay[i][1]}) scale(${lay[i][2]})`)).join('') + snowfall('light', false)
}

export const wrapSvg = (art: string, shape: 'story' | 'square', px = W) => {
  const v = shape === 'story' ? { x: 0, y: 0, w: W, h: H } : SQUARE
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${Math.round((px * v.h) / v.w)}" viewBox="${v.x} ${v.y} ${v.w} ${v.h}"><defs>${DEFS}</defs>${art}</svg>`
}
export { BLEED }
