import { beforeAll, describe, expect, it } from 'vitest'
import type { Mesh } from 'three'
import * as I from '../shared/ids'
import { DEFAULT_MAN, type Man } from '../shared/scene'

// No page here: the painted cloth only needs something that takes the brush strokes.
const pen: unknown = new Proxy(() => undefined, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4 * 512 * 512) : pen), apply: () => pen, set: () => true })
let build: typeof import('../src/three/man3').build, refit: typeof import('../src/three/man3').refit, kit: typeof import('../src/three/kit'), shadeNow: typeof import('../src/three/occ').shadeNow
beforeAll(async () => {
  Object.assign(globalThis, { document: { createElement: () => ({ width: 0, height: 0, getContext: () => pen }) }, Image: class { set src(_: string) { /* never loads */ } } })
  ;({ build, refit } = await import('../src/three/man3')); kit = await import('../src/three/kit'); ({ shadeNow } = await import('../src/three/occ')); kit.detail(0.4)
})
const check = (m: Man, why: string) => {
  const r = build(m, () => undefined); let pts = 0
  r.root.traverse(o => { const g = (o as Mesh).geometry; if (!g) return; const p = g.attributes.position.array, n = g.attributes.normal?.array, x = g.index?.array, c = p.length / 3; pts += c; for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i]) || (n && !Number.isFinite(n[i]))) throw new Error(`${why}: broken point`); if (x) for (let i = 0; i < x.length; i++) if (x[i] >= c) throw new Error(`${why}: triangle without a point`) })
  expect(pts, why).toBeGreaterThan(900); expect(r.box.top, why).toBeGreaterThan(200); expect(r.box.top, why).toBeLessThan(1500); r.own()
}
const WORN: [keyof Man, readonly string[]][] = [['outfit', I.OUTFITS], ['scarf', I.SCARVES], ['extra', I.EXTRAS], ['feet', I.FEET], ['buttons', I.BUTTONS], ['arms', I.ARMS]], FACE: [keyof Man, readonly string[]][] = [['eyes', I.EYES], ['mouth', I.MOUTHS], ['nose', I.NOSES], ['cheeks', I.CHEEKS], ['hat', I.HATS], ['ears', I.EARS], ['glasses', I.GLASSES], ['hands', I.HANDS], ['hold', I.HOLDABLE]]
describe('the figure', () => {
  it('everything worn on the body is whole on every body', () => { for (const body of I.BODIES) for (const [k, l] of WORN) for (const id of l) check({ ...DEFAULT_MAN, body, [k]: id }, `${body} ${k} ${id}`) }, 120000)
  it('everything on the face and in the hand is whole', () => { for (const [k, l] of FACE) for (const id of l) check({ ...DEFAULT_MAN, [k]: id }, `${k} ${id}`) }, 60000)
  it('any pile of balls can be dressed', () => { for (const balls of [[1], [1.6, 0.4], [0.5, 0.9, 1.4], [1.2, 1, 0.8, 0.6, 0.4, 0.3]]) for (const outfit of I.OUTFITS) check({ ...DEFAULT_MAN, balls, tall: balls.map((_, i) => (i % 2 ? 0.7 : 1.4)), outfit, scarf: 'knit' }, `${balls} ${outfit}`) }, 60000)
  it('changing one piece leaves the others alone, and a new body asks for a new figure', () => {
    const r = build(DEFAULT_MAN, () => undefined), names = () => { const l: string[] = []; r.root.traverse(o => { if (o.name.startsWith('!p:')) l.push(o.name) }); return l.sort() }, was = names(), body = r.body.children[0]
    expect(refit(r, { ...DEFAULT_MAN, hat: 'cap', mouth: 'grin' }, () => undefined)).toBe(true); expect(names()).toEqual(was); expect(r.body.children[0]).toBe(body); expect(refit(r, { ...DEFAULT_MAN, balls: [1, 0.8] }, () => undefined)).toBe(false)
  })
  it('soft shade darkens under the chin and leaves the crown open', () => {
    const r = build({ ...DEFAULT_MAN, hat: 'none', scarf: 'none' }, () => undefined); shadeNow(r.root, r.box.top, r.box.r, 24); const V = kit.V(), under: number[] = [], crown: number[] = []
    r.root.traverse(o => { const q = o as Mesh, a = q.geometry?.attributes.occ; if (!a || q.geometry.attributes.position.count < 300) return; for (let i = 0; i < a.count; i++) { V.fromBufferAttribute(q.geometry.attributes.position, i).applyMatrix4(q.matrixWorld); const n = -r.neck * -r.k; if (Math.abs(V.y - n) < 12 && Math.hypot(V.x, V.z) > 60) under.push(a.getX(i)); if (V.y > r.box.top * 0.97) crown.push(a.getX(i)) } })
    const avg = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length; expect(avg(under)).toBeGreaterThan(avg(crown) + 0.1)
  })
})
