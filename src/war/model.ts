import * as T from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { lathe, loft, mold, noise, smooth, V, type P3 } from '../three/kit'

/**
 * Modelling for the town. Pieces are collected in piles, one mesh per block of the town, always in the same order:
 * the light computed ahead of time (tools/town) is a plain list, one entry per vertex, so order is the contract between the two.
 */
export const SNOW = '#F2F6FF', WOOD = '#6A3E2A', WOOD2 = '#8A5438', PALE = '#E7BC8C', IRON = '#1D4A48', ICE = '#BFE6FA', BRASS = '#E0A544'
/** What a vertex is made of. It travels in the colour's fourth byte. */
export const K = { plain: 0, snow: 50, gloss: 62, cloth: 82, brick: 102, pic: 140, ember: 200, glow: 255 } as const
/** Picture sheet, in pixels of 1024. Plain pieces read one white dot of it. */
export type Pic = [x: number, y: number, w: number, h: number]
export const WHITE: Pic = [1012, 1012, 0, 0]
type Opt = { ry?: number; rx?: number; rz?: number; s?: number | P3; top?: string; k?: number; pic?: Pic }
type Part = { p: Float32Array; n: Float32Array; c: Uint8Array; u: Uint16Array; i: Uint32Array }
export const CELL = { x0: -1500, z0: -760, w: 1280, h: 800, n: 5 }
export const cellOf = (x: number, z: number) => Math.max(0, Math.min(CELL.n - 1, Math.floor((x - CELL.x0) / CELL.w))) + CELL.n * Math.max(0, Math.floor((z - CELL.z0) / CELL.h))

const C = new T.Color(), C2 = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler()
/** Brass, iron, glazed domes and ice take a highlight; everything else is matt. */
const GLOSSY = new Set([BRASS, IRON, ICE, '#2D8C93', '#9AD2F0', '#C9D3DC', '#F4F7FA'])
export class Pile {
  cells = new Map<number, Part[]>()
  /** where everything put from now on stands: lets a house be modelled around its own feet */
  private at = new T.Matrix4(); private ax = NaN; private az = 0
  loose() { this.at.identity(); this.ax = NaN; return this }
  from(x: number, y: number, z: number, ry = 0, s = 1) { this.at.compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V(s, s, s)); this.ax = x; this.az = z; return this }
  put(g: T.BufferGeometry, c: string, x = 0, y = 0, z = 0, o: Opt = {}) {
    const s = o.s ?? 1; M.compose(V(x, y, z), Q.setFromEuler(E.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), typeof s === 'number' ? V(s, s, s) : V(...s)).premultiply(this.at)
    const q = g.clone().applyMatrix4(M), P = q.attributes.position, N = q.attributes.normal, U = q.attributes.uv, n = P.count, col = new Uint8Array(n * 4), uv = new Uint16Array(n * 2), a = C.set(c).clone().convertLinearToSRGB(), b = o.top ? C2.set(o.top).clone().convertLinearToSRGB() : a, k = o.k ?? (o.pic ? K.pic : GLOSSY.has(c) ? K.gloss : K.plain), pic = o.pic
    for (let i = 0; i < n; i++) { const up = o.top && N.getY(i) > 0.6, w = up ? b : a; col.set([Math.round(w.r * 255), Math.round(w.g * 255), Math.round(w.b * 255), up ? K.snow : k], i * 4); const r = pic ?? WHITE; uv.set([((r[0] + (pic && U ? U.getX(i) : 0.5) * r[2]) / 1024) * 65535, ((r[1] + (pic && U ? 1 - U.getY(i) : 0.5) * r[3]) / 1024) * 65535], i * 2) }
    const idx = q.index ? new Uint32Array(q.index.array) : Uint32Array.from({ length: n }, (_, i) => i); if (M.determinant() < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t }
    const cell = cellOf(Number.isNaN(this.ax) ? M.elements[12] : this.ax, Number.isNaN(this.ax) ? M.elements[14] : this.az); let l = this.cells.get(cell); if (!l) this.cells.set(cell, (l = [])); l.push({ p: P.array as Float32Array, n: N.array as Float32Array, c: col, u: uv, i: idx }); return this
  }
  /** One geometry per block, blocks in order. */
  geos() {
    return [...this.cells.keys()].sort((a, b) => a - b).map(key => {
      const l = this.cells.get(key)!, nv = l.reduce((s, q) => s + q.p.length / 3, 0), ni = l.reduce((s, q) => s + q.i.length, 0), p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), c = new Uint8Array(nv * 4), u = new Uint16Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, k = 0
      for (const q of l) { p.set(q.p, v * 3); c.set(q.c, v * 4); u.set(q.u, v * 2); for (let i = 0; i < q.n.length / 3; i++) { const x = q.n[i * 3], y = q.n[i * 3 + 1], z = q.n[i * 3 + 2], d = Math.hypot(x, y, z) || 1; n.set([(x / d) * 127, (y / d) * 127, (z / d) * 127, 0], (v + i) * 4) } for (let i = 0; i < q.i.length; i++) I[k + i] = q.i[i] + v; v += q.p.length / 3; k += q.i.length }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 4, true)); g.setAttribute('color', new T.BufferAttribute(c, 4, true)); g.setAttribute('uv', new T.BufferAttribute(u, 2, true)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g
    })
  }
}

