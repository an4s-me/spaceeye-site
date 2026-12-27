import * as T from 'three'
import type { Man } from '../../shared/scene'
import type { Body } from '../art/body'
import { add, box, cloth, deg, gloss, heartShape, keep, lathe, loft, mat, noise, paint, poly, puff, ring, S, seg, smooth, starShape, TILE, tone, V, type P3 } from './kit'

/**
 * Clothes are cut on one smooth surface that hangs from the shoulders over however many balls he is built from,
 * with the gathers, pulls and folds cloth really has. Heights here go up from the ground; angles turn from his front.
 */
type Ball = [number, number, number, number]
export const DEPTH = 0.97
export const CREAM = '#FFF6E6', GOLD = '#E9AE3C', DENIM = '#4F7EA6'
export const metal = (c = GOLD) => mat(c, { r: 0.25, k: 'metal' })
const mix = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** The outside of him at any height: bare snow, or the coat over it. */
export type Skin = { top: number; hem: number; bare: (y: number) => number; R: (y: number) => number; X: (y: number) => number; at: (t: number, y: number, out?: number) => T.Vector3; face: (t: number, y: number) => T.Quaternion; front: (x: number, y: number) => number; k: number }
type Cut = { ease: number; hang: number; hem?: number; from?: number }
const CUT: Record<string, Cut> = { hoodie: { ease: 1.075, hang: 0.03 }, puffer: { ease: 1.1, hang: 0.02 }, varsity: { ease: 1.065, hang: 0.03 }, denim: { ease: 1.06, hang: 0.05 }, sweater: { ease: 1.065, hang: 0.04 }, jersey: { ease: 1.055, hang: 0.07 }, suit: { ease: 1.06, hang: 0.05 }, bisht: { ease: 1.085, hang: 0.07 }, overalls: { ease: 1.05, hang: 0.02 } }
export const skinOf = (id: string, B: Body): Skin => {
  const all = B.balls as Ball[], c = CUT[id], cut = c ? (id === 'overalls' ? all.slice(0, Math.min(2, all.length)) : B.wear.map(i => all[i])) : [], lo = cut[0], hi = cut[cut.length - 1], bare = (y: number) => { let r = 0; for (const b of all) { const v = (y + b[1]) / b[3]; if (Math.abs(v) < 1) r = Math.max(r, b[2] * Math.sqrt(1 - v * v)) } return r }
  const X = (y: number) => { let s = 0, w = 0; for (const b of all) { const v = (y + b[1]) / b[3], q = Math.exp(-v * v * 2.2); s += b[0] * q; w += q } return w ? s / w : 0 }
  const top = c ? (id === 'overalls' ? (all.length > 1 ? -hi[1] - hi[3] * 0.06 : -lo[1] + lo[3] * 0.28) : -B.neck.y + 12) : 0, hem = c ? (id === 'overalls' ? 7 : -lo[1] - B.hem[0] * lo[3] * (id === 'bisht' ? 1.12 : 1)) : 0, N = 90, h = (top - hem) / N, k = hi ? (hi[2] + lo[2]) / 400 : 1
  let r: number[] = []
  if (c) {
    const raw = Array.from({ length: N + 1 }, (_, i) => { const y = hem + i * h; let q = 0; for (const b of cut) { const v = (y + b[1]) / b[3]; if (Math.abs(v) < 1) q = Math.max(q, b[2] * Math.sqrt(1 - v * v)) } return q }), e0 = -lo[1], e1 = -hi[1], req = lo[2]
    // cloth bridges the waist between two balls and hangs off the widest point
    r = raw.map((v, i) => { const y = hem + i * h; if (y >= e1) return v; if (y > e0) { let m = v; for (let j = 0; j <= N; j++) { const z = hem + j * h; if (z >= e0 && z <= e1) m = Math.max(m, raw[j] - Math.abs(z - y) * 0.36) } return m } return Math.max(v, req - (e0 - y) * (id === 'overalls' ? 2 : c.hang + (e0 - y) * 0.0009)) })
    for (let n = 0; n < 5; n++) r = r.map((v, i) => (i && i < N ? (r[i - 1] + v * 2 + r[i + 1]) / 4 : v)); r = r.map(v => v * c.ease)
  }
  const R = (y: number) => { const b = bare(y); if (!c || y < hem || y > top) return b; const q = clamp((y - hem) / h, 0, N - 0.001), i = Math.floor(q); return Math.max(b, r[i] + (r[i + 1] - r[i]) * (q - i)) }
  const at = (t: number, y: number, out = 0) => { const q = R(y), d = (R(y + 2) - R(y - 2)) / 4, l = Math.hypot(1, d), o = out / l; return V(X(y) + Math.sin(t) * (q + o), y - d * o, Math.cos(t) * (q + o) * DEPTH) }
  const face = (t: number, y: number) => { const d = (R(y + 3) - R(y - 3)) / 6; const z = V(Math.sin(t), -d, Math.cos(t) / DEPTH).normalize(), x = V(0, 1, 0).cross(z).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, V().crossVectors(z, x), z)) }
  const front = (x: number, y: number) => { const q = R(y), u = (x - X(y)) / (q || 1); return Math.abs(u) < 1 ? Math.sqrt(1 - u * u) * q * DEPTH : 0 }
  return { top, hem, bare, R, X, at, face, front, k }
}

