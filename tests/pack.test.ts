import { describe, expect, it } from 'vitest'
import * as I from '../shared/ids'
import { pack, packable, unpack } from '../shared/pack'
import { cleanScene, DEFAULT_MAN, LIMITS, type Mode, type Scene } from '../shared/scene'

let seed = 7
const r = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), any = <T,>(l: readonly T[]) => l[Math.floor(r() * l.length)], between = (a: number, b: number) => a + r() * (b - a)
/** A design nobody would make by hand: every field set to something. */
const wild = (mode: Mode, n = 12): Scene => cleanScene({
  bg: any(I.BGS), snow: any(I.SNOWS), credit: r() > 0.5,
  man: { body: any(I.BODIES), eyes: any(I.EYES), mouth: any(I.MOUTHS), nose: any(I.NOSES), cheeks: any(I.CHEEKS), hat: any(I.HATS), hatC: any(I.DYE_IDS), ears: any(I.EARS), scarf: any(I.SCARVES), scarfC: any(I.DYE_IDS), glasses: any(I.GLASSES), arms: any(I.ARMS), hands: any(I.HANDS), buttons: any(I.BUTTONS), extra: any(I.EXTRAS), hold: any(I.HOLDABLE), accent: any(I.DYE_IDS), outfit: any(I.OUTFITS), outfitC: any(I.DYE_IDS), feet: any(I.FEET), x: between(0.2, 0.8), y: between(0.6, 0.9), s: between(0.4, 1.3), w: between(0.82, 1.22), h: between(0.82, 1.22), a: Math.round(between(-180, 180)), balls: r() > 0.5 ? [1.2, 0.9, 0.6] : [], tall: r() > 0.5 ? [1, 0.8, 1.2] : [], hd: between(0.6, 1.6), snowC: any(['', ...I.DYE_IDS]), noseC: any(['', ...I.DYE_IDS]), eyeC: any(['', ...I.DYE_IDS]), off: r() > 0.6 ? ['armL', 'feet'] : [], adj: r() > 0.4 ? { hat: [12.3, -44.1, 1.4, 30, -8.5], nose: [0, 0, 2.95, 0, 0], armR: [-170, 169.9, 0.31, -179, 12] } : {} },
  tree: { shape: any(I.TREES), snow: Math.floor(r() * 4), density: Math.floor(r() * 3), lights: any(I.LIGHTS), garland: any(I.GARLANDS), garC: any(I.DYE_IDS), topper: any(I.TOPPERS), stand: any(I.STANDS), x: between(0.2, 0.8), y: between(0.7, 0.9), s: between(0.4, 1.1), a: Math.round(between(-180, 180)) },
  items: Array.from({ length: n }, (_, i) => ({ id: 'i' + i, k: any(I.ITEMS), x: between(0, 1), y: between(0.1, 0.95), s: between(0.15, 2.9), r: Math.round(between(-179, 180)), f: r() > 0.5, ...(r() > 0.6 ? { c: any(I.DYE_IDS) } : {}), ...(mode !== 'man' && r() > 0.4 ? { t: true, a: Math.round(between(-1800, 1800)) / 10 } : mode !== 'tree' && r() > 0.5 ? { m: true, a: Math.round(between(-1800, 1800)) / 10 } : r() > 0.7 ? { bk: true } : {}) })),
  text: { greet: any(['', 'هلا 2027', 'سنة حلوة مثلكم', 'Happy new year 🎉', 'a\\b<c>|d']), name: any(['', 'يوسف', 'Anas ✨']), cap: any(['', 'چاي وگعدة، وشتا دافي؟']), font: any(I.FONTS), color: any(I.DYE_IDS), size: between(0.7, 1.5), align: any(I.ALIGNS), x: between(0.2, 0.8), y: between(0.05, 0.8) }
}, mode)
const near = (a: number, b: number, e: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(e)
const same = (a: Scene, b: Scene) => {
  expect([b.mode, b.bg, b.snow, b.credit]).toEqual([a.mode, a.bg, a.snow, a.credit])
  if (a.mode !== 'tree') {
    const pick = (m: Scene['man']) => [m.body, m.eyes, m.mouth, m.nose, m.cheeks, m.hat, m.hatC, m.ears, m.scarf, m.scarfC, m.glasses, m.arms, m.hands, m.buttons, m.extra, m.hold, m.accent, m.outfit, m.outfitC, m.feet, m.snowC, m.noseC, m.eyeC, m.off, m.balls.length]
    expect(pick(b.man)).toEqual(pick(a.man)); near(a.man.x, b.man.x, 0.0006); near(a.man.y, b.man.y, 0.0006); near(a.man.s, b.man.s, 0.006); near(a.man.w, b.man.w, 0.006); near(a.man.hd, b.man.hd, 0.006); near(((a.man.a - b.man.a + 540) % 360) - 180, 0, 0.6)
    expect(Object.keys(b.man.adj).sort()).toEqual(Object.keys(a.man.adj).sort()); for (const k of Object.keys(a.man.adj) as I.Adj[]) a.man.adj[k]!.forEach((v, i) => near(((v - b.man.adj[k]![i] + 540) % 360) - 180, 0, i === 2 ? 0.006 : i === 3 ? 0.6 : 0.06))
    a.man.balls.forEach((v, i) => { near(v, b.man.balls[i], 0.006); near(a.man.tall[i] ?? 1, b.man.tall[i], 0.006) })
  }
  if (a.mode !== 'man') { const { x, y, s, a: t, ...rest } = a.tree, { x: X, y: Y, s: S, a: A, ...got } = b.tree; expect(got).toEqual(rest); near(x, X, 0.0006); near(y, Y, 0.0006); near(s, S, 0.006); near(((t - A + 540) % 360) - 180, 0, 0.6) }
  const l = packable(a); expect(b.items.length).toBe(l.length)
  l.forEach((i, n) => { const j = b.items[n]; expect([j.k, j.f, !!j.t, !!j.m, !!j.bk, j.c]).toEqual([i.k, i.f, !!i.t, !!i.m, !!i.bk, i.c]); near(i.x, j.x, 0.0006); near(i.y, j.y, 0.0006); near(i.s, j.s, 0.007); near(((i.r - j.r + 540) % 360) - 180, 0, 0.6); if (i.a !== undefined) near(i.a, j.a!, 0.06) })
  if (a.text.greet || a.text.name || a.text.cap) { expect([b.text.greet, b.text.name, b.text.cap, b.text.font, b.text.color, b.text.align]).toEqual([a.text.greet, a.text.name, a.text.cap, a.text.font, a.text.color, a.text.align]); near(a.text.size, b.text.size, 0.006); near(a.text.x, b.text.x, 0.0006) }
}
describe('a design inside a link', () => {
  it('comes out the way it went in, whatever is on it', () => { for (const mode of ['man', 'tree', 'both'] as Mode[]) for (let n = 0; n < 80; n++) { const s = wild(mode, n % 40), g = unpack(pack({ scene: s, from: 'يوسف', to: 'أحمد', you: n % 2 === 0 })); expect(g).not.toBeNull(); expect([g!.from, g!.to, g!.you]).toEqual(['يوسف', 'أحمد', n % 2 === 0]); same(s, g!.scene) } })
  it('stays short enough to send', () => {
    const one = pack({ scene: cleanScene({ man: DEFAULT_MAN, text: { greet: 'بغداد لو تثلج' } }, 'man'), from: 'يوسف', to: 'أحمد', you: true }), full = pack({ scene: wild('both', LIMITS.items), from: 'م'.repeat(22), to: 'ي'.repeat(22), you: true })
    expect(one.length).toBeLessThan(110); expect(full.length).toBeLessThan(2100)
  })
  it('a cut, padded or altered link is refused, never half shown', () => {
    const code = pack({ scene: wild('both', 30), from: 'a', to: 'b', you: false }); expect(unpack(code)).not.toBeNull()
    for (const bad of ['', 'z', 'AAAAz', code.slice(0, -1), code.slice(0, -9), code + 'A', code.slice(0, 40) + (code[40] === 'A' ? 'B' : 'A') + code.slice(41), 'x'.repeat(5000), code.replace(/.$/, '%'), '<script>z', '../../z']) expect(unpack(bad)).toBeNull()
  })
  it('random letters never throw and almost never pass', () => { let ok = 0; for (let i = 0; i < 4000; i++) { const s = Array.from({ length: 5 + Math.floor(r() * 90) }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[Math.floor(r() * 64)]).join('') + 'z'; const g = unpack(s); if (g) { ok++; expect(cleanScene(g.scene, g.scene.mode)).toEqual(g.scene) } } expect(ok).toBeLessThan(6) })
  it('pictures and hidden pieces never leave the phone', () => {
    const s = cleanScene({ items: [{ id: 'p', k: 'photo', x: 0.5, y: 0.5, s: 1, r: 0, f: false, img: 'abcd1234', fr: 'ball' }, { id: 'h', k: 'ball', x: 0.5, y: 0.5, s: 1, r: 0, f: false, h: true }, { id: 'v', k: 'star', x: 0.5, y: 0.5, s: 1, r: 0, f: false }] }, 'man'); expect(s.items.length).toBe(3)
    expect(unpack(pack({ scene: s, from: '', to: '', you: false }))!.scene.items.map(i => i.k)).toEqual(['star'])
  })
  it('every list still fits the room it is given', () => { for (const [l, n] of [[I.ITEMS, 256], [I.HATS, 64], [I.HOLDABLE, 64], [I.BGS, 32], [I.DYE_IDS, 31], [I.TREES, 16], [I.TOPPERS, 16], [I.LIGHTS, 16], [I.GARLANDS, 16], [I.STANDS, 16], [I.FONTS, 16], [I.SNOWS, 4], [I.ALIGNS, 4], [I.ADJ, 32]] as [readonly string[], number][]) expect(l.length).toBeLessThanOrEqual(n) })
})
