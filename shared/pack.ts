import * as I from './ids'
import { cleanScene, cleanText, DEFAULT_MAN, DEFAULT_TEXT, DEFAULT_TREE, LIMITS, type Item, type Man, type Mode, type Nudge, type Scene } from './scene'

/**
 * A whole design inside one link. Nothing is stored anywhere: the part after # never leaves the two phones, so it needs no server,
 * no account, and never expires. Positions in the lists of ids.ts are what gets written, so those lists may only grow at the end.
 */
export type Gift = { scene: Scene; /** who sends it, and to whom */ from: string; to: string; /** the snowman is meant to be the one who opens it */ you: boolean }

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
/** Letters that cost seven bits; anything else costs four times as much and still arrives. Only ever add at the end, up to 127. */
const ABC = [...' ابتثجحخدذرزسشصضطظعغفقكلمنهويىةءآأإؤئگچپڤ،؟!.:-0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ’\'"()&+/ـ']
const END = 'z', VERSION = 1

class Out {
  private a: number[] = []
  /** n bits of a whole number, highest first */
  put(v: number, n: number) { const q = Math.max(0, Math.min(2 ** n - 1, Math.round(v))); for (let i = n - 1; i >= 0; i--) this.a.push(Math.floor(q / 2 ** i) % 2) }
  bit(v: boolean) { this.a.push(v ? 1 : 0) }
  num(v: number, lo: number, step: number, n: number) { this.put((v - lo) / step, n) }
  text(s: string) { const l = [...s]; this.put(l.length, 7); for (const c of l) { const i = ABC.indexOf(c); if (i >= 0) this.put(i, 7); else { this.put(127, 7); this.put(c.codePointAt(0)!, 21) } } }
  /** Six bits to a letter, with twelve bits up front that tell a whole link from a damaged one. */
  end() { const s = check(this.a), a = [...Array.from({ length: 12 }, (_, i) => (s >> (11 - i)) & 1), ...this.a]; while (a.length % 6) a.push(0); let o = ''; for (let i = 0; i < a.length; i += 6) o += B64[a[i] * 32 + a[i + 1] * 16 + a[i + 2] * 8 + a[i + 3] * 4 + a[i + 4] * 2 + a[i + 5]]; return o + END }
}
/** The bits of the filling, without the padding, which is always zeros and adds nothing. */
const check = (a: number[]) => { let h = 5381; for (let i = 0; i < a.length; i++) if (a[i]) h = (Math.imul(h, 33) ^ (i + 1)) >>> 0; return (h ^ (h >>> 12) ^ (h >>> 24)) & 4095 }
class In {
  private a: number[] = []; private i = 0; ok: boolean
  constructor(s: string) {
    this.ok = s.length > 4 && s.endsWith(END); const w: number[] = []
    for (const c of s.slice(0, -1)) { const v = B64.indexOf(c); if (v < 0) { this.ok = false; return } for (let k = 5; k >= 0; k--) w.push((v >> k) & 1) }
    let h = 0; for (let k = 0; k < 12; k++) h = h * 2 + (w[k] ?? 0); this.a = w.slice(12); this.ok = this.ok && check(this.a) === h
  }
  get(n: number) { if (this.i + n > this.a.length) { this.ok = false; return 0 } let v = 0; for (let k = 0; k < n; k++) v = v * 2 + this.a[this.i++]; return v }
  bit() { return this.get(1) === 1 }
  num(lo: number, step: number, n: number) { return Math.round((lo + this.get(n) * step) * 10000) / 10000 }
  text() { const n = this.get(7); let s = ''; for (let k = 0; k < n && this.ok; k++) { const i = this.get(7); if (i < 127) s += ABC[i] ?? ''; else { const p = this.get(21); s += p > 31 && p <= 0x10ffff && !(p >= 0xd800 && p < 0xe000) ? String.fromCodePoint(p) : '' } } return s }
}

// ---------- what is written, and how finely ----------
const LISTS: [keyof Man, readonly string[]][] = [
  ['body', I.BODIES], ['eyes', I.EYES], ['mouth', I.MOUTHS], ['nose', I.NOSES], ['cheeks', I.CHEEKS], ['hat', I.HATS], ['hatC', I.DYE_IDS], ['ears', I.EARS], ['scarf', I.SCARVES], ['scarfC', I.DYE_IDS], ['glasses', I.GLASSES],
  ['arms', I.ARMS], ['hands', I.HANDS], ['buttons', I.BUTTONS], ['extra', I.EXTRAS], ['hold', I.HOLDABLE], ['accent', I.DYE_IDS], ['outfit', I.OUTFITS], ['outfitC', I.DYE_IDS], ['feet', I.FEET]
]
const NATURAL = ['', ...I.DYE_IDS]
const MODES: Mode[] = ['man', 'tree', 'both']
const turn = (a: number) => ((Math.round(a) % 360) + 540) % 360 // -180…180 as 0…359
const unturn = (v: number) => (v === 0 ? 180 : v - 180)
const at = (l: readonly string[], v: string) => Math.max(0, l.indexOf(v))