/** A sheet of cloth bent over the skin. `at` gives angle, height and how far out; closed all round when it ends where it began. */
const sheet = (g: T.Object3D, m: T.Material, nx: number, ny: number, at: (u: number, v: number) => T.Vector3, around: number, tall: number, closed: boolean, flip = false) => {
  const pos = new Float32Array((nx + 1) * (ny + 1) * 3), uv = new Float32Array((nx + 1) * (ny + 1) * 2), idx: number[] = [], ru = closed ? Math.max(1, Math.round(around / TILE)) : around / TILE
  for (let j = 0, n = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, n++) { const p = at(i / nx, j / ny); pos.set([p.x, p.y, p.z], n * 3); uv.set([(i / nx) * ru, (j / ny) * tall / TILE], n * 2); if (i && j) idx.push(n, n - 1, n - nx - 1, n - 1, n - nx - 2, n - nx - 1) }
  if (closed) { let vol = 0, cx = 0, cy = 0, cz = 0; const M = pos.length / 3; for (let i = 0; i < pos.length; i += 3) { cx += pos[i] / M; cy += pos[i + 1] / M; cz += pos[i + 2] / M } for (let i = 0; i < idx.length; i += 3) { const [A, B, C] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], ax = pos[A] - cx, ay = pos[A + 1] - cy, az = pos[A + 2] - cz, bx = pos[B] - cx, by = pos[B + 1] - cy, bz = pos[B + 2] - cz, dx = pos[C] - cx, dy = pos[C + 1] - cy, dz = pos[C + 2] - cz; vol += ax * (by * dz - bz * dy) + ay * (bz * dx - bx * dz) + az * (bx * dy - by * dx) } if (vol < 0 !== flip) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t } } else if (flip) for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx); if (closed) smooth(geo); else geo.computeVertexNormals(); geo.userData.woven = true; return add(g, geo, m)
}
/** One crease from a to b: a soft ridge with a hollow either side, fading at both ends. */
const crease = (x: number, y: number, ax: number, ay: number, bx: number, by: number, w: number, h: number) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = ((x - ax) * dx + (y - ay) * dy) / l; if (t < -0.15 || t > 1.15) return 0; const px = ax + dx * t, py = ay + dy * t, d = Math.hypot(x - px, y - py) / w, f = Math.sin(clamp((t + 0.12) / 1.24, 0, 1) * Math.PI) ** 0.7; return h * f * (Math.exp(-d * d) - 0.55 * Math.exp(-((d - 1.7) ** 2))) }
type Fold = { gather?: number; pull?: number; soft?: number }
const foldsOf = (s: Skin, B: Body, o: Fold) => {
  const k = s.k, ay = -B.sh.y - 26 * k, gather = o.gather ?? 0, pull = o.pull ?? 1, soft = o.soft ?? 1
  return (t: number, y: number) => {
    const back = Math.abs(t) > Math.PI / 2, q = Math.sign(t) || 1, a = back ? Math.PI - Math.abs(t) : Math.abs(t), R = s.R(y), x = a * R, X0 = 1.18 * s.R(ay), up = y - s.hem; let d = soft * 2.4 * k * noise(Math.sin(t) * 1.8 + 3, y * 0.011 / k, Math.cos(t) * 1.8)
    if (pull) d += pull * k * ((q > 0 ? 1 : 0.8) * crease(x, y, X0, ay, X0 * 0.36, ay - 74 * k, 9 * k, 5.2) + (q > 0 ? 0.75 : 1) * crease(x, y, X0 * 1.02, ay - 14 * k, X0 * 0.6, ay - 128 * k, 10 * k, 5.4) + 0.7 * crease(x, y, X0 * 0.98, ay + 10 * k, X0 * 0.4, ay - 18 * k, 8 * k, 3.6)) * (back ? 0.8 : 1)
    if (gather) { const e = Math.exp(-Math.max(0, up - 6 * k) / (24 * k)); d += gather * k * e * (3.4 * Math.sin(t * 17 + 2.4 * noise(Math.sin(t) * 2.2, Math.cos(t) * 2.2, 5)) * (0.55 + 0.45 * noise(Math.sin(t) * 3.1, Math.cos(t) * 3.1, 2)) + 1.6 * Math.sin(t * 31 + 3)); d += gather * 10 * k * Math.exp(-(((up - 42 * k) / (26 * k)) ** 2)); const hold = clamp((up - 14 * k) / (20 * k), 0, 1); d = d * hold - 3 * k * (1 - hold) }
    return d
  }
}
/** The body of a garment. `lip` turns the edge under, so an open hem has a thickness. */
const coat = (g: T.Object3D, s: Skin, m: T.Material, fold: (t: number, y: number) => number, o: { from?: number; to?: number; y0?: number; neck?: (t: number) => number; lip?: number; out?: number; nx?: number; ny?: number } = {}) => {
  const a0 = o.from ?? 0, a1 = o.to ?? Math.PI * 2, y0 = o.y0 ?? s.hem, yT = s.top, closed = a1 - a0 > 6.28, nx = seg(o.nx ?? 120), ny = seg(o.ny ?? 52), lip = o.lip ?? 0, out = o.out ?? 0, mid = s.R((y0 + yT) / 2)
  return sheet(g, m, nx, ny, (u, v) => { const t = a0 + u * (a1 - a0) - (closed ? Math.PI : 0), w = lip ? v * (1 + 0.07) - 0.07 : v, y1 = o.neck ? o.neck(Math.atan2(Math.sin(t), Math.cos(t))) : yT; if (w < 0) { const q = -w / 0.07, p = s.at(t, y0 + 1, out + fold(t, y0) - lip * Math.sin(q * Math.PI * 0.5) * 1.6); p.y += -lip * 0.55 * Math.sin(q * Math.PI) + q * 5; return p } const y = y0 + w * (y1 - y0), e = Math.min(1, (y1 - y) / (18 * s.k)); return s.at(t, y, out + fold(t, y) * e) }, (a1 - a0) * mid, yT - y0, closed)
}
/** Ribbed knit band, round a hem or a neck. */
export const band = (g: T.Object3D, s: Skin, y: number, h: number, thick: number, m: T.Material, tuck = 0) => sheet(g, m, seg(120), seg(11), (u, v) => { const t = u * Math.PI * 2 - Math.PI, a = v * Math.PI * 1.25 - Math.PI * 0.125, yy = y + h * (0.5 - 0.5 * Math.cos(clamp(a, 0, Math.PI))) - (a < 0 || a > Math.PI ? 0 : 0), p = s.at(t, Math.max(yy, 1), thick * (Math.sin(clamp(a, 0, Math.PI)) ** 0.42) - tuck * (1 - v)); if (a < 0) { p.x *= 0.95; p.z *= 0.95; p.y += 3 } return p }, 2 * Math.PI * s.R(y + h / 2), h, true)
/** A piece of cloth sewn on top: pocket, patch, lapel. The edges are turned under. */
export const patch = (g: T.Object3D, s: Skin, at: (u: number, v: number) => [number, number], m: T.Material, out = 7, base = 1, nx = 16, ny = 14, bow = 0, lift?: (t: number, y: number) => number) => {
  const [t0, y0] = at(0, 0.5), [t1] = at(1, 0.5), [, ya] = at(0.5, 0), [, yb] = at(0.5, 1), q = sheet(g, m, nx, ny, (u, v) => { const [t, y] = at(u, v), e = Math.min(1, Math.min(u, 1 - u) * nx * 0.62, Math.min(v, 1 - v) * ny * 0.62); return s.at(t, y, base + (out - base) * Math.sqrt(e) + bow * Math.sin(Math.PI * u) * Math.sin(Math.PI * v) + (lift ? lift(t, y) : 0)) }, Math.abs(t1 - t0) * s.R(y0), Math.abs(yb - ya), false)
  { const p = q.geometry.attributes.position, n = q.geometry.attributes.normal, i = Math.floor(ny / 2) * (nx + 1) + Math.floor(nx / 2), [t, y] = at(0.5, 0.5), o = V(0, 0, 1).applyQuaternion(s.face(t, y)); void p; if (n.getX(i) * o.x + n.getY(i) * o.y + n.getZ(i) * o.z < 0) { const x = q.geometry.index!.array as Uint16Array; for (let j = 0; j < x.length; j += 3) { const z = x[j]; x[j] = x[j + 1]; x[j + 1] = z } q.geometry.computeVertexNormals() } }
  return q
}
export const thread = (g: T.Object3D, s: Skin, pts: [number, number][], r: number, m: T.Material, out = 2) => add(g, loft(pts.map(([t, y]) => { const p = s.at(t, y, out); return [p.x, p.y, p.z] as P3 }), r, Math.max(8, pts.length * 5), 7), m)
/** A strap that lies flat on the skin wherever it goes. */
export const strap = (g: T.Object3D, s: Skin, pts: [number, number][], w: number, th: number, m: T.Material, out = 1.5, n = 40) => {
  const c = new T.CatmullRomCurve3(pts.map(([t, y]) => s.at(t, y, 0))), P = Array.from({ length: n + 1 }, (_, i) => { const p = c.getPoint(i / n), t = Math.atan2(p.x - s.X(p.y), p.z / DEPTH), y = clamp(p.y, 4, -1e9 + 2e9); return { p: s.at(t, y, out), o: V(0, 0, 1).applyQuaternion(s.face(t, y)) } }), row: [number, number][] = [[-1, 0], [-0.94, 0.7], [-0.8, 1], [0.8, 1], [0.94, 0.7], [1, 0]]
  const q = sheet(g, m, row.length - 1, n, (u, v) => { const i = Math.round(v * n), a = P[Math.max(0, i - 1)].p, b = P[Math.min(n, i + 1)].p, d = b.clone().sub(a).normalize(), o = P[i].o, e = V().crossVectors(d, o).normalize(), [x, y] = row[Math.round(u * (row.length - 1))]; return P[i].p.clone().addScaledVector(e, x * w).addScaledVector(o, y * th) }, w * 2, c.getLength(), false)
  { const nn = q.geometry.attributes.normal, i = Math.floor(n / 2) * row.length + 2, o = P[Math.floor(n / 2)].o; if (nn.getX(i) * o.x + nn.getY(i) * o.y + nn.getZ(i) * o.z < 0) { const x = q.geometry.index!.array as Uint16Array; for (let j = 0; j < x.length; j += 3) { const z = x[j]; x[j] = x[j + 1]; x[j + 1] = z } q.geometry.computeVertexNormals() } }
  return q
}
/** A row of short stitches along a path. */
const stitches = (g: T.Object3D, s: Skin, a: [number, number], b: [number, number], m: T.Material, out = 2, r = 1.1, step = 11) => { const n = Math.max(1, Math.round((Math.hypot((a[0] - b[0]) * s.R((a[1] + b[1]) / 2), a[1] - b[1])) / (step * Math.max(0.7, s.k)))), P = (t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let i = 0; i < n; i++) { const p = s.at(...P((i + 0.2) / n), out), q = s.at(...P((i + 0.8) / n), out), d = q.clone().sub(p), c = add(g, keep('stitch', () => new T.CapsuleGeometry(1, 1.4, 2, 6)), m, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); c.scale.set(r, d.length() / 3.4, r); c.castShadow = false } }
export const pinOn = (g: T.Object3D, s: Skin, t: number, y: number, geo: T.BufferGeometry, m: T.Material, out = 3, k = 1) => { const p = s.at(t, y, out), q = add(g, geo, m, p.x, p.y, p.z); q.quaternion.copy(s.face(t, y)); q.scale.setScalar(k); return q }
const BTN = () => keep('btn2', () => lathe([[0, 0], [0.92, 0], [1, 0.14], [0.96, 0.32], [0.7, 0.38], [0.62, 0.3], [0, 0.28]], 24).rotateX(Math.PI / 2))
const HEART = () => keep('hh2', () => puff(heartShape(1), 0.1, 0.12)), STAR = (d = 0.1) => keep('ws2' + d, () => puff(starShape(1, 0.5), d, 0.07))

