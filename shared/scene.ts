import * as I from './ids'

/** Story canvas in scene units. All stored coordinates are normalised to it (0..1). */
export const W = 1080
export const H = 1920
/** Backgrounds are painted from -BLEED to W+BLEED so square crops and wide previews never show an edge. */
export const BLEED = 260
/** Square export window (scene units): 1480 × 1480, scaled to 1080 × 1080. */
export const SQUARE = { x: -200, y: 236, w: 1480, h: 1480 }
/** Instagram covers roughly these bands with its own UI. */
export const SAFE = { top: 250, bottom: 320, side: 64 }

export const LIMITS = { greet: 44, name: 22, cap: 70, items: 120, roomItems: 140, member: 16, photos: 10 }

export type Item = { id: string; k: string; x: number; y: number; s: number; r: number; f: boolean; c?: string; /** hung on the tree: moves with it and sits behind the snowman */ t?: boolean; /** person's own picture, kept on their device only */ img?: string; fr?: string; /** pinned on the snowman: turns and moves with him */ m?: boolean; /** where it sits round the tree or the snowman, degrees from the front */ a?: number }
export type Man = {
  body: string; eyes: string; mouth: string; nose: string; cheeks: string; hat: string; hatC: string; ears: string
  scarf: string; scarfC: string; glasses: string; arms: string; hands: string; buttons: string; extra: string; hold: string
  accent: string; outfit: string; outfitC: string; feet: string; x: number; y: number; s: number
  /** build: width and height of the body */ w: number; h: number
  /** per-piece [dx, dy, scale, degrees] in the piece's own space */ adj: Partial<Record<I.Adj, [number, number, number, number]>>
  /** which way he faces, degrees */ a: number
}
export type Tree = {
  shape: string; snow: number; density: number; lights: string; garland: string; garC: string; topper: string; stand: string; x: number; y: number; s: number; a: number
}
export type Txt = { greet: string; name: string; cap: string; font: string; color: string; size: number; align: string; x: number; y: number }
export type Mode = 'man' | 'tree' | 'both'
export type Scene = {
  v: 1; mode: Mode; bg: string; snow: string; credit: boolean; man: Man; tree: Tree; items: Item[]; text: Txt
}

const pick = (v: unknown, list: readonly string[], d: string) => (typeof v === 'string' && list.includes(v) ? v : d)
const num = (v: unknown, lo: number, hi: number, d: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})

/** Trim user text: drop control/bidi-override characters, collapse whitespace, cap by code points. */
export const cleanText = (v: unknown, max: number, trim = true) => {
  if (typeof v !== 'string') return ''
  let s = v.normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069\ufeff]/g, ' ').replace(/\s+/g, ' ')
  if (trim) s = s.trim()
  return [...s].slice(0, max).join('')
}

export const DEFAULT_MAN: Man = {
  body: 'round', eyes: 'spark', mouth: 'curve', nose: 'carrot', cheeks: 'rosy', hat: 'beanie', hatC: 'cran', ears: 'none',
  scarf: 'stripe', scarfC: 'cran', glasses: 'none', arms: 'wave', hands: 'twig', buttons: 'coal', extra: 'none', hold: 'none',
  accent: 'gold', outfit: 'none', outfitC: 'pine', feet: 'none', x: 0.5, y: 0.775, s: 1, w: 1, h: 1, adj: {}, a: 0
}
export const DEFAULT_TREE: Tree = {
  shape: 'classic', snow: 2, density: 1, lights: 'warm', garland: 'ribbon', garC: 'cran', topper: 'star', stand: 'bucket', x: 0.5, y: 0.802, s: 0.98, a: 0
}
/** Where the shared tree stands in a room, in the middle of everyone. */
export const ROOM_TREE = { x: 0.5, y: 0.678, s: 0.74 }
export const DEFAULT_TEXT: Txt = { greet: '', name: '', cap: '', font: 'marhey', color: 'cream', size: 1, align: 'center', x: 0.5, y: 0.165 }