const putMan = (o: Out, m: Man) => {
  for (const [k, l] of LISTS) { const same = m[k] === DEFAULT_MAN[k]; o.bit(!same); if (!same) o.put(at(l, m[k] as string), 6) }
  o.num(m.x, 0, 1 / 2000, 11); o.num(m.y, 0, 1 / 2000, 11); o.num(m.s, 0.35, 0.01, 7); o.put(turn(m.a), 9)
  const shaped = m.w !== 1 || m.h !== 1; o.bit(shaped); if (shaped) { o.num(m.w, 0.8, 0.01, 6); o.num(m.h, 0.8, 0.01, 6) }
  const own = m.balls.length > 0; o.bit(own); if (own) { o.put(m.balls.length, 3); m.balls.forEach((b, i) => { o.num(b, 0.35, 0.01, 7); o.num(m.tall[i] ?? 1, 0.6, 0.01, 7) }) } o.num(m.hd, 0.6, 0.01, 7)
  const dyed = !!(m.snowC || m.noseC || m.eyeC); o.bit(dyed); if (dyed) for (const c of [m.snowC, m.noseC, m.eyeC]) o.put(at(NATURAL, c), 5)
  o.bit(m.off.length > 0); if (m.off.length) { o.put(m.off.length, 5); m.off.forEach(k => o.put(at(I.ADJ, k), 5)) }
  const adj = I.ADJ.filter(k => m.adj[k]); o.put(adj.length, 5)
  for (const k of adj) { const n = m.adj[k]!; o.put(at(I.ADJ, k), 5); o.num(n[0], -204.8, 0.1, 12); o.num(n[1], -204.8, 0.1, 12); o.num(n[2], 0.3, 0.01, 9); o.put(turn(n[3]), 9); o.num(n[4], -204.8, 0.1, 12) }
}
const getMan = (q: In): Partial<Man> => {
  const m: Record<string, unknown> = {}
  for (const [k, l] of LISTS) m[k] = q.bit() ? l[q.get(6)] ?? DEFAULT_MAN[k] : DEFAULT_MAN[k]
  m.x = q.num(0, 1 / 2000, 11); m.y = q.num(0, 1 / 2000, 11); m.s = q.num(0.35, 0.01, 7); m.a = unturn(q.get(9))
  if (q.bit()) { m.w = q.num(0.8, 0.01, 6); m.h = q.num(0.8, 0.01, 6) }
  if (q.bit()) { const n = q.get(3), b: number[] = [], t: number[] = []; for (let i = 0; i < n; i++) { b.push(q.num(0.35, 0.01, 7)); t.push(q.num(0.6, 0.01, 7)) } m.balls = b; m.tall = t } m.hd = q.num(0.6, 0.01, 7)
  if (q.bit()) { m.snowC = NATURAL[q.get(5)] ?? ''; m.noseC = NATURAL[q.get(5)] ?? ''; m.eyeC = NATURAL[q.get(5)] ?? '' }
  if (q.bit()) { const n = q.get(5), off: string[] = []; for (let i = 0; i < n; i++) off.push(I.ADJ[q.get(5)] ?? ''); m.off = off }
  const n = q.get(5), adj: Record<string, Nudge> = {}
  for (let i = 0; i < n && q.ok; i++) { const k = I.ADJ[q.get(5)], v: Nudge = [q.num(-204.8, 0.1, 12), q.num(-204.8, 0.1, 12), q.num(0.3, 0.01, 9), unturn(q.get(9)), q.num(-204.8, 0.1, 12)]; if (k) adj[k] = v }
  m.adj = adj; return m as Partial<Man>
}
const PLACE = ['free', 'tree', 'man', 'behind'] as const
const putItem = (o: Out, i: Item) => {
  o.put(at(I.ITEMS, i.k), 8); o.num(i.x, -0.1, 1 / 1600, 11); o.num(i.y, 0, 1 / 2000, 11); o.num(i.s, 0.1, 0.0125, 8); o.put(turn(i.r), 9); o.bit(i.f); o.put(i.t ? 1 : i.m ? 2 : i.bk ? 3 : 0, 2)
  if (i.t || i.m) { o.bit(i.a !== undefined); if (i.a !== undefined) o.num(i.a, -204.8, 0.1, 12) } o.put(at(NATURAL, i.c ?? ''), 5)
}
const getItem = (q: In, n: number): Partial<Item> => {
  const i: Partial<Item> = { id: 'g' + n, k: I.ITEMS[q.get(8)] ?? '', x: q.num(-0.1, 1 / 1600, 11), y: q.num(0, 1 / 2000, 11), s: q.num(0.1, 0.0125, 8), r: unturn(q.get(9)), f: q.bit() }, p = PLACE[q.get(2)]
  if (p === 'tree') i.t = true; if (p === 'man') i.m = true; if (p === 'behind') i.bk = true
  if (i.t || i.m) { if (q.bit()) i.a = q.num(-204.8, 0.1, 12) }
  const c = NATURAL[q.get(5)]; if (c) i.c = c; return i
}