/** The hood: thick and low behind his neck, crossing under the chin. */
const hood = (g: T.Object3D, S0: Skin, B: Body, m: T.Material, lining: T.Material, scarfed: boolean) => {
  const w = B.neck.w * (scarfed ? 1.12 : 1.0), y = -B.neck.y - (scarfed ? B.neck.w * 0.42 : 6), turn = (u: number) => u * Math.PI * 2 - Math.PI, bk = (t: number) => (1 - Math.cos(t)) / 2
  const at = (grow: number) => (u: number, v: number) => {
    const t = turn(u), b = bk(t), e = b ** 1.5, a = v * Math.PI * 2, rr = w * (0.98 + 0.1 * e), tr = w * (0.17 + 0.25 * e) * grow, th = w * (0.215 + 0.42 * b ** 1.2) * grow, f = Math.exp(-((t / 0.42) ** 2)), sag = noise(Math.sin(t) * 2 + 2, Math.cos(t) * 2, a * 0.5) * w * 0.035
    // teardrop: full below, thin at the lip
    const c = Math.cos(a), s = Math.sin(a), k = 1 - 0.22 * Math.max(0, s), r = rr + (c * k + 0.12) * (tr + sag), h0 = y - w * (0.24 * Math.exp(-((t / 0.95) ** 2)) + 0.16 * e) - f * w * 0.1, h = h0 + s * th * 0.86, rest = Math.max(0, S0.R(h0) * 0.985 - rr) * (1 - b)
    return V(Math.sin(t) * (r + rest), h, Math.cos(t) * (r + rest) * DEPTH - w * 0.05 * e)
  }
  const q = sheet(g, m, seg(84), seg(24), (u, v) => at(1)(u, 1 - v), 2 * Math.PI * w, w * 1.6, true); q.name = ''
  // the opening, seen from above and behind
  sheet(g, lining, seg(60), seg(7), (u, v) => { const t = turn(u), b = bk(t), p = at(0.86)(u, 0.2 + v * 0.26); p.y += w * 0.03 + b * w * 0.03; p.x *= 0.985; p.z *= 0.985; return p }, 2 * Math.PI * w, w * 0.4, true)
  return (q0: number) => { const p = at(1.02)(0.5 + q0 * 0.05, 0.93); return p }
}