const cleanAdj = (v: unknown): Man['adj'] => {
  const a = obj(v), out: Man['adj'] = {}
  for (const k of I.ADJ) { const q = a[k]; if (Array.isArray(q)) { const e: [number, number, number, number] = [num(q[0], -90, 90, 0), num(q[1], -90, 90, 0), num(q[2], 0.5, 1.9, 1), num(q[3], -180, 180, 0)]; if (e[0] || e[1] || e[2] !== 1 || e[3]) out[k] = e } }
  return out
}
export const cleanMan = (v: unknown, d: Man = DEFAULT_MAN): Man => {
  const m = obj(v)
  return {
    body: pick(m.body, I.BODIES, d.body), eyes: pick(m.eyes, I.EYES, d.eyes), mouth: pick(m.mouth, I.MOUTHS, d.mouth),
    nose: pick(m.nose, I.NOSES, d.nose), cheeks: pick(m.cheeks, I.CHEEKS, d.cheeks), hat: pick(m.hat, I.HATS, d.hat),
    hatC: pick(m.hatC, I.DYE_IDS, d.hatC), ears: pick(m.ears, I.EARS, d.ears), scarf: pick(m.scarf, I.SCARVES, d.scarf),
    scarfC: pick(m.scarfC, I.DYE_IDS, d.scarfC), glasses: pick(m.glasses, I.GLASSES, d.glasses), arms: pick(m.arms, I.ARMS, d.arms),
    hands: pick(m.hands, I.HANDS, d.hands), buttons: pick(m.buttons, I.BUTTONS, d.buttons), extra: pick(m.extra, I.EXTRAS, d.extra),
    hold: pick(m.hold, I.HOLDABLE, d.hold), accent: pick(m.accent, I.DYE_IDS, d.accent),
    outfit: pick(m.outfit, I.OUTFITS, d.outfit), outfitC: pick(m.outfitC, I.DYE_IDS, d.outfitC), feet: pick(m.feet, I.FEET, d.feet),
    x: num(m.x, 0.1, 0.9, d.x), y: num(m.y, 0.5, 0.92, d.y), s: num(m.s, 0.35, 1.4, d.s), w: num(m.w, 0.82, 1.22, d.w), h: num(m.h, 0.82, 1.22, d.h), adj: m.adj === undefined ? d.adj : cleanAdj(m.adj), a: num(m.a, -180, 180, d.a)
  }
}
export const cleanTree = (v: unknown, d: Tree = DEFAULT_TREE): Tree => {
  const t = obj(v)
  return {
    shape: pick(t.shape, I.TREES, d.shape), snow: Math.round(num(t.snow, 0, 3, d.snow)), density: Math.round(num(t.density, 0, 2, d.density)),
    lights: pick(t.lights, I.LIGHTS, d.lights), garland: pick(t.garland, I.GARLANDS, d.garland), garC: pick(t.garC, I.DYE_IDS, d.garC),
    topper: pick(t.topper, I.TOPPERS, d.topper), stand: pick(t.stand, I.STANDS, d.stand),
    x: num(t.x, 0.1, 0.9, d.x), y: num(t.y, 0.6, 0.95, d.y), s: num(t.s, 0.35, 1.2, d.s), a: num(t.a, -180, 180, d.a)
  }
}
/** `photos` is only true for local drafts: rooms never accept pictures. */
export const cleanItem = (v: unknown, photos = false): Item | null => {
  const i = obj(v)
  if (typeof i.id !== 'string' || !/^[\w-]{1,24}$/.test(i.id)) return null
  const pic = photos && i.k === 'photo' && typeof i.img === 'string' && /^[\w-]{4,24}$/.test(i.img)
  if (typeof i.k !== 'string' || !(pic || (I.ITEMS as readonly string[]).includes(i.k))) return null
  const it: Item = {
    id: i.id, k: i.k, x: num(i.x, -0.05, 1.05, 0.5), y: num(i.y, 0.02, 0.98, 0.5), s: num(i.s, 0.12, 3, 1), r: num(i.r, -180, 180, 0), f: i.f === true
  }
  if (i.t === true) it.t = true
  else if (i.m === true) it.m = true
  if ((it.t || it.m) && typeof i.a === 'number' && Number.isFinite(i.a)) it.a = num(i.a, -180, 180, 0)
  if (pic) { it.img = i.img as string; it.fr = pick(i.fr, I.FRAMES, 'ball') }
  if (typeof i.c === 'string' && (I.DYE_IDS as string[]).includes(i.c)) it.c = i.c
  return it
}
export const cleanItems = (v: unknown, max = LIMITS.items, photos = false): Item[] => {
  if (!Array.isArray(v)) return []
  const seen = new Set<string>()
  const out: Item[] = []
  for (const raw of v) {
    const it = cleanItem(raw, photos)
    if (it && !seen.has(it.id) && out.length < max) { seen.add(it.id); out.push(it) }
  }
  return out
}
export const cleanTxt = (v: unknown, d: Txt = DEFAULT_TEXT): Txt => {
  const t = obj(v)
  return {
    greet: cleanText(t.greet, LIMITS.greet, false), name: cleanText(t.name, LIMITS.name, false), cap: cleanText(t.cap, LIMITS.cap, false),
    font: pick(t.font, I.FONTS, d.font), color: pick(t.color, I.DYE_IDS, d.color), size: num(t.size, 0.7, 1.5, d.size),
    align: pick(t.align, I.ALIGNS, d.align), x: num(t.x, 0, 1, d.x), y: num(t.y, 0, 1, d.y)
  }
}
export const cleanScene = (v: unknown, mode: Mode): Scene => {
  const s = obj(v)
  return {
    v: 1, mode, bg: pick(s.bg, I.BGS, mode === 'tree' ? 'room' : 'shan'), snow: pick(s.snow, I.SNOWS, 'light'), credit: s.credit !== false,
    man: cleanMan(s.man), tree: cleanTree(s.tree), items: cleanItems(s.items, LIMITS.items, true), text: cleanTxt(s.text)
  }
}