/** Pictures stay on the sender's phone, so they are left out, together with whatever is hidden or belongs to the other subject. */
export const packable = (s: Scene) => s.items.filter(i => i.k !== 'photo' && !i.h && !(s.mode === 'man' && i.t) && !(s.mode === 'tree' && i.m))
export const pack = (g: Gift): string => {
  const s = g.scene, o = new Out(), items = packable(s).slice(-LIMITS.items), t = s.text
  o.put(VERSION, 4); o.put(MODES.indexOf(s.mode), 2); o.bit(g.you); o.text(cleanText(g.from, LIMITS.name, false)); o.text(cleanText(g.to, LIMITS.name, false))
  o.put(at(I.BGS, s.bg), 5); o.put(at(I.SNOWS, s.snow), 2); o.bit(s.credit)
  if (s.mode !== 'tree') putMan(o, s.man)
  if (s.mode !== 'man') { const T = s.tree; o.put(at(I.TREES, T.shape), 4); o.put(T.snow, 2); o.put(T.density, 2); o.put(at(I.LIGHTS, T.lights), 4); o.put(at(I.GARLANDS, T.garland), 4); o.put(at(I.DYE_IDS, T.garC), 5); o.put(at(I.TOPPERS, T.topper), 4); o.put(at(I.STANDS, T.stand), 4); o.num(T.x, 0, 1 / 2000, 11); o.num(T.y, 0, 1 / 2000, 11); o.num(T.s, 0.35, 0.01, 7); o.put(turn(T.a), 9) }
  o.put(items.length, 7); items.forEach(i => putItem(o, i))
  const said = !!(t.greet || t.name || t.cap); o.bit(said)
  if (said) { o.text(t.greet); o.text(t.name); o.text(t.cap); o.put(at(I.FONTS, t.font), 4); o.put(at(I.DYE_IDS, t.color), 5); o.num(t.size, 0.7, 0.01, 7); o.put(at(I.ALIGNS, t.align), 2); o.num(t.x, 0, 1 / 2000, 11); o.num(t.y, 0, 1 / 2000, 11) }
  return o.end()
}
/** null for anything that is not a whole, undamaged gift. What comes out has been through the same checks as a saved draft. */
export const unpack = (code: string): Gift | null => {
  if (code.length > 4000) return null
  const q = new In(code); if (!q.ok || q.get(4) !== VERSION) return null
  const mode = MODES[q.get(2)]; if (!mode) return null
  const you = q.bit(), from = q.text(), to = q.text(), raw: Record<string, unknown> = { bg: I.BGS[q.get(5)], snow: I.SNOWS[q.get(2)], credit: q.bit() }
  if (mode !== 'tree') raw.man = getMan(q)
  if (mode !== 'man') raw.tree = { shape: I.TREES[q.get(4)], snow: q.get(2), density: q.get(2), lights: I.LIGHTS[q.get(4)], garland: I.GARLANDS[q.get(4)], garC: I.DYE_IDS[q.get(5)], topper: I.TOPPERS[q.get(4)], stand: I.STANDS[q.get(4)], x: q.num(0, 1 / 2000, 11), y: q.num(0, 1 / 2000, 11), s: q.num(0.35, 0.01, 7), a: unturn(q.get(9)) }
  else raw.tree = DEFAULT_TREE
  const n = q.get(7), items: Partial<Item>[] = []; for (let i = 0; i < n && q.ok; i++) items.push(getItem(q, i)); raw.items = items
  raw.text = q.bit() ? { greet: q.text(), name: q.text(), cap: q.text(), font: I.FONTS[q.get(4)], color: I.DYE_IDS[q.get(5)], size: q.num(0.7, 0.01, 7), align: I.ALIGNS[q.get(2)], x: q.num(0, 1 / 2000, 11), y: q.num(0, 1 / 2000, 11) } : { ...DEFAULT_TEXT }
  if (!q.ok) return null
  return { scene: cleanScene(raw, mode), from: cleanText(from, LIMITS.name, false), to: cleanText(to, LIMITS.name, false), you }
}