/** Something already hangs on his chest, so the little badge stays off. */
export const chested = (m: Man) => m.outfit === 'hoodie' && ['chain', 'medal', 'bag', 'apron'].includes(m.extra) && !m.off.includes('extra')
export const wear = (g: T.Object3D, B: Body, m: Man, s: Skin, dyC: string, acC: string, scarfed: boolean) => {
  const id = m.outfit, busy = chested(m); if (id === 'none') return
  const k = s.k, c = id === 'denim' ? mix(dyC, DENIM, 0.7) : id === 'overalls' ? mix(dyC, DENIM, 0.55) : dyC, nw = B.neck.w, ny = -B.neck.y, cr = mat(CREAM, { r: 0.7 }), acc = mat(acC, { r: 0.55 }), gold = metal(), H = s.top - s.hem, y = (v: number) => s.hem + v * H, at = (v: number) => s.R(y(v))
  switch (id) {
    case 'hoodie': {
      const body = cloth(c, 'fleece'), rib = cloth(tone(c, -0.08), 'rib'), f = foldsOf(s, B, { gather: 1, pull: 1 }); coat(g, s, body, f, { y0: s.hem + 12 * k, neck: scarfed ? under(ny - nw * 0.3, nw * 0.06) : under(ny - nw * 0.1, nw * 0.3, 1.2) }); band(g, s, s.hem - 12 * k, 40 * k + 4, 11 * k + 2, rib, 6 * k)
      // kangaroo pocket with slanted openings
      const w = 0.56, y0 = s.hem + 36 * k, y1 = y0 + Math.min(88 * k, H * 0.32), side = (v: number) => w * (v < 0.34 ? 1 : 1 - 0.36 * ((v - 0.34) / 0.66)); patch(g, s, (u, v) => [(u - 0.5) * 2 * side(v), y0 + v * (y1 - y0)], body, 13 * k + 3, 4, 26, 18, 4 * k)
      const st = mat(tone(c, -0.3), { r: 0.95 }), ys = (v: number) => y0 + v * (y1 - y0); for (const q of [-1, 1]) { stitches(g, s, [q * side(0.36) * 0.93, ys(0.38)], [q * side(1) * 0.93, ys(0.93)], st, 11.5 * k + 2.6, 1, 9) } stitches(g, s, [-side(1) * 0.86, ys(0.93)], [side(1) * 0.86, ys(0.93)], st, 12.5 * k + 3, 1, 9)
      const end = hood(g, s, B, body, cloth(tone(c, -0.42), 'fleece'), scarfed)
      for (const q of [-1, 1]) { const p = end(q), L = 66 * k + 14, x2 = p.x * 1.16, yb = p.y - L, z = (x: number, yy: number) => Math.max(s.front(x, yy) + 7 * k + 3, 0); const e = add(g, keep('eyelet', () => ring(4.6, 1.7, 20).rotateX(Math.PI / 2)), metal('#D9DEE3'), p.x, p.y, p.z + 1); e.rotation.x = -0.35; add(g, loft([[p.x, p.y, p.z + 1], [p.x + q * 1.5, p.y - L * 0.26, Math.max(p.z + 3, z(p.x, p.y - L * 0.26))], [x2 - q * 2, p.y - L * 0.62, z(x2, p.y - L * 0.62) + 1], [x2, yb, z(x2, yb)]], 3.1, 18, 9), cr); add(g, keep('aglet', () => lathe([[0, 8], [2.6, 8], [3.8, 5], [3.8, -7], [2.8, -9], [0, -9]], 16)), metal('#D9DEE3'), x2, yb - 5, z(x2, yb - 5)) }
      if (!scarfed && !busy && y(0.63) < ny - nw * 0.6) pinOn(g, s, 0.46, y(0.63), HEART(), cloth(acC, 'fleece'), 3, 14 * k + 3); break
    }
    case 'puffer': {
      const n = Math.max(3, Math.round(H / (54 * k + 8))), nylon = mat(c, { r: 0.5, b: 'fleece', k: 'hard' }), bf = (t: number, yy: number) => { const q = ((yy - s.hem) / H) * n, i = Math.floor(q), v = q - i, e = Math.sin(clamp(v, 0, 1) * Math.PI) ** 0.52; return 15 * k * e + (1 - e) * 2.6 * k * noise(Math.sin(t) * 7, Math.cos(t) * 7, i * 3.1) + e * 2.4 * k * noise(Math.sin(t) * 4 + i, Math.cos(t) * 4, v * 3) + 1.5 * k * noise(Math.sin(t) * 14, Math.cos(t) * 14, v * 2 + i) * (1 - e * 0.5) }
      coat(g, s, nylon, bf, { ny: 84, nx: 150 }); band(g, s, s.hem - 9 * k, 17 * k + 3, 4, cloth(tone(c, -0.3), 'rib'), 4)
      roll(g, s, ny - nw * (scarfed ? 0.56 : 0.14), nw * 0.12, 19 * k + 5, 17 * k + 5, nylon); if (!scarfed) roll(g, s, ny + nw * 0.06, nw * 0.12, 15 * k + 4, 15 * k + 4, nylon)
      { const flat = mat(tone(c, -0.28), { r: 0.6 }), y0 = s.hem + 4 * k, y1 = s.top - 14 * k; patch(g, s, (u, v) => [(u - 0.5) * 0.105, y0 + v * (y1 - y0)], flat, 15 * k, 6 * k, 8, 40); const n = Math.round((y1 - y0) / (8.5 * k)); for (let i = 0; i < n; i++) { const e = pinOn(g, s, i % 2 ? 0.011 : -0.011, y0 + ((i + 0.5) / n) * (y1 - y0), keep('tooth', () => box(6, 2.6, 2.4, 1)), metal('#E4E9ED'), 16 * k, Math.max(0.8, 1.15 * k)); e.castShadow = false } pinOn(g, s, 0, y1 - 16 * k, keep('pull', () => lathe([[0, 9], [3.4, 8], [4.4, 3], [2.6, -2], [4.6, -12], [0, -13]], 16)), metal('#E4E9ED'), 19 * k, Math.max(0.8, k * 1.2)) }
      if (!scarfed) patch(g, s, (u, v) => [0.34 + u * 0.24, y(0.66) + v * 22 * k], acc, 21 * k, 13 * k, 10, 6); break
    }
    case 'varsity': {
      const body = cloth(c, 'fleece'), rib = cloth(CREAM, 'rib'), hide = mat(CREAM, { r: 0.55 }); coat(g, s, body, foldsOf(s, B, { gather: 0.75, pull: 0.9 }), { y0: s.hem + 12 * k, neck: under(ny - nw * (scarfed ? 0.44 : 0.04), nw * 0.12) }); band(g, s, s.hem - 12 * k, 40 * k + 4, 11 * k + 2, rib, 6 * k); for (const v of [0.36, 0.6]) thread(g, s, Array.from({ length: 41 }, (_, i) => [(i / 40) * Math.PI * 2, s.hem - 12 * k + (40 * k + 4) * v] as [number, number]), 2.2 * k + 0.6, cloth(acC, 'rib'), 10.5 * k + 1.4)
      roll(g, s, ny - nw * (scarfed ? 0.44 : 0.04), nw * 0.12, 9 * k + 4, 17 * k + 5, rib); thread(g, s, Array.from({ length: 9 }, (_, i) => [0.012, s.hem + 26 * k + (H * 0.84 * i) / 8] as [number, number]), 1.7, mat(tone(c, -0.45)), 1.6); for (let i = 0; i < 5; i++) { pinOn(g, s, 0.055, y(0.21 + i * 0.155), BTN(), metal('#E8ECEF'), 3, 7.4 * k + 1.6) } thread(g, s, Array.from({ length: 9 }, (_, i) => [0.115, s.hem + 26 * k + (H * 0.84 * i) / 8] as [number, number]), 1, mat(tone(c, -0.3)), 1.8)
      for (const [t, big, small, v] of [[0.5, 33, 23, 0.6], [Math.PI, 70, 54, 0.52]] as const) { pinOn(g, s, t, y(v), STAR(), cloth(CREAM, 'fleece'), 3, big * k + 5); pinOn(g, s, t, y(v), STAR(), cloth(acC, 'fleece'), 6.5, small * k + 4) }
      for (const q of [-1, 1]) { thread(g, s, [[q * 0.42, y(0.31)], [q * 0.62, y(0.19)]], 6 * k + 1.6, hide, 3); stitches(g, s, [q * 0.4, y(0.36)], [q * 0.66, y(0.21)], mat(tone(c, -0.35)), 3, 0.9, 9) } break
    }
    case 'denim': {
      const body = cloth(c, 'twill'), lt = cloth(tone(c, 0.12), 'twill'), st = mat('#E2A648', { r: 0.8 }); coat(g, s, body, foldsOf(s, B, { pull: 1.15, soft: 1.2 }), { lip: 5 * k + 2 }); band(g, s, s.hem - 3 * k, 24 * k + 3, 4 * k + 1.6, body, 0)
      for (const v of [0.18, 0.84]) for (let i = 0; i < 12; i++) stitches(g, s, [(i / 12) * Math.PI * 2, s.hem - 3 * k + (24 * k + 3) * v], [((i + 1) / 12) * Math.PI * 2, s.hem - 3 * k + (24 * k + 3) * v], st, 5 * k + 2, 0.9, 10)
      patch(g, s, (u, v) => [-0.05 + 0.13 * u, s.hem + 20 * k + v * (H * 0.86 - 20 * k)], body, 4.5, 1, 6, 26); for (const t of [-0.03, 0.06]) stitches(g, s, [t, s.hem + 22 * k], [t, y(0.84)], st, 5.6, 0.9, 10); for (let i = 0; i < 5; i++) pinOn(g, s, 0.015, y(0.1 + i * 0.18), BTN(), metal('#D9A55B'), 5, 7 * k + 1.6)
      for (const q of [-1, 1]) { const a = q * 0.24, b = q * 0.7, yt = y(0.68), yb = y(0.4); patch(g, s, (u, v) => { const t = a + (b - a) * u; return [t, yb + (yt - yb) * v - (1 - v) * 13 * k * (1 - Math.abs(u - 0.5) * 2)] }, body, 5, 1, 14, 12); patch(g, s, (u, v) => { const t = a - q * 0.012 + (b - a + q * 0.024) * u; return [t, yt - 26 * k + (30 * k) * v - (1 - v) * 11 * k * (1 - Math.abs(u - 0.5) * 2)] }, lt, 9, 4.5, 14, 8); pinOn(g, s, (a + b) / 2, yt - 27 * k, BTN(), metal('#D9A55B'), 9.4, 4.6 * k + 1.4); stitches(g, s, [a + q * 0.02, yt - 20 * k], [(a + b) / 2, yt - 31 * k], st, 10, 0.8, 8); stitches(g, s, [(a + b) / 2, yt - 31 * k], [b - q * 0.02, yt - 20 * k], st, 10, 0.8, 8); stitches(g, s, [(a + b) / 2 - q * 0.05, yb - 14 * k], [(a + b) / 2 - q * 0.11, s.hem + 24 * k], st, 2.6, 0.9, 10); stitches(g, s, [(a + b) / 2 + q * 0.05, yb - 14 * k], [(a + b) / 2 + q * 0.02, s.hem + 24 * k], st, 2.6, 0.9, 10); stitches(g, s, [q * 0.12, y(0.8)], [q * 1.05, y(0.77)], st, 2.8, 0.9, 10); stitches(g, s, [Math.PI + q * 0.5, y(0.78)], [Math.PI + q * 0.28, s.hem + 24 * k], st, 2.6, 0.9, 10) }
      stitches(g, s, [Math.PI - 1.1, y(0.78)], [Math.PI + 1.1, y(0.78)], st, 2.8, 0.9, 10); pinOn(g, s, Math.PI, y(0.5), HEART(), cloth(acC, 'fleece'), 3, 36 * k + 6); lapels(g, s, B, lt, 1, scarfed); break
    }
    case 'sweater': {
      const w = fairisle(c, acC), rib = cloth(c, 'rib'), U = Math.max(1, Math.round((2 * Math.PI * s.R((s.hem + s.top) / 2)) / TILE)), n = Math.max(1, Math.round(U / 2)), tex = w.clone(); tex.repeat.set(n / U, TILE / Math.max(300 * k, H * 0.9)); tex.offset.y = 0.02; tex.needsUpdate = true
      const body = mat('#FFFFFF', { map: tex, r: 0.96, b: 'knit' }); coat(g, s, body, foldsOf(s, B, { gather: 0.8, pull: 0.7 }), { y0: s.hem + 12 * k }); band(g, s, s.hem - 12 * k, 40 * k + 4, 11 * k + 2, rib, 6 * k); roll(g, s, ny - nw * (scarfed ? 0.46 : 0.02), nw * 0.1, 14 * k + 6, 24 * k + 7, rib); break
    }
    case 'jersey': {
      const body = mat(c, { r: 0.62, b: 'twill', k: 'hard' }), wh = mat(CREAM, { r: 0.6 }); coat(g, s, body, foldsOf(s, B, { pull: 1, soft: 1.5 }), { lip: 4 * k + 1.5, neck: under(ny - nw * (scarfed ? 0.4 : 0.06), nw * 0.16) }); roll(g, s, ny - nw * (scarfed ? 0.4 : 0.06), nw * 0.16, 5 * k + 2.4, 8 * k + 3, cloth(CREAM, 'rib'))
      const seven = keep('seven2', () => puff(poly([[-0.62, 0.9], [0.66, 0.9], [0.66, 0.5], [0.02, -0.95], [-0.46, -0.95], [0.14, 0.48], [-0.62, 0.48]]), 0.03, 0.03)); pinOn(g, s, 0, y(0.42), seven, wh, 3, 40 * k + 6); pinOn(g, s, Math.PI, y(0.45), seven, wh, 3, 66 * k + 8); pinOn(g, s, -0.46, y(0.72), STAR(), gold, 3, 13 * k + 4); pinOn(g, s, 0.46, y(0.72), HEART(), acc, 3, 9 * k + 3)
      for (const q of [-1, 1]) for (const d of [-0.1, 0.02]) patch(g, s, (u, v) => [q * (Math.PI / 2 + d + u * 0.07), s.hem + 3 + v * H * 0.62], wh, 3, 0.6, 5, 24); for (const v of [0.02, 0.055]) thread(g, s, Array.from({ length: 41 }, (_, i) => [(i / 40) * Math.PI * 2, y(v)] as [number, number]), 0.9, mat(tone(c, -0.3)), 1.6); break
    }
    case 'overalls': {
      const one = B.balls.length < 2, body = cloth(c, 'twill'), lt = cloth(tone(c, 0.1), 'twill'), st = mat('#E2A648', { r: 0.8 }), leg = (t: number, yy: number) => { const low = 1 - clamp((yy - s.hem) / (B.balls[0][3] * 0.95), 0, 1); let d = 1.6 * k * noise(Math.sin(t) * 2, yy * 0.013, Math.cos(t) * 2); for (const a of [0, Math.PI]) { const q = Math.atan2(Math.sin(t - a), Math.cos(t - a)); d -= Math.min(8 * k, s.R(yy) - s.bare(yy) - 1) * low * Math.exp(-((q / 0.09) ** 2)); d += 19 * k * low * Math.exp(-(((Math.abs(q) - 0.46) / 0.28) ** 2)) } return d + 3 * k * low * Math.sin(yy * 0.12 / k + 2 * noise(Math.sin(t) * 2, Math.cos(t) * 2, 1)) * Math.exp(-(((yy - s.hem - 26) / 22) ** 2)) }
      coat(g, s, body, leg, { lip: 4, out: 4 }); thread(g, s, Array.from({ length: 9 }, (_, i) => [0, s.hem + 6 + ((s.top - s.hem - 30 * k) * i) / 8] as [number, number]), 1.2, mat(tone(c, -0.4)), 4); band(g, s, s.top - 20 * k, 22 * k + 3, 4.5 * k + 1, body, 0); for (const v of [0.12, 0.86]) for (let i = 0; i < 12; i++) stitches(g, s, [(i / 12) * Math.PI * 2, s.top - 20 * k + (22 * k + 3) * v], [((i + 1) / 12) * Math.PI * 2, s.top - 20 * k + (22 * k + 3) * v], st, 5.4 * k + 1.4, 0.9, 10)
      const b0 = s.top - 4 * k, b1 = one ? s.top + 84 * k : Math.min(-B.sh.y + 8 * k, s.top + 120 * k), wide = (v: number) => 0.52 - 0.13 * v; patch(g, s, (u, v) => [(u - 0.5) * 2 * wide(v), b0 + v * (b1 - b0)], body, 7, 2, 20, 18); stitches(g, s, [-wide(1) * 0.9, b1 - 9 * k], [wide(1) * 0.9, b1 - 9 * k], st, 8.4, 0.9, 10); for (const q of [-1, 1]) stitches(g, s, [q * wide(0) * 0.92, b0 + 10 * k], [q * wide(1) * 0.9, b1 - 9 * k], st, 8.2, 0.9, 10)
      const p0 = b0 + (b1 - b0) * 0.2, p1 = b0 + (b1 - b0) * 0.72; patch(g, s, (u, v) => [(u - 0.5) * 0.5, p0 + v * (p1 - p0) - (1 - v) * 9 * k * (1 - Math.abs(u - 0.5) * 2)], lt, 12.5, 7, 14, 12); stitches(g, s, [-0.22, p1 - 8 * k], [0.22, p1 - 8 * k], st, 13.6, 0.8, 9); pinOn(g, s, 0, (p0 + p1) / 2 - 4 * k, HEART(), cloth(acC, 'fleece'), 13, 11 * k + 3)
      const yn = -B.neck.y - 26 * k; for (const q of [-1, 1]) { const t1 = q * wide(1) * 0.8; strap(g, s, [[t1, b1 - 14 * k], [q * 0.5, (b1 + yn) / 2 + 6 * k], [q * 0.86, yn], [q * 1.57, yn + 3], [q * 2.25, yn - 8 * k], [q * 2.6, (yn + b0) / 2 + 26 * k], [q * (Math.PI - 0.32), b0 + 4]], 10 * k + 3, 4, body, 1.4, 60); pinOn(g, s, t1, b1 - 11 * k, keep('buckle', () => new T.TorusGeometry(1, 0.17, 10, 4).rotateZ(Math.PI / 4).scale(1, 1.15, 1)), metal('#DDE3E8'), 11.5, 10 * k + 2); pinOn(g, s, t1, b1 - 12 * k, BTN(), metal('#D9A55B'), 9.5, 6.4 * k + 1.4) }
      for (const q of [-1, 1]) { const yt = s.top - 24 * k; patch(g, s, (u, v) => [q * (0.42 + 0.42 * u), yt - 62 * k + v * 58 * k - (1 - v) * 10 * k * (1 - Math.abs(u - 0.5) * 2)], lt, 9.6, 5, 14, 12, 0, leg); patch(g, s, (u, v) => [Math.PI + q * (0.2 + 0.42 * u), yt - 66 * k + v * 60 * k - (1 - v) * 11 * k * (1 - Math.abs(u - 0.5) * 2)], lt, 9.6, 5, 14, 12, 0, leg) } break
    }
    case 'suit': {
      const body = cloth(c, 'twill'), silk = cloth(tone(c, -0.16), 'twill'), wh = cloth('#FDFCF8', 'twill'), tieM = mat(acC, { r: 0.5, b: 'twill', k: 'hard' }), vy = y(0.34), open = (yy: number) => 0.42 * clamp((yy - vy) / (s.top - vy), 0, 1) ** 0.8; coat(g, s, body, foldsOf(s, B, { pull: 0.75, soft: 0.8 }), { lip: 4 * k + 2 })
      patch(g, s, (u, v) => { const yy = vy + v * (s.top - 4 - vy); return [(u - 0.5) * 2 * open(yy) * 1.12, yy] }, wh, 3.4, 1.8, 16, 20); for (const q of [-1, 1]) patch(g, s, (u, v) => { const yy = vy - 4 * k + v * (s.top - 6 - vy), w = 0.27 * Math.sin(Math.PI * clamp(0.1 + v * 0.86, 0, 1)) ** 0.8 * (v > 0.7 && v < 0.76 ? 0.78 : 1) + 0.012; return [q * (open(yy) + w * u), yy] }, silk, 8.5, 3, 10, 28)
      roll(g, s, ny - nw * 0.02, nw * 0.2, 6 * k + 3, 15 * k + 5, wh, { w: 0.7 }); roll(g, s, ny - nw * 0.12, nw * 0.12, 7 * k + 3, 15 * k + 4, silk, { w: 0.9, gap: 0.62 })
      necktie(g, s, tieM, wh, s.top - 34 * k, vy + 4 * k, k)
      thread(g, s, [[0.02, s.hem + 3], [0.02, y(0.17)], [0, vy]], 1.4, mat(tone(c, -0.5)), 2); for (const [t, v] of [[0.07, 0.25], [0.07, 0.1]]) pinOn(g, s, t, y(v), BTN(), gold, 3, 7.6 * k + 1.8); for (const q of [-1, 1]) { patch(g, s, (u, v) => [q * (0.5 + u * 0.34), y(0.15) + v * 17 * k], body, 5, 1, 10, 5); thread(g, s, [[q * 0.5, y(0.15) + 17 * k], [q * 0.84, y(0.15) + 17 * k]], 1.1, mat(tone(c, -0.45)), 5) }
      thread(g, s, [[0.52, y(0.62)], [0.78, y(0.645)]], 2.4, silk, 3); { const p = pinOn(g, s, 0.65, y(0.66), keep('sq3', () => puff(poly([[-1, -0.6], [1, -0.6], [0.72, 0.5], [0.18, -0.05], [-0.28, 0.86]]), 0.12, 0.08)), wh, 3, 13 * k + 3); p.rotateZ(0.08) } thread(g, s, [[Math.PI, s.hem + 3], [Math.PI, y(0.3)]], 1.4, mat(tone(c, -0.5)), 2); break
    }
    case 'bisht': {
      const wh = cloth('#FCF9F1', 'twill'), cape = cloth(c, 'twill'), under: Skin = s, gap = 0.36; coat(g, under, wh, foldsOf(s, B, { pull: 0.6 }), { out: -3 * k - 1, lip: 4, y0: s.hem - 0 }); roll(g, s, ny - nw * 0.01, nw * 0.12, 5 * k + 3, 15 * k + 4, wh); for (let i = 0; i < 4; i++) pinOn(g, s, 0, y(0.9 - i * 0.13), BTN(), cr, 1, 4 * k + 1.4); thread(g, s, [[0.03, y(0.42)], [0.03, s.top - 6]], 0.9, mat('#D9D2C2'), 0.4)
      const f = foldsOf(s, B, { pull: 1.1, soft: 1.6 }), long = (t: number, yy: number) => f(t, yy) + (1 - (yy - s.hem) / H) * 4.5 * k * Math.sin(t * 9 + 1.5 * noise(Math.sin(t) * 2, Math.cos(t) * 2, 1)); coat(g, s, cape, long, { from: gap, to: Math.PI * 2 - gap, lip: 5 * k + 2, out: 6 * k + 2, nx: 140, neck: () => ny - nw * 0.17 })
      const trim = metal('#E3AC45'), zari = cloth('#E3AC45', 'rib'); for (const q of [-1, 1]) { patch(g, s, (u, v) => [q * (gap - 0.012 + u * 0.115), s.hem + 1 + v * (H - 6 - nw * 0.2)], zari, 13 * k + 2, 7 * k + 2, 8, 44); for (const d of [0.0, 0.103]) thread(g, s, Array.from({ length: 13 }, (_, i) => [q * (gap - 0.004 + d), s.hem + 4 + ((H - 10 - nw * 0.2) * i) / 12] as [number, number]), 1.9 * k + 0.5, trim, 12.6 * k + 2); for (let i = 0; i < 9; i++) pinOn(g, s, q * (gap + 0.045), y(0.84 - i * 0.075), keep('dia', () => puff(poly([[0, 1], [0.62, 0], [0, -1], [-0.62, 0]]), 0.2, 0.12)), trim, 13 * k + 2, 5.4 * k + 1) }
      roll(g, s, ny - nw * 0.2, nw * 0.06, 6 * k + 5, 8 * k + 3, zari, { w: 0.8, gap: gap + 0.02 }); for (const q of [-1, 1]) { const p = s.at(q * (gap + 0.03), y(0.56), 13 * k); add(g, loft([[p.x, p.y, p.z], [p.x + q * 3, p.y - 26 * k, p.z + 3], [p.x, p.y - 56 * k, p.z + 1]], 1.9, 12, 7), trim); S(g, [6 * k + 1.6, 8 * k + 1.6, 6 * k + 1.6], trim, p.x, p.y - 60 * k, p.z + 1, 16); add(g, keep('tassel2', () => lathe([[0, 0], [5, -1], [4.4, -6], [8, -30], [6, -32], [0, -32]], 18)), mat('#E3AC45', { r: 0.8, b: 'rib' }), p.x, p.y - 66 * k, p.z + 1).scale.setScalar(k * 0.9 + 0.2) } break
    }
  }
  void at
}
/** A roll of cloth resting on him all round the neck: `dip` lowers it in front, `thick` is how far it stands out, `tall` how high. */
export const roll = (g: T.Object3D, s: Skin, y0: number, dip: number, thick: number, tall: number, m: T.Material, o: { w?: number; gap?: number } = {}) => {
  const gap = o.gap ?? 0, q = sheet(g, m, seg(84), seg(16), (u, v) => { const t = gap ? gap + u * (Math.PI * 2 - gap * 2) : u * Math.PI * 2 - Math.PI, tt = Math.atan2(Math.sin(t), Math.cos(t)), f = Math.exp(-((tt / (o.w ?? 0.9)) ** 2)), y = y0 - dip * f, a = v * Math.PI * 2, c = Math.cos(a), h = Math.sin(a), e = gap ? Math.min(1, Math.min(u, 1 - u) * 14) ** 0.5 : 1, R = s.at(t, y, thick * 0.3), q = e * thick * Math.abs(c) ** 0.8 * Math.sign(c), yy = e * tall * Math.abs(h) ** 0.9 * Math.sign(h), n = Math.hypot(R.x - s.X(y), R.z / DEPTH), k = (n + q) / n; return V(s.X(y) + (R.x - s.X(y)) * k, y + yy, R.z * k) }, 2 * Math.PI * s.R(y0), tall * 3, true)
  return q
}
/** Knot, blade and the two points of a shirt collar. */
export const necktie = (g: T.Object3D, s: Skin, m: T.Material, wh: T.Material, kt: number, y0: number, k: number) => {
  const wd = (v: number) => (v < 0.12 ? (v / 0.12) * 0.115 : 0.115 - 0.065 * ((v - 0.12) / 0.88)); patch(g, s, (u, v) => [(u - 0.5) * 2 * Math.max(0.004, wd(v)), y0 + v * (kt - y0)], m, 11 * k + 1, 4.5, 14, 30); pinOn(g, s, 0, kt + 2 * k, keep('knot3', () => puff(poly([[-1, 0.66], [1, 0.66], [0.62, -0.72], [-0.62, -0.72]]), 0.4, 0.3)), m, 9 * k, 14 * k + 2)
  for (const q of [-1, 1]) patch(g, s, (u, v) => [q * (0.03 + 0.34 * u * (0.35 + 0.65 * v)), kt - 14 * k + v * 34 * k + u * 6 * k], wh, 15 * k, 8 * k, 10, 8)
}
/** Where a coat ends round the neck, just under its collar. */
const under = (y0: number, dip: number, w = 0.9) => (t: number) => y0 - dip * Math.exp(-((t / w) ** 2)) + 3
/** Turned-down collar with two points. */
const lapels = (g: T.Object3D, s: Skin, B: Body, m: T.Material, r: number, scarfed: boolean) => {
  const w = B.neck.w * r * (scarfed ? 1.08 : 1), y = -B.neck.y - (scarfed ? B.neck.w * 0.34 : 2)
  sheet(g, m, seg(72), seg(11), (u, v) => { const tt = (u - 0.5) * 2 * 3.03 + Math.PI, open = Math.max(0, 1 - Math.min(u, 1 - u) / 0.2), drop = 0.36 + 0.42 * open ** 1.6, h = y + w * (0.17 * Math.sin(Math.min(1, v * 3) * Math.PI * 0.5) - drop * Math.max(0, v - 0.18) - 0.12 * Math.cos(tt)), rr = Math.max(w * (0.93 + 0.36 * v ** 0.8), (s.R(h) + 3 + 4 * v) * (v < 0.2 ? 0.96 : 1)); return V(Math.sin(tt) * rr, h, Math.cos(tt) * rr * DEPTH) }, 2 * Math.PI * w, w * 0.7, false, true)
  void deg
}
/** The jumper's pattern, one stitch to a square, as a knitter would chart it. */
const CHART = ['............', '#.#.#.#.#.#.', '.#.#.#.#.#.#', '............', '++++++++++++', '............', '..#.....#...', '.###...###..', '#####.#####.', '.###...###..', '..#.....#...', '............', '++++++++++++', '+...+...+...', '..+...+...+.', '++++++++++++', '............', '.....#......', '..#..#..#...', '...#.#.#....', '#...###...#.', '.#########..', '#...###...#.', '...#.#.#....', '..#..#..#...', '.....#......', '............', '++++++++++++', '............', '#.#.#.#.#.#.', '............', '..#.....#...', '............', '......#.....', '............', '..#.....#...', '............', '......#.....', '............', '............']
const fairisle = (c: string, a: string) => paint(`isle:${c}:${a}`, 12 * 16, CHART.length * 16, x => { const n = CHART.length; x.fillStyle = c; x.fillRect(0, 0, 192, n * 16); const st = (i: number, j: number, col: string) => { x.fillStyle = col; x.beginPath(); const X = i * 16, Y = (n - 1 - j) * 16; x.moveTo(X + 8, Y + 21); x.lineTo(X - 0.5, Y + 9); x.lineTo(X - 0.5, Y - 3); x.lineTo(X + 8, Y + 7); x.lineTo(X + 16.5, Y - 3); x.lineTo(X + 16.5, Y + 9); x.closePath(); x.fill() }; CHART.forEach((r, j) => [...r].forEach((v, i) => { if (v === '#') st(i, j, CREAM); if (v === '+') st(i, j, a) })) })