// ---------- shapes ----------
const geo = new Map<string, T.BufferGeometry>()
export const keep = (k: string, f: () => T.BufferGeometry) => { let g = geo.get(k); if (!g) geo.set(k, (g = f())); return g }
/** Forget the building blocks once the town stands. */
export const dropShapes = () => { geo.forEach(g => g.dispose()); geo.clear() }
/** A box with soft edges out of only 24 points: every face keeps its own flat normal and the narrow bevel between blends them. */
export const cube = (w: number, h: number, d: number, r = 4) => keep(`b${[w, h, d, r].map(v => Math.round(v * 4))}`, () => {
  const q = Math.min(r, w / 2.4, h / 2.4, d / 2.4), S = [-1, 1], pos: number[] = [], nor: number[] = [], id = (a: number, b: number, c: number, x: number) => (a * 4 + b * 2 + c) * 3 + x, I: number[] = []
  for (const a of S) for (const b of S) for (const c of S) { pos.push(a * w / 2, b * (h / 2 - q), c * (d / 2 - q), a * (w / 2 - q), b * h / 2, c * (d / 2 - q), a * (w / 2 - q), b * (h / 2 - q), c * d / 2); nor.push(a, 0, 0, 0, b, 0, 0, 0, c) }
  const tri = (i: number, j: number, k: number) => { const P = (n: number) => V(pos[n * 3], pos[n * 3 + 1], pos[n * 3 + 2]), N = (n: number) => V(nor[n * 3], nor[n * 3 + 1], nor[n * 3 + 2]), x = P(j).sub(P(i)).cross(P(k).sub(P(i))); if (x.dot(N(i).add(N(j)).add(N(k))) < 0) I.push(i, k, j); else I.push(i, j, k) }, quad = (a: number, b: number, c: number, e: number) => { tri(a, b, c); tri(a, c, e) }
  for (const a of [0, 1]) { quad(id(a, 0, 0, 0), id(a, 1, 0, 0), id(a, 1, 1, 0), id(a, 0, 1, 0)); quad(id(0, a, 0, 1), id(1, a, 0, 1), id(1, a, 1, 1), id(0, a, 1, 1)); quad(id(0, 0, a, 2), id(1, 0, a, 2), id(1, 1, a, 2), id(0, 1, a, 2)); for (const b of [0, 1]) { quad(id(a, b, 0, 0), id(a, b, 1, 0), id(a, b, 1, 1), id(a, b, 0, 1)); quad(id(a, 0, b, 0), id(a, 1, b, 0), id(a, 1, b, 2), id(a, 0, b, 2)); quad(id(0, a, b, 1), id(1, a, b, 1), id(1, a, b, 2), id(0, a, b, 2)); for (const c of [0, 1]) tri(id(a, b, c, 0), id(a, b, c, 1), id(a, b, c, 2)) } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(I); return g
})
/** A wall with enough points to hold a lamp's glow. Faces +z. */
export const wall = (w: number, h: number, step = 46) => keep(`w${Math.round(w)},${Math.round(h)},${step}`, () => new T.PlaneGeometry(w, h, Math.max(1, Math.round(w / step)), Math.max(1, Math.round(h / step))))
export const face = keep('face', () => new T.PlaneGeometry(1, 1)).clone()
export const lump = (n: 1 | 2 | 3 = 2) => keep('lump' + n, () => { const g = mergeVertices(new T.IcosahedronGeometry(1, n > 2 ? 2 : 1).deleteAttribute('uv').deleteAttribute('normal')); return smooth(mold(g, p => { p.multiplyScalar(1 + 0.13 * noise(p.x * 1.7 + 3, p.y * 1.7, p.z * 1.7)); if (p.y < 0) p.y *= 0.25 })) })
export const orb = (n: 1 | 2 = 1) => keep('orb' + n, () => { const g = mergeVertices(new T.IcosahedronGeometry(1, n - 1).deleteAttribute('uv').deleteAttribute('normal')); g.computeVertexNormals(); return g })
export const cyl = (a: number, b: number, h: number, n = 10) => keep(`c${[a, b, h, n]}`, () => new T.CylinderGeometry(a, b, h, n))
export const cone = (r: number, h: number, n = 6) => keep(`co${[r, h, n]}`, () => new T.ConeGeometry(r, h, n))
export const turned = (k: string, pts: [number, number][], n = 16, soft = false) => keep('t' + k, () => lathe(soft ? new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(pts.length * 2).map((v): [number, number] => [Math.max(0, v.x), v.y]) : pts, n, false))
export const tube = (k: string, pts: P3[], r: number | number[], seg = 8, side = 6) => keep('l' + k, () => loft(pts, r, seg, side))
/** A long pillow of snow along x, lying on y = 0, with an uneven edge that hangs over a little. */
export const ridge = (len: number, w: number, h: number, seed = 0, drip = 0.35) => keep(`r${[Math.round(len), Math.round(w), Math.round(h), seed % 5, drip]}`, () => {
  const n = Math.max(3, Math.round(len / 26)), m = 7, pos: number[] = [], I: number[] = []
  for (let i = 0; i <= n; i++) { const t = i / n, e = Math.min(1, Math.min(t, 1 - t) * n * 0.8 + 0.25), x = (t - 0.5) * len, a = 0.86 + 0.26 * noise(x * 0.03, seed * 3.1, 1); for (let j = 0; j <= m; j++) { const b = (j / m) * Math.PI, hang = j === 0 || j === m ? -h * drip * Math.max(0, 0.6 + noise(x * 0.06, seed + j, 5)) : 0; pos.push(x, Math.sin(b) ** 0.7 * h * a * e + hang, -Math.cos(b) * (w / 2) * (0.82 + 0.18 * e)) } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1) } for (let j = 1; j < m; j++) { I.push(0, j + 1, j); const z = n * (m + 1); I.push(z, z + j, z + j + 1) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeVertexNormals(); return g
})
/** Snow lying flat on a roof. */
export const quilt = (w: number, d: number, seed = 0) => keep(`q${[Math.round(w), Math.round(d), seed % 5]}`, () => { const g = new T.PlaneGeometry(w, d, Math.max(2, Math.round(w / 34)), Math.max(2, Math.round(d / 34))).rotateX(-Math.PI / 2); return mold(g, p => { p.y = 7 * noise(p.x * 0.018, p.z * 0.02, seed * 7) + 4 * noise(p.x * 0.05, p.z * 0.05, seed) + (Math.abs(p.x) > w / 2 - 5 || Math.abs(p.z) > d / 2 - 5 ? 9 : 2) }) })
/** A row of icicles hanging from y = 0. */
export const icicles = (len: number, seed = 0) => keep(`i${Math.round(len)},${seed % 4}`, () => { const n = Math.round(len / 11), pos: number[] = [], I: number[] = []; for (let i = 0; i < n; i++) { const q = noise(i * 0.71 + seed * 9, seed, 3); if (q < -0.2) continue; const x = ((i + 0.5) / n - 0.5) * len, L = 7 + 20 * Math.max(0, q + 0.25), r = 1.7 + L * 0.075, b = pos.length / 3; pos.push(x - r, 1, 0, x, 1, r, x + r, 1, 0, x, -L, 0.4); I.push(b, b + 3, b + 1, b + 1, b + 3, b + 2) } if (!pos.length) { pos.push(0, 0, 0, 1, 0, 0, 0, -1, 0); I.push(0, 2, 1) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeVertexNormals(); return g })
export { noise, V }