/** Sleeve along the arm, with the creases of a bent elbow. `Q` walks from the shoulder to the hand. */
export const sleeve = (o: T.Object3D, id: string, Q: (t: number) => P3, r: number, dyC: string, acC: string) => {
  const t1 = id === 'jersey' ? 0.4 : 0.7, col = id === 'varsity' ? CREAM : id === 'denim' ? mix(dyC, DENIM, 0.7) : dyC, m = id === 'puffer' ? mat(col, { r: 0.5, b: 'fleece', k: 'hard' }) : id === 'varsity' ? mat(col, { r: 0.55 }) : id === 'jersey' ? mat(col, { r: 0.62, b: 'twill', k: 'hard' }) : cloth(col, id === 'sweater' ? 'knit' : id === 'hoodie' ? 'fleece' : 'twill'), c = new T.CatmullRomCurve3([-0.12, 0.12, 0.36, 0.6, 0.82, 1].map(v => V(...(v < 0 ? (() => { const a = Q(0), b = Q(0.12); return [a[0] * 2 - b[0], a[1] * 2 - b[1], a[2] * 2 - b[2]] as P3 })() : Q(v * t1))))), nx = seg(24), ny = seg(38), F = c.computeFrenetFrames(ny, false), L = c.getLength()
  const wide = (v: number) => (id === 'bisht' ? r * (1.15 + 0.75 * v * v) : id === 'jersey' ? r * (1.18 + 0.12 * v) : id === 'suit' || id === 'denim' ? r * (1.2 - 0.12 * v) : r * (1.24 - 0.12 * v))
  const wr = (v: number, a: number) => { if (id === 'puffer') { const q = v * 5, e = Math.sin((q - Math.floor(q)) * Math.PI) ** 0.55; return r * (0.2 * e - 0.05) + r * 0.05 * noise(a * 3, q, 1) } const soft = id === 'suit' ? 0.55 : id === 'bisht' ? 0.5 : 1; let d = 0; for (const [p, w, h, ph] of [[0.3, 0.05, 0.08, 0], [0.44, 0.042, 0.11, 1.3], [0.56, 0.045, 0.1, 2.2], [0.68, 0.04, 0.08, 3.4], [0.82, 0.045, 0.13, 0.6], [0.93, 0.04, 0.11, 2]] as const) { const q = v - p - 0.05 * Math.sin(a + ph); d += h * Math.exp(-((q / w) ** 2)) * (0.65 + 0.35 * Math.cos(a * 1 + ph * 2)) } return r * soft * d + r * 0.03 * noise(Math.cos(a) * 2, v * 7, Math.sin(a) * 2) }
  sheet(o, m, nx, ny, (u, v) => { const j = Math.round(v * ny), a = u * Math.PI * 2, p = c.getPointAt(v), q = wide(v) + wr(v, a), open = id === 'bisht' || id === 'jersey'; void open; return p.addScaledVector(F.normals[j], Math.cos(a) * q).addScaledVector(F.binormals[j], Math.sin(a) * q) }, 2 * Math.PI * r * 1.15, L, true)
  // the end of the sleeve
  const e = c.getPointAt(1), d = c.getTangentAt(1), q0 = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d), end = (geo: T.BufferGeometry, mm: T.Material, s: number, tall = s) => { const q = add(o, geo, mm, e.x, e.y, e.z); q.quaternion.copy(q0); q.scale.set(s, tall, s); return q }, R = wide(1)
  const cuff = keep('cuff3', () => lathe([[0.55, -0.62], [0.96, -0.62], [1.09, -0.4], [1.1, 0], [1.09, 0.42], [0.99, 0.62], [0.72, 0.6], [0.66, 0.35], [0, 0.3]], 40)), dark = mat(tone(col, -0.6), { r: 1, side: true })
  if (id === 'suit') { end(cuff, mat('#FDFCF8', { r: 0.6 }), R * 0.9, 17); for (const v of [0, 1]) { const b = V(0, -8 - v * 9, R * 0.98).applyQuaternion(q0).add(e); S(o, 3.2, metal(), b.x, b.y, b.z, 12) } }
  else if (id === 'jersey') { end(keep('sleeveend', () => lathe([[0, -0.3], [0.6, -0.1], [0.92, 0.35], [1.02, 0.5], [1.07, 0.3], [1.06, -0.4]], 40)), mat(CREAM, { r: 0.6, side: true }), R * 1.03, 15) }
  else if (id === 'bisht') { end(keep('sleeveend', () => lathe([[0, -0.3], [0.6, -0.1], [0.92, 0.35], [1.02, 0.5], [1.07, 0.3], [1.06, -0.4]], 40)), mat('#E3AC45', { r: 0.25, k: 'metal', side: true }), R * 1.01, 13); end(keep('hollow', () => lathe([[0, 0.1], [0.9, 0.3]], 32, false)), dark, R * 0.98, 13) }
  else if (id === 'denim') { end(cuff, m, R * 0.98, 24); end(keep('cuffline', () => ring(1.11, 0.014, 40)), mat('#E2A648'), R * 0.98, 24) }
  else { const mm = id === 'puffer' ? cloth(tone(col, -0.3), 'rib') : cloth(id === 'varsity' ? CREAM : tone(col, -0.06), 'rib'); end(cuff, mm, R * (id === 'puffer' ? 0.8 : 0.92), 26); if (id === 'varsity') for (const v of [-0.22, 0.2]) { const s2 = end(keep('cuffst', () => ring(1.1, 0.05, 40)), cloth(acC, 'rib'), R * 0.92, 26); s2.position.addScaledVector(d, v * 26) } }
  void gloss
}
