import * as T from 'three'
import type { Man, Nudge } from '../../shared/scene'
import { DYES, type Dye } from '../../shared/ids'
import { bodyOf, elbow, handsOf, HEADP, type Body, type Hand } from '../art/man'
import { HOLD_AT } from '../art/items'
import { add, box, cloth, deg, fuse, fuzz, gloss, heartShape, keep, lathe, loft, mat, mold, noise, paint, poly, puff, ring, S, smooth, starShape, tone, V, type P3 } from './kit'
import { itemTexture } from './pics'

/**
 * The snowman as a real solid: matte snow balls, coal, a carrot, and clothes cut to fit whatever pile the player builds.
 * Uses the same anchor sheet as the flat drawing (bodyOf), so pins, handles and the camera line up with it exactly.
 */
type Ball = [number, number, number, number]
const CREAM = '#FFF6E6', GOLD = '#F0B94A', CRAN = '#C93F42', COAL = '#2A3038', BARK = '#6B4634', CARROT = '#F07F2E', DENIM = '#5684A8'
const dye = (k: string) => DYES[k as Dye]
const mix = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
let snowCol = '#F6F9FC'
const snow = () => mat(snowCol, { r: 0.97, b: 'snow', bs: 0.75, vc: true })
const DEPTH = 0.97

const rolled = new Map<string, T.BufferGeometry>()
/** A hand-rolled ball: a little lumpy, darker where another ball sits on it. */
const snowball = (g: T.Object3D, [x, y, rx, ry]: Ball, seed: number, near: Ball[]) => {
  const memo = JSON.stringify([x, y, rx, ry, seed, near]), had = rolled.get(memo); if (had) { const m = add(g, had, snow(), x, -y, 0); m.scale.set(rx, ry, rx * DEPTH); return m }
  const geo = smooth(mold(new T.SphereGeometry(1, 56, 40), p => p.multiplyScalar(1 + 0.012 * noise(p.x * 2.2 + seed, p.y * 2.2, p.z * 2.2) + 0.005 * noise(p.x * 6, p.y * 6 + seed, p.z * 6)))), P = geo.attributes.position, col = new Float32Array(P.count * 3)
  for (let i = 0; i < P.count; i++) {
    const wx = x + P.getX(i) * rx, wy = -y + P.getY(i) * ry, wz = P.getZ(i) * rx * DEPTH; let ao = 1
    for (const b of near) { const d = Math.hypot((wx - b[0]) / b[2], (wy + b[1]) / b[3], wz / b[2]) - 1; ao *= 1 - 0.34 * Math.exp(-Math.max(0, d) * 7) }
    ao *= 1 - 0.2 * Math.exp(-Math.max(0, wy) / 30)
    col[i * 3] = ao; col[i * 3 + 1] = ao * 0.93 + 0.07; col[i * 3 + 2] = ao * 0.8 + 0.2
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3)); if (rolled.size > 60) rolled.clear(); rolled.set(memo, geo); const m = add(g, geo, snow(), x, -y, 0); m.scale.set(rx, ry, rx * DEPTH); return m
}
/** Points on a ball. u is across (-1..1), v is down (-1..1), as in the flat pattern sheets. */
const onBall = (b: Ball, u: number, v: number, out = 1): T.Vector3 => { const c = Math.sqrt(Math.max(0.0001, 1 - v * v)), s = Math.max(-1, Math.min(1, u / c)), z = Math.sqrt(1 - s * s); return V(b[0] + s * c * b[2] * out, -b[1] - v * b[3] * out, z * c * b[2] * DEPTH * out) }
const facing = (b: Ball, p: T.Vector3) => { const n = V((p.x - b[0]) / b[2] ** 2, (p.y + b[1]) / b[3] ** 2, p.z / (b[2] * DEPTH) ** 2).normalize(); return new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n) }
/** Pin a flat thing onto a ball, lying against it. `back` mirrors it to the other side. */
const stick = (g: T.Object3D, b: Ball, u: number, v: number, geo: T.BufferGeometry, m: T.Material, out = 1.06, k = 1, back = false) => { const p = onBall(b, u, v, out), q = add(g, geo, m); q.position.copy(p); q.quaternion.copy(facing(b, p)); q.scale.setScalar(k); if (back) { q.position.set(2 * b[0] - p.x, p.y, -p.z); q.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI)) } return q }
const seam = (g: T.Object3D, b: Ball, pts: [number, number][], r: number, m: T.Material, out = 1.06, back = false) => { const c = pts.map(([u, v]) => { const p = onBall(b, u, v, out); return (back ? [2 * b[0] - p.x, p.y, -p.z] : [p.x, p.y, p.z]) as P3 }); return add(g, loft(c, r, Math.max(8, pts.length * 5), 8), m) }
/** Cloth panel that follows the ball: `at(s,t)` maps the unit square to the pattern sheet. */
const panel = (g: T.Object3D, b: Ball, at: (s: number, t: number) => [number, number], m: T.Material, o = 1.09, base = 1.045, back = false, nx = 18, ny = 14) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const s = i / nx, t = j / ny, [u, v] = at(s, t), e = Math.min(1, Math.min(s, 1 - s) * nx * 0.6, Math.min(t, 1 - t) * ny * 0.6), p = onBall(b, u, v, base + (o - base) * Math.sqrt(e)); pos.push(back ? 2 * b[0] - p.x : p.x, p.y, back ? -p.z : p.z); uv.push(s, 1 - t); if (i && j) { const q = j * (nx + 1) + i; idx.push(q, q - nx - 1, q - 1, q - 1, q - nx - 1, q - nx - 2) } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals()
  // mirrored panels come out inside-out; turn them the right way
  { const mid = Math.floor(ny / 2) * (nx + 1) + Math.floor(nx / 2), n = geo.attributes.normal, q = geo.attributes.position; if ((q.getX(mid) - b[0]) * n.getX(mid) + (q.getY(mid) + b[1]) * n.getY(mid) + q.getZ(mid) * n.getZ(mid) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t } geo.setIndex(idx); geo.computeVertexNormals() } }
  return add(g, geo, m)
}
/** A garment shell over one ball, from the neck down to `hem`. `wave` swells it (quilting). */
const shell = (g: T.Object3D, b: Ball, hem: number, m: T.Material, k = 1.05, from = -1, wave?: (v: number, a: number) => number) => {
  const a = Math.acos(-from), z = Math.acos(-hem), geo = new T.SphereGeometry(1, 64, 40, 0, Math.PI * 2, a, z - a), H = -Math.cos(z)
  mold(geo, p => { const q = wave ? wave(-p.y, Math.atan2(p.x, p.z)) : 0, drape = 1 + 0.012 * noise(p.x * 3, p.y * 3, p.z * 3); p.multiplyScalar((k + q) * drape) }); smooth(geo)
  const q = add(g, geo, m, b[0], -b[1], 0); q.scale.set(b[2], b[3], b[2] * DEPTH); void H; return q
}
const hoop = (g: T.Object3D, b: Ball, v: number, t: number, m: T.Material, k = 1.05, tall = 1) => { const c = Math.sqrt(1 - v * v) * k, q = add(g, keep(`hoop${(t / (c * b[2])).toFixed(3)}:${tall}`, () => new T.TorusGeometry(1, t / (c * b[2]), 12, 64).rotateX(Math.PI / 2).scale(1, tall * c * b[2], 1)), m, b[0], -b[1] - v * b[3] * k, 0); q.scale.set(c * b[2], 1, c * b[2] * DEPTH); return q }
const stripe = (g: T.Object3D, b: Ball, v0: number, v1: number, m: T.Material, k = 1.062) => shell(g, b, v1, m, k, v0)

// ---------- face: head space, 112 units to the cheek ----------
const hz = (x: number, y: number, hr: number) => 112 * DEPTH * Math.sqrt(Math.max(0.02, 1 - (x / 112) ** 2 - (y / hr) ** 2))
type Face = { g: T.Group; hr: number; m: Man }
const NONE: Nudge = [0, 0, 1, 0, 0]
/** A piece on the face. It can travel all the way round the head; its depth follows the snow under it. */
const slot = (f: Face, k: 'mouth' | 'nose' | 'glasses') => {
  const a = f.m.adj[k] ?? NONE, h = HEADP[k], up = a[4], w = new T.Group(), o = new T.Group(); w.name = '!p:' + k; w.rotation.y = a[0] * deg; f.g.add(w); o.position.set(h.px, -(h.py + a[1]), 0); o.scale.setScalar(a[2]); o.rotation.z = -a[3] * deg; w.add(o)
  const real = (x: number, y: number): [number, number] => { const t = -a[3] * deg, lx = x - h.px, ly = -(y - h.py); return [h.px + (lx * Math.cos(t) - ly * Math.sin(t)) * a[2], h.py + a[1] - (lx * Math.sin(t) + ly * Math.cos(t)) * a[2]] }
  return { o, real, put: (x: number, y: number, out = 0): P3 => { const [X, Y] = real(x, y); return [x - h.px, -(y - h.py), (hz(X, Y, f.hr) + out + up) / a[2]] } }
}
const normalAt = (x: number, y: number, hr: number) => V(x / 112, (-y / hr) * (112 / hr), hz(x, y, hr) / 112).normalize()
const lean = (q: T.Object3D, x: number, y: number, hr: number) => q.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), normalAt(x, y, hr)))
const arcOn = (put: (x: number, y: number, o?: number) => P3, pts: [number, number][], r: number | number[], out = 1) => loft(pts.map(([x, y]) => put(x, y, out)), r, 22, 10)
const EX = 36, EY = -14
/** Each eye is a piece of its own; moving the pair moves both. */
const eyes = (f: Face) => {
  const A = f.m.adj.eyes ?? NONE, tint = f.m.eyeC ? dye(f.m.eyeC) : '', coal = mat(tint || COAL, { r: 0.45 }), shine = mat('#FFFFFF', { r: 0.3, e: '#FFFFFF', ei: 0.6 }), dark = mat(tint ? tone(tint, -0.55) : '#1B222B', { r: 0.14 }), iris = mat(tint ? tone(tint, 0.15) : '#4E86A8', { r: 0.4 }), line = mat(tint || '#232A33', { r: 0.6 })
  const at = (q: number, fn: (e: T.Group) => void) => {
    if (f.m.off.includes(q < 0 ? 'eyeL' : 'eyeR')) return
    const n = (q < 0 ? f.m.adj.eyeL : f.m.adj.eyeR) ?? NONE, t = -A[3] * deg, lx = q * EX * A[2], X = lx * Math.cos(t), Y = Math.max(-f.hr * 0.93, Math.min(f.hr * 0.93, EY + A[1] + n[1] - lx * Math.sin(t)))
    const w = new T.Group(), p = new T.Group(), e = new T.Group(); w.name = q < 0 ? '!p:eyeL' : '!p:eyeR'; w.rotation.y = (A[0] + n[0]) * deg; f.g.add(w); p.position.set(X, -Y, hz(X, Y, f.hr) + A[4] + n[4]); p.rotation.z = -(A[3] + n[3]) * deg; lean(p, X, Y, f.hr); p.scale.setScalar(A[2] * n[2]); w.add(p); e.name = '!lid'; p.add(e); fn(e)
  }
  const loc = (x: number, y: number, o = 1): P3 => [x, y, o - (x * x + y * y) / 224], arcs = (e: T.Group, pts: [number, number][], r: number | number[]) => add(e, loft(pts.map(([x, y]) => loc(x, y)), r, 18, 10), line)
  const dot = (e: T.Group) => { S(e, [11, 12.5, 8], coal, 0, 0, 1); S(e, 2.6, shine, -3.6, 4.4, 8, 12) }
  const spark = (e: T.Group) => { S(e, [16.5, 19.5, 9], dark, 0, 0, 1); S(e, [11, 7, 3], iris, 0.5, -9, 6.6, 20); S(e, [5.6, 6.2, 2.6], shine, -5, 7, 8.2, 14); S(e, 2.7, shine, 5.6, -3.6, 8.6, 12) }
  const arc = (up: number) => (e: T.Group) => { arcs(e, [[-15, -6 * up], [-8, 6 * up], [0, 10 * up], [8, 6 * up], [15, -6 * up]], [2.6, 4, 4, 4, 2.6]) }
  const kinds: Record<string, (e: T.Group) => void> = {
    dot, spark, happy: arc(1),
    sleepy: e => { arc(-0.8)(e); for (const d of [-9, 0, 9]) arcs(e, [[d, -9 + Math.abs(d) * 0.2], [d * 1.35, -16 + Math.abs(d) * 0.3]], 1.9) },
    star: e => { add(e, keep('est', () => puff(starShape(20, 0.52), 5, 4)), mat(tint || GOLD, { r: 0.35 }), 0, 0, 3) },
    heart: e => { add(e, keep('eht', () => puff(heartShape(17), 5, 5)), gloss(tint || '#D8434A'), 0, 0, 3); S(e, [4, 3, 2], shine, -7, 6, 11, 12) },
    side: e => { S(e, [18, 19, 8], mat('#FFFFFF', { r: 0.35 })); S(e, [8.5, 9.5, 4], dark, 6.5, -2, 6.6, 20); S(e, 2.5, shine, 3.5, 2, 10, 12) },
    cool: e => { const c = add(e, keep('ecl', () => mold(new T.SphereGeometry(1, 32, 24), p => { if (p.y > 0.2) p.y = 0.2 })), dark, 0, 0, 1); c.scale.set(17, 19, 8); add(e, keep('elid', () => box(40, 7, 8, 3)), line, 0, 5, 5); S(e, 3, shine, -5, -3, 8.6, 12) },
    button: e => { add(e, keep('ebt', () => lathe([[0, 0], [15, 0], [18, 3], [17, 7], [12, 6], [0, 5]], 32).rotateX(Math.PI / 2)), mat(tint || '#3E6E8E', { r: 0.4 })); for (const a of [45, -45]) add(e, keep('estr', () => loft([[-6, 0, 0], [0, 0, 2], [6, 0, 0]], 1.7, 8, 8)), mat(CREAM), 0, 0, 7).rotation.z = a * deg }
  }
  const k = f.m.eyes === 'wink' ? spark : kinds[f.m.eyes] ?? dot; at(-1, k); at(1, f.m.eyes === 'wink' ? arc(1) : k)
}
const mouth = (f: Face) => {
  const { o, put, real } = slot(f, 'mouth'), Y = 44, line = mat('#232A33', { r: 0.6 }), curve = (p: [number, number][], r: number | number[] = [2.4, 3.6, 3.8, 3.6, 2.4]) => add(o, arcOn(put, p, r), line)
  const smile = (w: number, d: number) => curve([[-w, Y - 6], [-w * 0.55, Y - 6 + d * 0.72], [0, Y - 6 + d], [w * 0.55, Y - 6 + d * 0.72], [w, Y - 6]])
  switch (f.m.mouth) {
    case 'coal': ([[-34, -9], [-18, 2], [0, 6], [18, 2], [34, -9]] as const).forEach(([x, d], i) => { const p = put(x, Y + d, 1); S(o, [6 + (i % 2), 5.6, 4.6], mat(COAL, { r: 0.55, b: 'snow', bs: 1 }), ...p, 14) }); break
    case 'grin': {
      const w = 31, s = new T.Shape(); s.moveTo(-w, 8); s.quadraticCurveTo(0, 1, w, 8); s.quadraticCurveTo(w - 3, -24, 0, -25); s.quadraticCurveTo(-w + 3, -24, -w, 8)
      const e = new T.Group(); e.position.set(...put(0, Y, 0)); lean(e, ...real(0, Y), f.hr); o.add(e); add(e, keep('grin', () => puff(s, 3, 3)), mat('#7A2633', { r: 0.7 })); S(e, [15, 8, 3], mat('#EF8E88', { r: 0.5 }), 0, -17, 4.6, 20); add(e, keep('teeth', () => box(42, 8, 5, 3.5)), mat('#FFFFFF', { r: 0.35 }), 0, 1.5, 4); break
    }
    case 'smirk': curve([[-19, Y + 2], [-4, Y + 7], [12, Y + 4], [26, Y - 9]], [2.2, 3.6, 3.8, 3.2]); break
    case 'oh': { const p = put(0, Y + 3, 0); S(o, [11, 13, 5], mat('#7A2633', { r: 0.6 }), ...p); break }
    case 'cat': curve([[-25, Y - 3], [-20, Y + 7], [-11, Y + 9], [-3, Y + 5], [0, Y - 2]], 3.1); curve([[0, Y - 2], [3, Y + 5], [11, Y + 9], [20, Y + 7], [25, Y - 3]], 3.1); break
    case 'tongue': smile(28, 20); { const p = put(13, Y + 14, 2), t = S(o, [11, 15, 5], mat('#F07F80', { r: 0.4 }), p[0], p[1], p[2], 24); t.rotation.x = 0.35 } break
    case 'flat': curve([[-18, Y + 3], [0, Y + 2], [19, Y + 3]], [2.4, 3.6, 2.4]); break
    default: smile(25, 17)
  }
}
const nose = (f: Face) => {
  const { o, put } = slot(f, 'nose'), p = put(2, 12, -6), tint = f.m.noseC ? dye(f.m.noseC) : '', m = mat(tint || CARROT, { r: 0.6 }), k = f.m.nose
  if (k === 'cherry') { const q = put(0, 12, 6); S(o, 15, gloss(tint || CRAN), ...q); S(o, [4, 3, 2], mat('#FFFFFF', { e: '#FFFFFF', ei: 0.5 }), q[0] - 5, q[1] + 6, q[2] + 12, 10); return }
  // points out of the face and off to the side, so it reads from the front too
  const g = new T.Group(); g.position.set(...p); g.rotation.set(0.1, 47 * deg, 0, 'YXZ'); o.add(g)
  const L = k === 'long' ? 170 : k === 'stub' ? 44 : k === 'baby' ? 58 : 98, R = k === 'baby' ? 12 : k === 'stub' ? 15 : 14.5
  const path: P3[] = k === 'bent' ? [[0, 0, 0], [0, 2, 38], [0, -9, 70], [0, 8, 112]] : [[0, 0, 0], [0, 0.5, L * 0.35], [0, -1, L * 0.7], [0, -3, L]], rad = k === 'stub' ? [R, R * 1.02, R * 0.88, R * 0.55] : [R, R * 0.94, R * 0.6, R * 0.16]
  add(g, loft(path, rad, 24, 18), m)
  const c = new T.CatmullRomCurve3(path.map(q => V(...q)))
  for (const [t, a] of [[0.2, 0.6], [0.38, 2.4], [0.55, 0.2], [0.72, 2]] as const) { const q = c.getPointAt(t), i = t * 3, j = Math.floor(i), r = rad[j] + (rad[j + 1] - rad[j]) * (i - j), e = add(g, keep(`cr${r.toFixed(1)}`, () => new T.TorusGeometry(r * 0.985, 0.9, 6, 20, 2)), mat(tint ? tone(tint, -0.3) : '#C95C1E', { r: 0.8 })); e.position.copy(q); e.rotation.z = a }
  if (k === 'baby') for (const a of [-0.5, 0.1, 0.7]) { const l = add(g, loft([[0, 8, 10], [Math.sin(a) * 9, 18, 8], [Math.sin(a) * 18, 26, 12]], [2.6, 3.6, 1], 8, 8), mat('#5C9A4E')); l.castShadow = false }
}
/** Blush is painted on a thin skin over the head, so it wraps with the cheek. */
const cheeks = (f: Face) => {
  if (f.m.cheeks === 'none') return
  const fr = f.m.cheeks === 'freckle', tex = paint('blush' + fr, 128, 128, c => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 60); g.addColorStop(0, `rgba(240,140,135,${fr ? 0.5 : 0.8})`); g.addColorStop(0.55, `rgba(240,140,135,${fr ? 0.3 : 0.5})`); g.addColorStop(1, 'rgba(240,140,135,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); if (fr) { c.fillStyle = '#B5644B'; for (const [x, y] of [[42, 50], [70, 58], [50, 82], [84, 80]]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill() } } })
  const m = mat('#FFFFFF', { map: tex, o: 0.999, r: 1 }); m.depthWrite = false
  const A = f.m.adj.cheeks ?? NONE, g = new T.Group(); g.name = '!p:cheeks'; g.rotation.y = A[0] * deg; f.g.add(g)
  for (const q of [-1, 1]) { const b: Ball = [0, 0, 112, f.hr], w = 0.21 * A[2], h = 0.16 * A[2], v0 = Math.max(-0.8, Math.min(0.8, 0.24 + A[1] / f.hr)), p = panel(g, b, (s, t) => [q * 0.6 + (s - 0.5) * 2 * w, v0 + (t - 0.5) * 2 * h], m, 1.022 + A[4] / 112, 1.022 + A[4] / 112); p.castShadow = p.receiveShadow = false; p.renderOrder = 2 }
}
const glasses = (f: Face, c: string) => {
  const k = f.m.glasses; if (k === 'none') return
  const { o, put } = slot(f, 'glasses'), fr = mat(tone(c, -0.12), { r: 0.35 }), dark = mat('#2A3440', { r: 0.3 }), X = 39, z0 = put(0, -13, 0)[2] + 8, g = new T.Group(); g.position.z = z0; o.add(g)
  const lens = (geo: T.BufferGeometry, x: number, m: T.Material) => { const q = add(g, geo, m, x, 0, 0); q.castShadow = false; return q }, glass = mat('#DCEFF8', { r: 0.1, o: 0.28 })
  const temples = (m: T.Material, x = 72) => { for (const q of [-1, 1]) add(g, loft([[q * x, 3, -3], [q * 104, 5, -z0 * 0.55], [q * 113, 2, -z0]], 2.8, 14, 8), m) }, bridge = (m: T.Material, r = 2.8) => add(g, loft([[-9, 2, 0], [0, 6, 2], [9, 2, 0]], r, 10, 8), m)
  const hollow = (s: T.Shape, n: number) => { const pts = s.getPoints(18), geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts.slice(0, -1).map(p => V(p.x, p.y, 0)), true), 60, n, 8, true); return geo }
  const pair = (s: () => T.Shape, key: string, m: T.Material, l: T.Material, solid = false) => { for (const q of [-1, 1]) { if (solid) lens(keep(key, () => puff(s(), 3, 2.5)), q * X, l); else { lens(keep(key + 'l', () => new T.ShapeGeometry(s(), 16)), q * X, l); add(g, keep(key, () => hollow(s(), 3.4)), m, q * X, 0, 0) } } temples(m); bridge(m) }
  const circle = (r: number) => () => { const s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s }
  switch (k) {
    case 'round': pair(circle(29), 'gr', fr, glass); break
    case 'square': pair(() => { const s = new T.Shape(), w = 30, h = 22, r = 10; s.absarc(w - r, h - r, r, 0, 1.57, false); s.absarc(-w + r, h - r, r, 1.57, 3.14, false); s.absarc(-w + r, -h + r, r, 3.14, 4.71, false); s.absarc(w - r, -h + r, r, 4.71, 6.28, false); s.closePath(); return s }, 'gq', fr, glass); break
    case 'heart': pair(() => heartShape(31), 'gh', fr, mat(mix(c, '#ffffff', 0.15), { r: 0.15 }), true); break
    case 'starry': pair(() => starShape(32, 0.58), 'gs', fr, mat(mix(c, '#ffffff', 0.12), { r: 0.15 }), true); break
    case 'shades': pair(() => { const s = new T.Shape(); s.moveTo(-31, 16); s.quadraticCurveTo(0, 21, 33, 15); s.quadraticCurveTo(33, -21, 2, -21); s.quadraticCurveTo(-28, -20, -31, 16); return s }, 'gd', dark, gloss('#1C242E'), true); add(g, keep('gdb', () => box(130, 6, 6, 3)), dark, 0, 16, 1); break
    case 'y2k': pair(() => { const s = new T.Shape(); s.moveTo(-32, 5); s.quadraticCurveTo(0, 17, 40, 8); s.quadraticCurveTo(36, -15, 2, -15); s.quadraticCurveTo(-28, -13, -32, 5); return s }, 'gy', mat('#DCE7EE', { r: 0.25 }), mat(mix(c, '#F2B8DA', 0.25), { r: 0.12 }), true); break
    case 'pixel': { const on = ['111111111111111', '.111111.111111.', '..1111...1111..'], u = 11.4, b = keep('px', () => box(u, u, 9, 0.8)), w = mat('#FFFFFF', { r: 0.4 }), m = mat('#1E2A36', { r: 0.4 }); on.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') add(g, b, (j === 0 && (i === 2 || i === 10)) || (j === 1 && (i === 3 || i === 11)) ? w : m, (i - 7) * u, 12 - j * u, 1) })); temples(m, 84); break }
    case 'ski': { const st = mat(tone(c, -0.25), { r: 0.8 }), fm = mat(c, { r: 0.4 }); const R = 112 + 5, arc = (y: number, r: number, a: number): P3[] => Array.from({ length: 11 }, (_, i) => { const q = (i / 10 - 0.5) * 2 * a; return [Math.sin(q) * r, y, Math.cos(q) * r * DEPTH - z0] }); add(g, loft([...arc(0, R, 0.95)], 27, 24, 18, 0.45), fm); add(g, loft(arc(0, R + 8, 0.78), 19, 24, 18, 0.45), mat('#F4A94E', { r: 0.1 })); const back = Array.from({ length: 15 }, (_, i) => { const q = 0.95 + (i / 14) * (Math.PI * 2 - 1.9); return [Math.sin(q) * (R - 1), 0, Math.cos(q) * (R - 1) * DEPTH - z0] as P3 }); add(g, loft(back, 10, 40, 10, 0.35), st); break }
    case 'mono': { const m = mat(GOLD, { r: 0.3 }); lens(keep('grl', () => new T.CircleGeometry(30, 32)), X, glass); add(g, keep('mono', () => new T.TorusGeometry(31, 3.8, 10, 40)), m, X, 0, 0); add(g, loft([[X + 28, -14, 0], [X + 42, -50, -8], [X + 34, -92, -6]], 1.7, 16, 6), m) }
  }
}

// ---------- hats: head space, crown sits around y = 50 ----------
/** Hats and ear pieces ride on the head: they lean any way round its centre, lift off, turn and grow. */
const perch = (f: Face, k: 'hat' | 'ears') => { const a = f.m.adj[k] ?? NONE, w = new T.Group(), g = new T.Group(); w.name = '!p:' + k; w.rotation.set(a[4] * deg, 0, -a[0] * deg); f.g.add(w); g.position.y = -a[1] - (k === 'hat' ? 50 * (a[2] - 1) : 0); g.scale.setScalar(a[2]); g.rotation.y = a[3] * deg; w.add(g); const inner = new T.Group(); g.add(inner); return inner }
const hat = (f: Face, k: string, c: string, a: string) => {
  if (k === 'none') return
  const g = perch(f, 'hat')
  const w = cloth(c), rim = (r: number, y: number, t: number, m: T.Material, tall = 1.5) => { const q = add(g, keep(`rim${r}:${t}`, () => ring(r, t)), m, 0, y, 0); q.scale.set(1, tall, DEPTH); return q }, dome = (r = 103, top = 96, y0 = 46, m: T.Material = w, key = '') => { const q = add(g, keep(`dome${r}:${top}${key}`, () => smooth(mold(new T.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), p => { p.multiplyScalar(1 + 0.015 * noise(p.x * 3, p.y * 3, p.z * 3)) }))), m, 0, y0, 0); q.scale.set(r, top, r * DEPTH); return q }
  const badge = (geo: T.BufferGeometry, m: T.Material, y: number, z: number, x = 0, tilt = -0.5) => { const q = add(g, geo, m, x, y, z); q.rotation.set(tilt, Math.atan2(x, z), 0); return q }
  switch (k) {
    case 'top': { const m = mat(tone(c, -0.42), { r: 0.6, b: 'fleece', bs: 0.6 }); g.rotation.z = -5 * deg; add(g, keep('topb', () => lathe([[0, 58], [118, 56], [136, 64], [134, 70], [110, 66], [80, 68]], 48)), m).scale.z = 0.92; add(g, keep('topc', () => lathe([[78, 62], [76, 66], [70, 130], [76, 186], [73, 193], [60, 194], [0, 194]], 48)), m); add(g, keep('topr', () => lathe([[79, 70], [80, 72], [76, 98], [74, 100]], 48)), mat(a, { r: 0.5 })); for (const [x, y, r] of [[34, 90, 7], [44, 84, 7], [38, 78, 6]]) S(g, r, gloss(CRAN), x, y, 74 - (x - 30) * 0.4, 14); for (const q of [-1, 1]) { const l = S(g, [18, 8, 4], mat('#3F8A5B'), 40 + q * 17, 86, 66 - q * 8, 16); l.rotation.set(0, 0.5, q * 0.5) } break }
    case 'beanie': { const kn = cloth(c, 'knit', 5); dome(102, 112, 50, kn); const b = shellBand(g, 103, 112, 50, 0.44, 0.6, mat(a, { r: 0.95, b: 'knit', bs: 4 })); void b; const cu = add(g, keep('cuff', () => lathe([[100, 34], [108, 36], [112, 54], [110, 72], [102, 76]], 64)), cloth(tone(c, 0.1), 'rib', 5)); cu.scale.z = DEPTH; fuzz(g, 30, CREAM, 0, 178, 0, 0.12); break }
    case 'santa': { dome(100, 96, 48); const t = new T.Group(); t.name = '!tail'; t.position.set(24, 128, 0); g.add(t); add(t, loft([[-34, -8, 0], [6, 22, 6], [50, 14, 14], [84, -18, 20], [94, -56, 22]], [62, 46, 32, 20, 12], 26, 20), w); fuzz(t, 23, CREAM, 95, -76, 22, 0.13); fuzzRing(g, 106, 48, 20, CREAM); break }
    case 'beret': { const q = S(g, [122, 40, 118], w, 8, 104, -4, 48); q.rotation.z = -0.1; add(g, keep('stem', () => loft([[0, 0, 0], [3, 10, 0], [8, 17, 0]], [5, 4, 4], 8, 8)), w, 12, 142, -4); rim(97, 68, 10, cloth(tone(c, -0.12))); badge(keep('st14', () => puff(starShape(14, 0.5), 4, 2)), mat(GOLD, { r: 0.35 }), 112, 104, -46, 0.05); break }
    case 'flaps': { const fur = '#EBDCC2'; dome(103, 112, 48, cloth(c)); const p = fuzz(g, [86, 36, 24], fur, 0, 88, 84, 0.1); p.rotation.x = -0.28; for (const q of [-1, 1]) { fuzz(g, [20, 56, 42], fur, q * 108, 14, -4, 0.1); add(g, loft([[q * 112, -34, 0], [q * 114, -60, 4], [q * 106, -78, 6]], 2.6, 10, 8), mat(BARK)); S(g, 7, mat(a), q * 106, -82, 6, 12) } fuzz(g, [92, 30, 22], fur, 0, 60, -88, 0.1); break }
    case 'grad': { const m = mat(tone(c, -0.42), { r: 0.75 }), z = new T.Group(); add(g, keep('gradc', () => lathe([[98, 46], [100, 60], [92, 112], [0, 116]], 48, false)), m); add(g, keep('gradb', () => box(200, 200, 9, 5).rotateX(Math.PI / 2)), m, 0, 122, 0).rotation.set(0.32, Math.PI / 4, 0, 'XYZ'); g.rotation.x = 0.06; S(g, [8, 5, 8], mat(GOLD), 0, 129, 0, 14); z.name = '!tail'; z.position.set(84, 127, 62); g.add(z); add(g, loft([[0, 129, 0], [44, 130, 32], [84, 128, 62]], 2.6, 12, 8), mat(GOLD)); add(z, loft([[0, 0, 0], [3, -16, 3], [3, -34, 3]], 2.6, 10, 8), mat(GOLD)); add(z, keep('tas', () => lathe([[0, 0], [7, -2], [6, -8], [11, -40], [0, -40]], 16)), mat(GOLD, { r: 0.9, b: 'rib', bs: 3 }), 3, -34, 3); break }
    case 'bucket': { add(g, keep('buc', () => lathe([[94, 70], [92, 74], [80, 108], [70, 158], [58, 166], [0, 168]], 48)), w); add(g, keep('bub', () => lathe([[90, 70], [108, 52], [128, 31], [134, 30], [132, 34], [112, 60], [90, 82]], 48)), mat(c, { r: 0.92, b: 'fleece', bs: 1.4, side: true })); add(g, keep('bus', () => lathe([[86, 96], [82, 112]], 48, false)), mat(a, { side: true })); for (const [r, y] of [[111, 62.5], [122, 48.5]]) add(g, keep('stq' + r, () => ring(r, 1.3)), mat(tone(c, -0.3)), 0, y, 0); break }
    case 'sidara': { const m = mat('#39434F', { r: 0.9, b: 'twill', bs: 1.2 }), q = add(g, keep('sid', () => smooth(mold(new T.SphereGeometry(1, 48, 32), p => { const t = Math.max(0, p.y); p.x *= 1 - 0.62 * t * t; p.z *= 1 + 0.12 * t; if (p.y < -0.05) p.y = -0.05; p.y += 0.1 * t * Math.max(0, -p.z) }))), m, 0, 56, 0); q.scale.set(105, 116, 104); add(g, keep('sidb', () => smooth(mold(new T.CylinderGeometry(1, 1, 1, 64, 6, true), p => { const n = Math.max(0, p.z); p.y += p.y > 0 ? n * 0.62 : 0; const r = 1 - 0.1 * Math.max(0, p.y); p.x *= r; p.z *= r }))), mat('#454F5E', { r: 0.9, b: 'twill', bs: 1.2, side: true }), 0, 66, 0).scale.set(110, 42, 108); g.rotation.z = 0.08; break }
    case 'charawiya': { const net = paint('net' + c, 128, 128, x => { x.fillStyle = '#FBF3E4'; x.fillRect(0, 0, 128, 128); x.strokeStyle = c; x.lineWidth = 7; for (let i = -128; i < 256; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.moveTo(i, 128); x.lineTo(i + 128, 0); x.stroke() } }, false, 5, 2), m = mat('#FFFFFF', { map: net, r: 0.95 }), n2 = mat('#FFFFFF', { map: net, r: 0.95 }); dome(92, 100, 60, m); for (const [y, t, rx, rz, r] of [[56, 23, 0.1, 0.1, 97], [82, 22, -0.14, -0.16, 90], [106, 18, 0.08, 0.2, 76]]) { const q = add(g, keep(`turb${r}`, () => ring(r, t, 48)), n2, 0, y, 0); q.rotation.set(rx, 0, rz); q.scale.y = 1.05 } S(g, [22, 18, 18], n2, 74, 96, 50, 20); const t = new T.Group(); t.name = '!tail'; t.position.set(84, 78, 30); g.add(t); add(t, loft([[0, 0, 0], [22, -30, 4], [22, -78, 8], [12, -112, 10]], [14, 20, 22, 18], 16, 14, 0.4), n2); break }
    case 'crown': { const m = mat(GOLD, { r: 0.28, side: true }); const q = add(g, keep('crwn', () => { const gg = new T.CylinderGeometry(1, 0.9, 1, 80, 1, true); mold(gg, p => { if (p.y > 0) { const n = (Math.atan2(p.x, p.z) / (Math.PI * 2)) * 8 + 8, t = Math.abs((n % 1) - 0.5) * 2; p.y = -0.12 + 0.62 * t; const k = 1 + 0.16 * t; p.x *= k; p.z *= k } }); return gg }), m, 0, 92, 0); q.scale.set(92, 84, 90); rim(84, 52, 6, m, 1.1); for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2; S(g, 8, gloss(i % 2 ? c : '#7FC1DB'), Math.sin(t) * 106, 137, Math.cos(t) * 104, 16); S(g, [7, 9, 4], gloss(i % 2 ? '#7FC1DB' : c), Math.sin(t + 0.39) * 87, 66, Math.cos(t + 0.39) * 85, 14).rotation.y = t + 0.39 } break }
    case 'chef': { const m = mat('#FFFDF8', { r: 0.95, b: 'fleece', bs: 0.8 }); add(g, keep('chb', () => lathe([[96, 46], [100, 50], [92, 96], [86, 100]], 48)), m); for (let i = 0; i < 7; i++) { const t = (i / 7) * Math.PI * 2; S(g, [50, 44, 50], m, Math.sin(t) * 58, 128, Math.cos(t) * 56, 24) } S(g, [74, 52, 72], m, 0, 148, 0, 30); break }
    case 'party': { g.rotation.z = -9 * deg; add(g, keep('cone', () => lathe([[74, 70], [72, 74], [6, 218], [0, 220]], 40, false)), mat(c, { r: 0.5 })); [[0, 0], [1.3, 1], [2.6, 2], [3.9, 0.4], [5.2, 1.5], [0.7, 2.5], [2, 0.3], [3.3, 1.4], [4.6, 2.5]].forEach(([t, h], i) => { const r = 66 - h * 22; S(g, [8, 8, 3], mat(i % 2 ? a : CREAM), Math.sin(t) * r, 90 + h * 46, Math.cos(t) * r, 14).rotation.y = t }); fuzz(g, 17, a, 0, 222, 0, 0.18); fuzzRing(g, 75, 72, 9, CREAM); break }
    case 'bow': { const b = new T.Group(); b.position.set(-30, 112, 22); b.rotation.set(-0.3, -0.2, 0.18); g.add(b); for (const q of [-1, 1]) { const l = add(b, keep('loop', () => smooth(mold(new T.SphereGeometry(1, 28, 20), p => { const t = (p.x + 1) / 2; p.y *= 0.35 + 0.75 * t; p.z *= 0.45 + 0.6 * t; if (p.x > 0.7) p.x = 0.7 + (p.x - 0.7) * 0.4 }))), cloth(c), q * 42, 0, 0); l.scale.set(q * 40, 38, 22) } S(b, [15, 18, 15], cloth(tone(c, 0.12)), 0, 0, 6, 20); break }
    case 'pot': { const m = mat('#A9BCC8', { r: 0.35, m: 0.25 }); g.rotation.z = 6 * deg; add(g, keep('potb', () => lathe([[88, 50], [94, 54], [92, 62], [86, 66], [70, 168], [66, 174], [0, 176]], 48)), m); for (const y of [92, 140]) rim(85 - (y - 66) * 0.15, y, 2, mat('#7F97A6', { r: 0.4 })); add(g, loft([[-80, 92, 0], [-116, 84, 0], [-112, 40, 0], [-86, 60, 0]], 3.4, 20, 8), mat('#7F97A6', { r: 0.4 })); S(g, [66, 18, 64], mat('#F6F9FC', { r: 1, b: 'snow' }), 2, 174, 0, 24); break }
    case 'cap': { dome(103, 112, 48); const p = add(g, keep('peak', () => smooth(mold(new T.SphereGeometry(1, 48, 20), v => { if (v.z < 0) v.z *= 0.1; v.y = v.y * 0.09 - 0.16 * v.x * v.x - 0.05 * v.z * v.z }))), cloth(tone(c, 0.06)), 0, 66, 66); p.scale.set(92, 100, 92); g.rotation.y = 24 * deg; S(g, [9, 6, 9], cloth(tone(c, -0.15)), 0, 161, 0, 14); for (const t of [0.52, 1.57, 2.62]) { const s = add(g, keep('capseam', () => new T.TorusGeometry(1, 0.013, 6, 48, Math.PI)), mat(tone(c, -0.3)), 0, 48, 0); s.scale.set(103.6, 112.6, 100); s.rotation.y = t } badge(keep('capst', () => puff(starShape(23, 0.44, 6), 4, 2.4)), mat(a, { r: 0.4 }), 106, 90, 0, -0.52); break }
    case 'bunny': { dome(104, 116, 44, cloth(c)); fuzzRing(g, 104, 46, 20, tone(c, 0.55)); for (const q of [-1, 1]) { const e = new T.Group(); e.name = '!tail'; e.position.set(q * 44, 138, 0); e.rotation.z = -q * 0.2; g.add(e); const s = add(e, loft([[0, -10, 0], [0, 40, 0], [0, 92, -2], [0, 122, -4]], [17, 25, 21, 11], 20, 18, 0.55), cloth(c)); s.rotation.y = Math.PI / 2; s.rotation.y = 0; const i = add(e, loft([[0, 6, 8], [0, 44, 11], [0, 88, 9], [0, 108, 6]], [6, 12, 10, 4], 16, 12, 0.5), mat('#F8BDB8', { r: 0.9 })); i.castShadow = false } break }
    case 'frog': { const m = cloth('#7DB55C'); dome(106, 104, 44, m); rim(104, 46, 7, m); for (const q of [-1, 1]) { S(g, 32, m, q * 54, 142, 14, 28); S(g, [21, 21, 12], mat('#FDFCF8', { r: 0.4 }), q * 55, 146, 38, 24); S(g, [11, 12, 6], mat('#1B222B', { r: 0.15 }), q * 53, 145, 48, 20); S(g, 3.4, mat('#FFFFFF', { e: '#FFFFFF', ei: 0.5 }), q * 53 - 4, 151, 53, 10); S(g, [13, 8, 5], mat('#F0928C', { r: 0.9 }), q * 60, 92, 84, 16).rotation.y = q * 0.6 } add(g, loft([[-32, 100, 87], [-14, 90, 95], [14, 90, 95], [32, 100, 87]], 3, 16, 8), mat('#3E6B34')); break }
    case 'cowboy': { const m = cloth(c, 'twill', 1); add(g, keep('cowc', () => smooth(mold(new T.CylinderGeometry(62, 84, 128, 48, 12, false), p => { const t = (p.y + 64) / 128; if (t > 0.99) p.y += -16 * Math.exp(-((p.x / 26) ** 2)) + 6; p.x *= 1 - 0.1 * t * t; p.z *= 1 + 0.12 * t; if (t > 0.6) p.x *= 1 - 0.2 * (t - 0.6) * Math.max(0, p.z / 60) }))), m, 0, 103, 0); add(g, keep('cowb', () => smooth(mold(new T.SphereGeometry(1, 64, 20), p => { p.y = p.y * 0.05 + 0.34 * p.x * p.x - 0.1 * p.z * p.z }))), m, 0, 58, 0).scale.set(158, 130, 136); add(g, keep('cowr', () => lathe([[84, 64], [80, 86]], 48, false)), mat(tone(c, -0.5), { side: true })); badge(keep('st11', () => puff(starShape(12, 0.5), 3, 2)), mat(GOLD, { r: 0.3 }), 76, 84, 0, -0.1) }
  }
}
const shellBand = (g: T.Object3D, r: number, h: number, y: number, a: number, b: number, m: T.Material) => { const q = add(g, keep(`sb${a}:${b}`, () => new T.SphereGeometry(1.012, 48, 6, 0, Math.PI * 2, Math.acos(b), Math.acos(a) - Math.acos(b))), m, 0, y, 0); q.scale.set(r, h, r * DEPTH); return q }
const fuzzRing = (g: T.Object3D, r: number, y: number, t: number, c: string) => { const q = add(g, keep(`fr${r}:${t}`, () => smooth(mold(new T.TorusGeometry(r, t, 18, 96).rotateX(Math.PI / 2), p => { const a = Math.atan2(p.x, p.z), cx = Math.sin(a) * r, cz = Math.cos(a) * r, k = 1 + 0.13 * noise(p.x * 0.09, p.y * 0.09, p.z * 0.09) + 0.1 * noise(p.x * 0.2, p.y * 0.2, p.z * 0.2); p.set(cx + (p.x - cx) * k, p.y * k * 1.1, cz + (p.z - cz) * k) }))), mat(c, { r: 1, b: 'fleece', bs: 2 }), 0, y, 0); q.scale.z = DEPTH; return q }
const ears = (f: Face, c: string) => {
  const k = f.m.ears; if (k === 'none') return
  const eg = perch(f, 'ears')
  const bare = f.m.hat === 'none' || f.m.hat === 'bow', R = bare ? 118 : 122, band = (t: number, m: T.Material) => { const q = add(eg, keep(`hb${R}:${t}`, () => new T.TorusGeometry(R, t, 12, 48, Math.PI)), m, 0, 0, 0); q.scale.y = bare ? 1 : 1.36 }
  for (const q of [-1, 1]) {
    if (k === 'phones') { const p = add(eg, keep('cup', () => lathe([[0, -14], [26, -14], [32, -8], [32, 8], [26, 14], [0, 14]], 32).rotateZ(Math.PI / 2)), mat(c, { r: 0.35 }), q * 124, 0, 0); void p; add(eg, keep('pad', () => ring(22, 10, 32).rotateZ(Math.PI / 2)), mat(COAL, { r: 0.8 }), q * 108, 0, 0) }
    if (k === 'muffs') fuzz(eg, [24, 35, 35], tone(c, 0.3), q * 116, 0, 0, 0.13)
    if (k === 'buds') { const w = mat('#FDFCF8', { r: 0.25 }); S(eg, [9, 12, 12], w, q * 112, 4, 18, 18); add(eg, loft([[q * 113, 0, 20], [q * 114, -26, 24]], 4.6, 6, 10), w) }
  }
  if (k === 'phones') band(6.5, mat(tone(c, -0.25), { r: 0.4 })); if (k === 'muffs') band(4.5, mat(tone(c, -0.25), { r: 0.5 }))
}

// ---------- round the neck ----------
const weave = (k: string, c: string, a: string) => paint(`w:${k}:${c}:${a}`, 256, 128, x => {
  x.fillStyle = k === 'shemagh' ? CREAM : c; x.fillRect(0, 0, 256, 128)
  const bar = (col: string, x0: number, y0: number, w: number, h: number, o = 1) => { x.globalAlpha = o; x.fillStyle = col; x.fillRect(x0, y0, w, h); x.globalAlpha = 1 }
  if (k === 'stripe') for (let i = 0; i < 256; i += 64) bar(CREAM, i, 0, 32, 128)
  if (k === 'plaid') { for (let i = 0; i < 256; i += 64) { bar(tone(c, -0.45), i, 0, 24, 128, 0.55); bar(a, i + 42, 0, 5, 128) } for (let j = 0; j < 128; j += 64) { bar(tone(c, -0.45), 0, j, 256, 22, 0.5); bar(a, 0, j + 40, 256, 5) } }
  if (k === 'dots') for (let j = 16, q = 0; j < 128; j += 32, q++) for (let i = 16; i < 270; i += 43) { x.fillStyle = CREAM; x.beginPath(); x.arc(i + (q % 2 ? 21 : 0), j, 8, 0, 7); x.fill() }
  if (k === 'shemagh') { x.strokeStyle = c; x.lineWidth = 6; for (let i = -128; i < 384; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.moveTo(i, 128); x.lineTo(i + 128, 0); x.stroke() } }
  if (k === 'nordic') { x.strokeStyle = CREAM; x.lineWidth = 6; for (const y of [28, 100]) { x.beginPath(); for (let i = 0; i <= 256; i += 16) x.lineTo(i, y + ((i / 16) % 2 ? 9 : -9)); x.stroke() } for (let i = 16; i < 256; i += 32) { bar(a, i - 3, 54, 6, 20); bar(a, i - 10, 61, 20, 6) } }
  if (k === 'star') for (let j = 24, q = 0; j < 128; j += 42, q++) for (let i = 20; i < 270; i += 51) { x.fillStyle = a; x.beginPath(); for (let n = 0; n < 10; n++) { const t = (n * Math.PI) / 5 - Math.PI / 2, r = n % 2 ? 6 : 13; x.lineTo(i + (q % 2 ? 25 : 0) + Math.cos(t) * r, j + Math.sin(t) * r) } x.fill() }
}, false, 1, 1)
/** How far out the front of the pile is at a point, so cloth can lie on it. */
const depthAt = (B: Body, x: number, y: number) => { let z = 0; for (const b of B.balls) { const q = 1 - ((x - b[0]) / b[2]) ** 2 - ((y - b[1]) / b[3]) ** 2; if (q > 0) z = Math.max(z, Math.sqrt(q) * b[2] * DEPTH) } return z }
const scarf = (g: T.Object3D, B: Body, k: string, c: string, a: string, lift: number) => {
  if (k === 'none') return
  const w = B.neck.w, y = -B.neck.y
  if (k === 'tie') { const m = mat(c, { r: 0.6, b: 'twill', bs: 1 }), H = Math.min(150, w * 1.5), z = (yy: number) => depthAt(B, 0, B.neck.y + yy) * lift + 15; add(g, keep(`tie${w | 0}`, () => ring(w * 0.94, 7)), mat(CREAM), 0, y - 6, 0).scale.y = 1.8; add(g, puff(poly([[-15, 12], [15, 12], [9, -14], [-9, -14]]), 8, 4), m, 0, y - 18, w * 0.98); const pos: P3[] = [[0, y - 30, Math.max(w * 0.96, z(30))], [0, y - 30 - H * 0.5, z(30 + H * 0.5)], [0, y - 30 - H, z(30 + H)]]; const t = add(g, loft(pos, [9, 17, 21, 6], 18, 16, 1), m); t.name = ''; void t; return }
  const tex = weave(k, c, a), m = mat('#FFFFFF', { map: tex, r: 0.97, b: k === 'shemagh' ? 'twill' : 'knit', bs: 3.4 }), t = 17 + w * 0.07
  const geo = keep(`neck${(t / w).toFixed(3)}`, () => { const q = new T.TorusGeometry(1, t / w, 18, 72).rotateX(Math.PI / 2), uv = q.attributes.uv as T.BufferAttribute; mold(q, p => { p.y *= 1.35 * (1 + 0.1 * noise(p.x * 4, p.y * 9, p.z * 4)); p.y -= 0.09 * p.z }); for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 4); return smooth(q) })
  const n = add(g, geo, m, 0, y - 6, 0); n.scale.set(w * 1.0, w, w * DEPTH)
  const kx = -w * 0.42, kz = Math.sqrt(Math.max(0, 1 - 0.18)) * w * DEPTH + t * 0.75, knot = S(g, [t * 1.25, t * 1.35, t * 0.9], m, kx, y - 12, kz, 24); knot.rotation.z = 0.2
  ;[[kx - 6, 78 + w * 0.36, 0.17, 0], [kx + 20, 58 + w * 0.32, -0.15, 6]].forEach(([x, len, r, dz]) => {
    const q = new T.Group(); q.name = '!tail'; q.position.set(x, y - 14 - t * 0.6, kz - 2 + dz * 0.4); q.rotation.z = -r; g.add(q)
    const W = 14 + w * 0.09, N = 14, pos: number[] = [], uv: number[] = [], idx: number[] = [], row: [number, number][] = [[-W, 0], [-W * 0.9, 5], [W * 0.9, 5], [W, 0], [W * 0.9, -4], [-W * 0.9, -4]]
    // hangs down the front of whatever is below it
    let z = 0; for (let j = 0; j <= N; j++) { const yy = (j / N) * len, ax = x - Math.sin(r) * yy * 0.9, d = depthAt(B, ax, B.neck.y + 14 + t * 0.6 + yy) * lift + 9 + dz - (kz - 2 + dz * 0.4); z = j < 2 ? Math.max(0, d * (j / 2)) : Math.max(d, z - len / N * 0.7); const wv = 1 + 0.06 * Math.sin(j); row.forEach(([rx, rz], i) => { pos.push(rx * wv, -yy, z + rz); uv.push(yy / 120, i / 5) }); if (j) for (let i = 0; i < 6; i++) { const A = (j - 1) * 6 + i, C = (j - 1) * 6 + ((i + 1) % 6), D = j * 6 + i, E = j * 6 + ((i + 1) % 6); idx.push(A, D, C, C, D, E) } }
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals(); add(q, gg, mat('#FFFFFF', { map: tex, r: 0.97, b: 'fleece', bs: 2, side: true }))
    for (let i = 0; i < 6; i++) { const fx = -W + 4 + (i * (W * 2 - 8)) / 5; add(q, keep('fringe', () => loft([[0, 0, 0], [0.6, -8, 0.6], [0, -18, 0]], [3, 3.2, 2.2], 6, 6)), mat(k === 'shemagh' ? CREAM : tone(c, -0.1), { r: 1 }), fx, -len, z) }
  })
}

// ---------- clothes ----------
const wear = (g: T.Object3D, B: Body, id: string, dy: string, a: string, scarfed = false) => {
  if (id === 'none') return
  const all = B.wear.map(i => B.balls[i]), top = all[all.length - 1], n = all.length, c = id === 'denim' ? mix(dy, DENIM, 0.78) : id === 'overalls' ? mix(dy, DENIM, 0.62) : dy, nw = B.neck.w, ny = -B.neck.y, k = top[2] / 200, acc = mat(a, { r: 0.45 }), cr = mat(CREAM, { r: 0.7 }), gold = mat(GOLD, { r: 0.32 })
  const each = (m: T.Material, rib: T.Material | null, wave?: (v: number, q: number) => number) => all.forEach((b, i) => { const h = B.hem[i]; shell(g, b, Math.min(0.98, h), m, 1.05, -1, wave); if (i === 0) { if (rib) { hoop(g, b, h - 0.05, 9 * k + 6, rib, 1.045, 1.7) } else hoop(g, b, h, 5, m, 1.045) } })
  const collar = (m: T.Material, t: number, r = 1.0, dy2 = 0, tall = 1.3, dip0 = 0.14) => { const dip = scarfed ? -0.04 : dip0; const q = add(g, keep(`col${(t / nw).toFixed(3)}:${dip}`, () => { const q = new T.TorusGeometry(1, t / nw, 16, 64).rotateX(Math.PI / 2); return mold(q, p => { p.y -= dip * p.z }) }), m, 0, ny + dy2 - (scarfed ? nw * 0.2 : 0), 0); const w = scarfed ? 1.1 : 1; q.scale.set(nw * r * w, nw * tall * (scarfed ? 0.8 : 1), nw * r * w * DEPTH); return q }
  const btn = (b: Ball, u: number, v: number, m: T.Material, r = 7) => { const p = stick(g, b, u, v, keep('btn', () => lathe([[0, 0], [0.9, 0], [1, 0.2], [0.85, 0.42], [0, 0.36]], 20).rotateX(Math.PI / 2)), m, 1.052, r * k + 3); return p }
  const star = (b: Ball, u: number, v: number, r: number, m: T.Material, out = 1.06, back = false) => stick(g, b, u, v, keep('ws', () => puff(starShape(1, 0.46, 6), 0.14, 0.08)), m, out, r, back)
  switch (id) {
    case 'hoodie': {
      const m = cloth(c, 'fleece', 2), l = cloth(tone(c, 0.05), 'fleece', 2); each(m, cloth(tone(c, -0.1), 'rib', 4)); panel(g, top, (s, t) => { const w = 0.34 + 0.15 * t; return [(s - 0.5) * 2 * w, 0.1 + 0.38 * t] }, l, 1.085)
      // hood lies folded behind the neck and closes under the chin
      const h = add(g, keep('hood', () => smooth(mold(new T.TorusGeometry(1, 0.3, 22, 72).rotateX(Math.PI / 2), p => { const b = Math.max(0, -p.z), q = 1 + 0.2 * b * b; p.y = p.y * (1 + 0.95 * b) + 0.02 * b - 0.2 * Math.max(0, p.z); p.z *= q; p.x *= 1 + 0.12 * b; p.multiplyScalar(1 + 0.02 * noise(p.x * 3, p.y * 3, p.z * 3)) }))), l, 0, ny - 4 - (scarfed ? nw * 0.3 : 0), 0); const w = scarfed ? 1.2 : 1; h.scale.set(nw * 1.02 * w, nw * 0.98, nw * 0.98 * w)
      for (const q of [-1, 1]) { const x = q * nw * 0.24, y0 = ny - nw * 0.3, z = (y: number) => depthAt(B, x, -y) * 1.07 + 5, L = 52 * k + 16; add(g, loft([[x * 0.7, y0 + 8, nw * 1.18], [x, y0 - L * 0.4, Math.max(nw * 1.12, z(y0 - L * 0.4))], [x + q * 3, y0 - L, z(y0 - L)]], 3, 14, 8), cr); S(g, [4.4, 7, 4.4], gold, x + q * 3, y0 - L - 3, z(y0 - L) + 1, 12) }
      stick(g, top, 0.4, -0.22, keep('hh', () => puff(heartShape(1), 0.16, 0.12)), acc, 1.055, 14 * k + 4); break
    }
    case 'puffer': { const m = mat(c, { r: 0.42, b: 'fleece', bs: 0.7 }), F = n > 1 ? 3.2 : 3.6; each(m, cloth(tone(c, -0.25), 'rib', 4), (v, q) => 0.055 * Math.abs(Math.sin(v * Math.PI * F)) ** 0.6 + 0.008 * noise(q * 8, v * 9, 1)); collar(m, 24 * k + 10, 1.0, 4, 1.3); all.forEach((b, i) => seam(g, b, Array.from({ length: 9 }, (_, j) => [0, -0.93 + (j / 8) * (0.88 + Math.min(0.9, B.hem[i]))] as [number, number]), 3.6, mat('#DCE6EC', { r: 0.3 }), 1.1)); panel(g, top, (s, t) => [0.34 + s * 0.2, -0.36 + t * 0.12], acc, 1.13, 1.09, false, 8, 6); break }
    case 'varsity': { const m = cloth(c, 'fleece', 1.6); each(m, mat(CREAM, { r: 0.9, b: 'rib', bs: 4 })); collar(mat(CREAM, { r: 0.9, b: 'rib', bs: 4 }), 13 * k + 7, 0.98, -2, 1.4); seam(g, top, [[0.02, -0.86], [0.02, -0.4], [0.02, 0], [0.02, 0.5]], 2.2, mat(tone(c, -0.35)), 1.052); [-0.5, -0.18, 0.14, 0.42].forEach(v => btn(top, 0.09, v, cr)); star(top, 0.44, -0.22, 32 * k + 6, cr); star(top, 0.44, -0.22, 22 * k + 4, acc, 1.09); star(top, 0, -0.1, 74 * k + 10, cr, 1.06, true); star(top, 0, -0.1, 54 * k + 8, acc, 1.09, true); for (const q of [-1, 1]) seam(g, top, [[q * 0.38, 0.22], [q * 0.58, 0.36]], 5 * k + 2, cr); break }
    case 'denim': { const m = cloth(c, 'twill', 1.6), l = cloth(tone(c, 0.07), 'twill', 1.6), st = mat('#E0A94E', { r: 0.7 }); each(m, cloth(tone(c, -0.08), 'twill', 1.6)); collar(l, 15 * k + 9, 1.0, 0, 1.25); seam(g, top, [[0.0, -0.86], [0, -0.3], [0, 0.2], [0, 0.5]], 2.4, mat(tone(c, -0.35)), 1.054); [-0.55, -0.2, 0.14, 0.42].forEach(v => btn(top, 0.07, v, gold, 6)); for (const q of [-1, 1]) { panel(g, top, (s, t) => [q * (0.26 + 0.32 * s), -0.3 + 0.34 * t], l, 1.075, 1.045, false, 12, 10); seam(g, top, [[q * 0.27, -0.2], [q * 0.42, -0.12], [q * 0.57, -0.2]], 1.6, st, 1.08); btn(top, q * 0.42, -0.14, gold, 4); seam(g, top, [[q * 0.34, 0.12], [q * 0.3, 0.5]], 1.4, st, 1.054); seam(g, top, [[q * 0.3, -0.34], [q * 0.22, 0.5]], 1.6, st, 1.054, true) } stick(g, top, 0, 0.1, keep('hh', () => puff(heartShape(1), 0.16, 0.12)), acc, 1.055, 34 * k + 8, true); break }
    case 'sweater': { const m = cloth(c, 'knit', 6), w = mat(CREAM, { r: 0.96, b: 'knit', bs: 5 }); each(m, cloth(c, 'rib', 6)); collar(cloth(c, 'rib', 6), 18 * k + 10, 0.98, 2, 1.35); const zig = (v: number, col: T.Material) => { const N = 28, c0 = Math.sqrt(1 - v * v), P: P3[] = Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * Math.PI * 2, vv = v + (i % 2 ? 0.045 : -0.045); return [top[0] + Math.sin(t) * c0 * top[2] * 1.075, -top[1] - vv * top[3] * 1.075, Math.cos(t) * c0 * top[2] * 1.075 * DEPTH] }); add(g, loft(P, 3.4 * k + 1, 120, 6), col) }; stripe(g, top, -0.5, -0.3, w); zig(-0.4, m); if (B.hem[n - 1] > 0.5) { stripe(g, top, 0.26, 0.44, w); zig(0.35, acc) } for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2, s = stick(g, top, 0, -0.02, keep('ws', () => puff(starShape(1, 0.46, 6), 0.14, 0.08)), i % 2 ? acc : cr, 1.06, 15 * k + 4), p = V(s.position.x - top[0], s.position.y, s.position.z).applyAxisAngle(V(0, 1, 0), t); s.position.set(p.x + top[0], p.y, p.z); s.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), t)) } break }
    case 'jersey': { const m = mat(c, { r: 0.7, b: 'twill', bs: 1.4 }); each(m, null); collar(cr, 8 * k + 5, 0.98, -4, 1.3, 0.3); const seven = (back: boolean, s: number) => { const q = stick(g, top, 0, 0.06, keep('seven', () => puff(poly([[-0.62, 0.9], [0.66, 0.9], [0.66, 0.52], [-0.02, -0.95], [-0.44, -0.95], [0.18, 0.5], [-0.62, 0.5]]), 0.12, 0.06)), cr, 1.052, s, back); q.position.z += 0 }; seven(false, 38 * k + 4); seven(true, 64 * k + 6); star(top, -0.38, -0.26, 15 * k + 4, gold); for (const q of [-1, 1]) all.forEach((b, i) => { const h = Math.min(0.9, B.hem[i]); for (const bk of [false, true]) seam(g, b, Array.from({ length: 7 }, (_, j) => { const v = -0.55 + (j / 6) * (h + 0.5); return [q * 0.86 * Math.sqrt(1 - v * v), v] as [number, number] }), 5 * k + 2, cr, 1.04, bk) }); break }
    case 'overalls': {
      const b = B.balls[0], m = cloth(c, 'twill', 1.8), l = cloth(tone(c, 0.07), 'twill', 1.8), st = mat('#E0A94E', { r: 0.7 }), T0 = B.balls.length > 1 ? B.balls[1] : b, bt = B.balls.length > 1 ? -0.15 : -0.45; shell(g, b, 0.93, m, 1.04, 0.0); hoop(g, b, 0.0, 6, l, 1.04, 1.5)
      const chest = T0, y0 = B.balls.length > 1 ? 0.95 : 0.1; panel(g, chest, (s, t) => [(s - 0.5) * 2 * (0.36 + 0.1 * t), bt + (y0 - bt) * t], m, 1.07, 1.03); panel(g, chest, (s, t) => [(s - 0.5) * 0.34, bt + (y0 - bt) * (0.34 + 0.4 * t)], l, 1.1, 1.06, false, 10, 8); stick(g, chest, 0, bt + (y0 - bt) * 0.54, keep('hh', () => puff(heartShape(1), 0.16, 0.12)), acc, 1.1, 8 * k + 4)
      for (const q of [-1, 1]) { const u = q * 0.29, end: [number, number] = [q * 0.5, -0.84]; seam(g, chest, [[u, bt + 0.06], [q * 0.4, (bt - 0.84) / 2], end], 9 * k + 3, m, 1.045); btn(chest, u, bt + 0.08, gold, 8); seam(g, chest, [[q * 0.5, -0.84], [q * 0.1, -0.3], [-q * 0.3, 0.2], [-q * 0.42, B.balls.length > 1 ? 0.8 : 0.2]], 9 * k + 3, m, 1.045, true); seam(g, b, [[q * 0.36, 0.14], [q * 0.5, 0.34], [q * 0.76, 0.3]], 1.8, st, 1.045); panel(g, b, (s, t) => [q * (0.2 + 0.34 * s), 0.22 + 0.32 * t], l, 1.07, 1.035, true, 10, 8) }
      break
    }
    case 'suit': { const m = cloth(c, 'twill', 1), l = mat(tone(c, 0.09), { r: 0.55 }), wh = mat('#FDFCF8', { r: 0.7 }); each(m, null); panel(g, top, (s, t) => [(s - 0.5) * 2 * 0.36 * (1 - t) ** 0.9, -0.92 + 1.2 * t], wh, 1.062, 1.05); for (const q of [-1, 1]) panel(g, top, (s, t) => { const inn = 0.34 * (1 - t) ** 0.9, w = 0.2 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.82)) + 0.02; return [q * (inn + w * s), -0.9 + 1.18 * t] }, l, 1.09, 1.05, false, 8, 16); collar(wh, 9 * k + 6, 0.96, 0, 1.5); collar(l, 13 * k + 6, 1.03, -8, 1.1, 0.24); panel(g, top, (s, t) => [(s - 0.5) * 2 * (t < 0.12 ? 0.05 : 0.035 + 0.05 * t), -0.8 + 0.92 * t], acc, 1.105, 1.075, false, 6, 14); btn(top, 0.04, 0.34, gold, 7); if (B.hem[n - 1] > 0.6) btn(top, 0.05, 0.56, gold, 7); stick(g, top, 0.5, -0.2, keep('sq', () => puff(poly([[-1, -0.4], [1, -0.4], [0.8, 0.5], [0.3, 0.1], [-0.1, 0.7], [-0.5, 0.1], [-0.9, 0.5]]), 0.2, 0.08)), wh, 1.06, 12 * k + 3); seam(g, top, [[0, -0.1], [0, 0.2], [0, 0.5]], 1.6, mat(tone(c, -0.4)), 1.052, true); break }
    case 'bisht': { const m = cloth(c, 'twill', 0.9), wh = mat('#FCF9F1', { r: 0.85, b: 'twill', bs: 0.6 }); each(m, null); all.forEach((b, i) => { const h = Math.min(0.94, B.hem[i]); panel(g, b, (s, t) => [(s - 0.5) * 2 * 0.36 * Math.sqrt(Math.max(0.05, 1 - (-0.94 + (h + 0.94) * t) ** 2)), -0.94 + (h + 0.94) * t], wh, 1.062, 1.05); for (const q of [-1, 1]) { const P = Array.from({ length: 9 }, (_, j) => { const v = -0.94 + ((h + 0.92) * j) / 8; return [q * 0.38 * Math.sqrt(Math.max(0.05, 1 - v * v)), v] as [number, number] }); seam(g, b, P, 8 * k + 3, gold, 1.05) } }); collar(gold, 7 * k + 5, 1.0, -4, 1.2); [-0.6, -0.36, -0.12].forEach(v => btn(top, 0, v, cr, 3.6)); for (const q of [-1, 1]) { const p = onBall(top, q * 0.3, -0.05, 1.1); add(g, loft([[p.x, p.y, p.z], [p.x + q * 3, p.y - 26 * k, p.z + 4], [p.x, p.y - 56 * k, p.z + 2]], 2, 10, 6), gold); S(g, [6 * k + 2, 9 * k + 2, 6 * k + 2], gold, p.x, p.y - 60 * k, p.z + 2, 12) } seam(g, top, [[-0.42, -0.84], [0, -0.7], [0.42, -0.84]], 7 * k + 2, gold, 1.05, true) }
  }
}

const shoes = (g: T.Object3D, id: string, c: string, a: string, b: Ball) => {
  if (id === 'none') return
  const s = Math.max(0.8, Math.min(1.42, b[2] / 172)), w = mat('#FDFCF8', { r: 0.6 })
  for (const q of [-1, 1]) {
    const o = new T.Group(); o.position.set(b[0] + q * b[2] * 0.4, 0, b[2] * 0.8); o.rotation.y = q * 0.42; o.scale.setScalar(s); g.add(o)
    const up = (m: T.Material, key: string, f: (p: T.Vector3) => void, sc: P3, y: number, z: number) => { const e = add(o, keep(key, () => smooth(mold(new T.SphereGeometry(1, 32, 22), f))), m, 0, y, z); e.scale.set(...sc); return e }, toe = (p: T.Vector3) => { if (p.y < 0) p.y *= 0.4; const t = (p.z + 1) / 2; p.y *= 1.15 - 0.55 * t; p.x *= 0.82 + 0.2 * t }
    if (id === 'sneaker') { add(o, keep('sole', () => { const e = new T.Shape(); e.absellipse(0, 20, 29, 34, 0, Math.PI, false); e.absellipse(0, -22, 25, 28, Math.PI, Math.PI * 2, false); return new T.ExtrudeGeometry(e, { depth: 11, bevelEnabled: true, bevelSize: 3, bevelThickness: 3, bevelSegments: 3 }).rotateX(Math.PI / 2) }), mat(CREAM, { r: 0.6 }), 0, 15, 0); up(w, 'snk', toe, [27, 40, 52], 20, 0); up(mat(c, { r: 0.6 }), 'snkh', p => { if (p.y < 0) p.y *= 0.3; if (p.z > 0.1) p.z = 0.1 }, [28.5, 42, 53], 20, 0); for (const z of [10, 20, 30]) add(o, keep('lace', () => loft([[-13, 0, 0], [0, 4, 0], [13, 0, 0]], 2.6, 8, 8)), mat(a), 0, 54 - z * 0.75, z); add(o, keep('ank', () => ring(17, 6)), mat(a), 0, 52, -16) }
    if (id === 'boots') { const m = mat(c, { r: 0.55 }); up(m, 'boot', toe, [29, 34, 50], 12, 4); add(o, keep('shaft', () => lathe([[26, 8], [27, 40], [28, 66]], 28)), m, 0, 0, -16); fuzz(o, [36, 15, 34], CREAM, 0, 70, -16, 0.13); add(o, keep('bsole', () => { const e = new T.Shape(); e.absellipse(0, 22, 31, 33, 0, Math.PI, false); e.absellipse(0, -20, 28, 28, Math.PI, Math.PI * 2, false); return new T.ExtrudeGeometry(e, { depth: 9, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, bevelSegments: 2 }).rotateX(Math.PI / 2) }), mat('#6B4634', { r: 0.8 }), 0, 11, 0); for (const y of [30, 44]) add(o, keep('lace', () => loft([[-13, 0, 0], [0, 4, 0], [13, 0, 0]], 2.6, 8, 8)), mat(CREAM), 0, y, 12).rotation.x = 0.8 }
    if (id === 'clogs') { const m = mat(c, { r: 0.5 }); up(m, 'clog', p => { if (p.y < 0) p.y *= 0.35; const t = (p.z + 1) / 2; p.y *= 0.8 + 0.4 * t; p.x *= 0.85 + 0.22 * t }, [33, 36, 50], 13, 0); add(o, keep('strap', () => new T.TorusGeometry(27, 4.5, 10, 28, Math.PI).rotateX(-0.9)), mat(tone(c, 0.15), { r: 0.5 }), 0, 24, -18); for (const [x, z] of [[-12, 18], [0, 26], [12, 18], [-8, 34], [8, 34]]) S(o, [4, 2.4, 4], mat(tone(c, -0.5)), x, 47 - z * 0.12, z, 10); S(o, [7, 4, 7], mat(a), 0, 49, 10, 12); add(o, keep('csole', () => ring(1, 0.12, 40).scale(32, 40, 48)), cream(), 0, 6, 0) }
    if (id === 'skates') { up(w, 'boot', toe, [27, 32, 46], 24, 2); add(o, keep('shaft', () => lathe([[26, 8], [27, 40], [28, 66]], 28)), w, 0, 12, -16); add(o, keep('skc', () => ring(28, 6)), mat(c), 0, 78, -16); const st = mat('#AFC1CC', { r: 0.2, m: 0.3 }); add(o, loft([[0, 2, -44], [0, 0, 0], [0, 1, 44], [0, 10, 56]], 3, 20, 8), st); for (const z of [-26, 26]) add(o, loft([[0, 2, z], [0, 16, z]], 4, 4, 8), st); for (const y of [44, 56, 68]) add(o, keep('lace', () => loft([[-13, 0, 0], [0, 4, 0], [13, 0, 0]], 2.6, 8, 8)), mat(c), 0, y, 11).rotation.x = 0.9 }
  }
}
const cream = () => mat(CREAM, { r: 0.6 })

// ---------- arms ----------
const mitt = (g: T.Object3D, p: P3, ang: number, c: string, flip: number) => { const o = new T.Group(); o.position.set(...p); o.rotation.z = -ang * deg; g.add(o); const m = cloth(c, 'knit', 4); S(o, [23, 31, 17], m, 0, 30, 0, 26); const t = S(o, [11, 18, 11], m, flip * 22, 22, 4, 18); t.rotation.z = -flip * 0.7; fuzz(o, [21, 11, 19], CREAM, 0, 2, 0, 0.12); add(o, keep('mst', () => puff(starShape(9, 0.46, 6), 2, 1.5)), mat(CREAM), 0, 34, 16) }
const arm = (root: T.Group, m: Man, B: Body, h: Hand, q: number, oc: string, a: string, mc: string) => {
  const sw = B.sh.w, x0 = q * sw * (h.front ? 0.93 : 0.8), y0 = B.sh.y + (h.front ? 14 : 10), z0 = h.front ? sw * 0.35 : 0, z1 = h.front ? B.balls[B.balls.length - 1][2] * 1.12 + 10 : 46
  const A = m.adj[q < 0 ? 'armL' : 'armR'] ?? NONE, w = new T.Group(), o = new T.Group(), up = new T.Group(); w.name = q < 0 ? '!p:armL' : '!p:armR'; w.rotation.y = A[0] * deg; root.add(w); up.position.set(x0, -y0, z0); up.rotation.z = -q * A[1] * deg; up.rotation.x = A[3] * deg; up.scale.setScalar(A[2]); w.add(up); o.name = q < 0 ? '!armL' : '!armR'; up.add(o)
  const [ex, ey] = elbow(x0, y0, h.p[0], h.p[1], h.bend), E: P3 = [ex - x0, y0 - ey, h.front ? (z0 + z1) * 0.72 - z0 : 26], H: P3 = [h.p[0] - x0, y0 - h.p[1], z1 - z0], M = (p: P3, r: P3, t: number): P3 => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, p[2] + (r[2] - p[2]) * t], Q = (t: number) => M(M([0, 0, 0], E, t), M(E, H, t), t)
  const bark = mat(BARK, { r: 0.95, b: 'bark', bs: 3 }), pts = [0, 0.25, 0.5, 0.75, 1].map(Q); add(o, loft(pts, [8.5, 7.6, 7, 6.4, 5.6], 20, 9), bark)
  const an = Math.atan2(H[1] - E[1], H[0] - E[0]), twig = (p: P3, d: number, l: number, r: number) => add(o, loft([p, [p[0] + Math.cos(an + d) * l * 0.55, p[1] + Math.sin(an + d) * l * 0.55, p[2] + 3], [p[0] + Math.cos(an + d * 1.12) * l, p[1] + Math.sin(an + d * 1.12) * l, p[2] + 2]], [r, r * 0.8, r * 0.45], 8, 7), bark)
  if (m.hands !== 'mitten' || (q < 0 && m.hold !== 'none')) { twig(H, -0.72, 38, 4.6); twig(H, 0.02, 44, 4.8); twig(H, 0.72, 34, 4.4) } twig(Q(0.62), q * (h.bend * q > 0 ? 0.95 : -0.95), 26, 4)
  if (m.hands === 'mitten') mitt(o, [H[0], H[1] - 4, H[2]], h.ang, mc, h.front ? -q : q)
  const id = m.outfit
  if (id !== 'none' && id !== 'overalls') {
    const t = id === 'jersey' ? 0.42 : 0.66, r = (m.balls.length ? Math.max(15, Math.min(30, B.balls[B.balls.length - 1][2] * 0.14)) : m.body === 'round' ? 29 : 23) * (id === 'bisht' ? 1.4 : id === 'puffer' ? 1.18 : 1), col = id === 'varsity' ? CREAM : id === 'denim' ? mix(oc, DENIM, 0.78) : oc, sm = id === 'puffer' ? mat(col, { r: 0.42, b: 'fleece', bs: 0.7 }) : id === 'sweater' ? cloth(col, 'knit', 6) : cloth(col, id === 'denim' || id === 'suit' || id === 'bisht' ? 'twill' : 'fleece', 1.5)
    const R = id === 'puffer' ? [1, 1.12, 0.9, 1.12, 0.9, 1.1, 0.9, 1.05].map(v => v * r) : id === 'bisht' ? [r * 0.85, r, r * 1.25] : [r * 1.08, r * 1.03, r]; add(o, loft([0, 0.25, 0.5, 0.75, 1].map(v => Q(v * t)), R, 26, 18), sm)
    const p = Q(t), d = V(...Q(t + 0.05)).sub(V(...p)).normalize(), cu = id === 'varsity' ? CREAM : id === 'bisht' ? GOLD : id === 'jersey' ? CREAM : id === 'suit' ? '#FDFCF8' : tone(col, -0.08), cm = add(o, keep('cuffy', () => lathe([[0.4, -0.5], [0.98, -0.5], [1.06, -0.3], [1.06, 0.3], [0.98, 0.5], [0.4, 0.5]], 28)), id === 'suit' || id === 'bisht' ? mat(cu, { r: 0.5 }) : cloth(cu, 'rib', 4)); cm.position.set(...p); cm.quaternion.setFromUnitVectors(V(0, 1, 0), d); const cr2 = id === 'bisht' ? r * 1.27 : r * 1.02; cm.scale.set(cr2, 16, cr2)
    if (id === 'varsity') { const s = add(o, keep('cuffs', () => ring(1.08, 0.07, 28)), mat(a), ...p); s.quaternion.copy(cm.quaternion); s.scale.set(cr2, 20, cr2) }
  }
  return { o, H, x: x0, y: -y0, z: z0 }
}

const extras = (g: T.Object3D, m: Man, B: Body, a: string, lift: number) => {
  const ch = B.chest, b = B.balls.reduce((p, q) => (Math.abs(q[1] - ch.y) < Math.abs(p[1] - ch.y) ? q : p)), gold = mat(GOLD, { r: 0.3 }), front = (x: number, y: number, o = 6): P3 => [x, -y, depthAt(B, x, y) * lift + o]
  if (m.extra === 'medal') { const x = ch.x + 34, y = ch.y + 26; for (const q of [-1, 1]) add(g, loft([front(x + q * 26, y - 100, 4), front(x + q * 12, y - 50, 6), front(x, y - 14, 8)], 8, 14, 10, 0.35), mat(q < 0 ? CRAN : '#2B4A6F', { r: 0.7 })); const e = new T.Group(); e.position.set(...front(x, y, 10)); e.rotation.x = 0.05; g.add(e); add(e, keep('mdl', () => lathe([[0, -4], [30, -4], [34, 0], [30, 4], [26, 3], [0, 3]], 40).rotateX(Math.PI / 2)), gold); add(e, keep('mds', () => puff(starShape(17, 0.5), 2, 2)), mat(CREAM), 0, 0, 4) }
  if (m.extra === 'chain') { const w = B.neck.w, N = 25, P = Array.from({ length: N }, (_, i) => { const t = ((i / (N - 1)) - 0.5) * Math.PI * 1.06, x = Math.sin(t) * w * 0.98, y = B.neck.y + 4 + Math.cos(t) ** 1 * w * 0.56; return [x, -y, Math.max(Math.cos(t) * w * 0.98, depthAt(B, x, y) * lift) + 6] as P3 }); P.forEach(p => S(g, 6.4, gold, ...p, 12)); const back = Array.from({ length: 16 }, (_, i) => { const t = 0.53 * Math.PI + ((i + 1) / 17) * Math.PI * 0.94; return [Math.sin(t) * w * 0.99, -B.neck.y - 4, Math.cos(t) * w * 0.99] as P3 }); back.forEach(p => S(g, 6.4, gold, ...p, 12)); const c = P[(N - 1) / 2], q = add(g, keep('pend', () => puff(starShape(23, 0.46, 6), 5, 3)), gold, c[0], c[1] - 24, depthAt(B, 0, -c[1] + 24) * lift + 9); void q; S(g, 5.4, gloss(CRAN), c[0], c[1] - 24, q.position.z + 6, 12) }
  if (m.extra === 'bag') { const R = b[2] * lift + 5, P: P3[] = Array.from({ length: 33 }, (_, i) => { const t = (i / 32) * Math.PI * 2, v = 0.52 * Math.sin(t), c = Math.sqrt(1 - v * v); return [b[0] + Math.sin(t) * R * c * 0.97, -b[1] + v * (b[3] * lift + 5), Math.cos(t) * R * c * DEPTH] }); add(g, loft(P, 6, 80, 8, 0.45), mat('#A7683F', { r: 0.6 })); const e = new T.Group(), p = P[24]; e.position.set(p[0] - 14, p[1] - 26, p[2] + 34); e.rotation.y = -0.95; g.add(e); add(e, keep('bagb', () => box(88, 66, 34, 14)), mat('#A7683F', { r: 0.6 })); add(e, keep('bagf', () => box(92, 40, 12, 12)), mat('#C07F4E', { r: 0.6 }), 0, 15, 17); add(e, keep('bagl', () => box(18, 20, 6, 4)), gold, 0, 0, 25) }
  if (m.extra === 'lights') for (let j = 0; j < 2; j++) { const P: P3[] = Array.from({ length: 49 }, (_, i) => { const t = (i / 48) * Math.PI * 2, y = ch.y + (j ? 50 : -30) + Math.sin(t * 2 + j) * 12 + Math.cos(t) * 22; const v = Math.max(-0.95, Math.min(0.95, (y - b[1]) / b[3])), r = Math.sqrt(1 - v * v) * b[2] * lift + 6; return [b[0] + Math.sin(t) * r, -y, Math.cos(t) * r * DEPTH] }); add(g, loft(P, 2.4, 96, 6), mat('#2D5148')); const col = ['#F0B94A', '#E2494C', '#6FC0E4', '#F2A09B', '#8DC663']; for (let i = 0; i < 12; i++) { const p = P[i * 4 + j * 2], c = col[(i + j * 2) % 5]; S(g, [7, 10, 7], mat(c, { r: 0.25, e: c, ei: 0.7 }), p[0] * 1.02, p[1] - 11, p[2] * 1.02, 12) } }
  if (m.extra === 'apron') { const tx = paint('ap' + a, 128, 128, x => { x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.fillStyle = CREAM; for (let j = 0, q = 0; j < 128; j += 26, q++) for (let i = 0; i < 140; i += 32) { x.beginPath(); x.arc(i + (q % 2) * 16, j + 12, 6, 0, 7); x.fill() } }), am = mat('#FFFFFF', { map: tx, r: 0.9 }), K = lift + 0.03; panel(g, b, (s, t) => [(s - 0.5) * 2 * (0.34 + 0.24 * t), -0.4 + 1.05 * t], am, K, lift - 0.01); panel(g, b, (s, t) => [(s - 0.5) * 0.6, 0.12 + 0.28 * t], mat(tone(a, 0.12), { r: 0.9 }), K + 0.025, K - 0.01, false, 10, 8); hoop(g, b, 0.02, 5, mat(tone(a, -0.1)), lift + 0.005, 1.5); for (const q of [-1, 1]) { seam(g, b, [[q * 0.32, -0.38], [q * 0.4, -0.62], [q * 0.42, -0.86]], 5, mat(tone(a, -0.1)), lift + 0.01); const l = S(g, [26, 18, 8], mat(tone(a, 0.05), { r: 0.9 }), b[0] + q * 26, -b[1] - 4, -(b[2] * (lift + 0.03)), 18); l.rotation.z = q * 0.25 } }
}
const buttons = (g: T.Object3D, m: Man, B: Body, a: string) => {
  if (m.buttons === 'none' || m.outfit !== 'none' || m.extra === 'apron') return
  const pts = m.extra === 'chain' ? B.btn.slice(1) : B.btn, s = 1.02 / Math.sqrt(B.k)
  pts.forEach(([x, y], i) => {
    const b = B.balls.reduce((p, q) => (Math.abs((y - q[1]) / q[3]) < Math.abs((y - p[1]) / p[3]) ? q : p)), u = (x - b[0]) / b[2], v = (y - b[1]) / b[3], c = ['#C93F42', '#F0B94A', '#2A6B5C', '#7FC1DB', '#7C3F63'][i % 5], put = (geo: T.BufferGeometry, mm: T.Material, k = 1, o = 1.0) => stick(g, b, u, v, geo, mm, o, k * s), disc = keep('btn', () => lathe([[0, 0], [0.9, 0], [1, 0.2], [0.85, 0.42], [0, 0.36]], 20).rotateX(Math.PI / 2))
    switch (m.buttons) {
      case 'color': put(disc, mat(c, { r: 0.35 }), 15); put(keep('bh', () => ring(0.55, 0.07, 20).rotateX(Math.PI / 2)), mat(tone(c, -0.3)), 15, 1.03); break
      case 'heart': put(keep('hh', () => puff(heartShape(1), 0.16, 0.12)), mat(a, { r: 0.35 }), 15, 1.01); break
      case 'star': put(keep('ws', () => puff(starShape(1, 0.46, 6), 0.14, 0.08)), mat(a, { r: 0.35 }), 18, 1.01); break
      case 'wood': put(disc, mat('#B98255', { r: 0.8, b: 'bark', bs: 1 }), 16); for (const t of [45, -45]) { const q = put(keep('wst', () => loft([[-0.35, 0, 0.1], [0, 0, 0.2], [0.35, 0, 0.1]], 0.09, 6, 6)), mat(CREAM), 16, 1.03); q.rotateZ(t * deg) } break
      case 'bell': { const q = put(keep('bll', () => new T.SphereGeometry(1, 20, 14)), mat(GOLD, { r: 0.25 }), 14, 1.03); void q; put(keep('bls', () => box(1.3, 0.16, 0.2, 0.06)), mat('#7C4A22'), 14, 1.1); break }
      default: { const q = put(keep('coalb', () => smooth(mold(new T.IcosahedronGeometry(1, 3), p => p.multiplyScalar(1 + 0.14 * noise(p.x * 2.4, p.y * 2.4, p.z * 2.4))))), mat(COAL, { r: 0.6 }), 12.5, 1.005); q.rotateZ(i) }
    }
  })
}

export type Rig = { root: T.Group; body: T.Group; head: T.Group; neck: number; armL: T.Object3D; armR: T.Object3D; lids: T.Object3D[]; tails: T.Object3D[]; boards: T.Object3D[]; k: number; box: { r: number; top: number }; sigs: Record<string, string>; own: () => void }
type PartK = 'eyes' | 'mouth' | 'nose' | 'cheeks' | 'glasses' | 'hat' | 'ears' | 'scarf' | 'buttons' | 'extra' | 'feet' | 'arms'
const FACE: PartK[] = ['cheeks', 'eyes', 'mouth', 'nose', 'glasses', 'hat', 'ears'], TRUNK: PartK[] = ['buttons', 'extra', 'feet', 'scarf', 'arms']
const NAMES: Partial<Record<PartK, string[]>> = { eyes: ['!p:eyeL', '!p:eyeR'], arms: ['!p:armL', '!p:armR'] }
/** What each piece depends on, so moving the carrot rebuilds the carrot and nothing else. */
const sign = (m: Man): Record<string, string> => {
  const A = (...k: (keyof Man['adj'])[]) => k.map(q => [m.adj[q], m.off.includes(q)]), j = (...v: unknown[]) => JSON.stringify(v)
  return {
    base: j(m.body, m.balls, m.tall, m.hd, m.w, m.h, m.snowC, m.outfit, m.outfitC, m.outfit === 'none' ? '' : m.accent, m.outfit !== 'none' && m.scarf !== 'none' && m.scarf !== 'tie'), eyes: j(m.eyes, m.eyeC, A('eyes', 'eyeL', 'eyeR')), mouth: j(m.mouth, A('mouth')), nose: j(m.nose, m.noseC, A('nose')), cheeks: j(m.cheeks, A('cheeks')), glasses: j(m.glasses, m.accent, A('glasses')),
    hat: j(m.hat, m.hatC, m.accent, A('hat')), ears: j(m.ears, m.accent, m.hat === 'none' || m.hat === 'bow', A('ears')), scarf: j(m.scarf, m.scarfC, m.accent, A('scarf')), buttons: j(m.buttons, m.accent, m.extra, A('buttons')), extra: j(m.extra, m.accent, A('extra')), feet: j(m.feet, m.accent, m.outfitC, A('feet')), arms: j(m.arms, m.hands, m.hold, m.scarfC, A('armL', 'armR', 'hold'))
  }
}
/** Things round the body turn about its axis, slide up and down, tilt and grow about their own middle. */
const collarOf = (g: T.Group, m: Man, k: 'scarf' | 'buttons' | 'extra' | 'feet', y: number) => { const a = m.adj[k] ?? NONE, w = new T.Group(), o = new T.Group(); w.name = '!p:' + k; w.position.y = -y - a[1]; w.rotation.set(0, a[0] * deg, 0); g.add(w); w.scale.setScalar(a[2]); o.rotation.z = -a[3] * deg; w.add(o); const i = new T.Group(); i.position.y = y; o.add(i); return i }
const faceOf = (B: Body, m: Man): { head: T.Group; F: Face } => { const head = new T.Group(), f = new T.Group(), u = B.head[2] / 112, hr = 112 * (B.head[3] / B.head[2]); f.position.set(B.head[0], -(B.head[1] - B.neck.y), 0); f.scale.setScalar(u); f.rotation.z = -B.tilt * deg; head.add(f); return { head, F: { g: f, hr, m } } }
const partInto = (k: PartK, m: Man, B: Body, F: Face, g: T.Group, ready: () => void) => {
  const a = dye(m.accent), oc = dye(m.outfitC), sc = dye(m.scarfC), lift = m.outfit === 'none' ? 1 : m.outfit === 'overalls' ? 1.03 : m.outfit === 'puffer' ? 1.1 : 1.06
  if (k !== 'arms' && m.off.includes(k)) return
  switch (k) {
    case 'eyes': return eyes(F)
    case 'mouth': return mouth(F)
    case 'nose': return nose(F)
    case 'cheeks': return cheeks(F)
    case 'glasses': return glasses(F, a)
    case 'hat': return hat(F, m.hat, dye(m.hatC), a)
    case 'ears': return ears(F, a)
    case 'buttons': return buttons(collarOf(g, m, 'buttons', B.chest.y), m, B, a)
    case 'extra': return extras(collarOf(g, m, 'extra', B.chest.y), m, B, a, lift)
    case 'feet': return shoes(collarOf(g, m, 'feet', 0), m.feet, a, oc, B.balls[0])
    case 'scarf': return scarf(collarOf(g, m, 'scarf', B.neck.y), B, m.scarf, sc, a, lift)
    case 'arms': {
      const [l, r] = handsOf(m, B), L = arm(g, m, B, l, -1, oc, a, sc); arm(g, m, B, r, 1, oc, a, sc)
      for (const [n, q] of [['armL', '!p:armL'], ['armR', '!p:armR']]) if (m.off.includes(n)) g.children.filter(c => c.name === q).forEach(c => g.remove(c))
      if (m.hold === 'none' || m.off.includes('hold') || m.off.includes('armL')) return
      const h = HOLD_AT[m.hold] ?? { x: 0, y: 0, s: 1 }, q = m.adj.hold ?? NONE, hug = m.arms === 'hug', s = h.s * (hug ? 1.12 : 1) * q[2], o = new T.Group(), tx = itemTexture(m.hold, ready); o.name = '!p:hold'; o.userData.keep = true
      o.position.set(hug ? -L.x + q[0] : L.H[0] + q[0], hug ? -(B.sh.y + 78) - L.y - q[1] : L.H[1] - q[1], hug ? B.balls[B.balls.length - 1][2] * 1.12 - L.z + 2 + q[4] : L.H[2] + 8 + q[4]); o.rotation.z = -q[3] * deg
      const e = new T.Mesh(new T.PlaneGeometry(tx.size, tx.size), new T.MeshBasicMaterial({ map: tx.map, transparent: true, alphaTest: 0.02, toneMapped: false })); e.position.set(-h.x * s, h.y * s, 0); e.scale.setScalar(s); e.userData.own = true; o.add(e); L.o.add(o)
    }
  }
}
const drop = (o: T.Object3D) => o.traverse(q => { if (q.userData.own) { (q as T.Mesh).geometry.dispose(); const mm = (q as T.Mesh).material as T.Material; if (mm.type === 'MeshBasicMaterial') mm.dispose() } })
const size = (r: Rig, o: T.Object3D) => { const b = new T.Box3().setFromObject(o); if (b.isEmpty()) return; r.box.r = Math.min(900, Math.max(r.box.r, Math.hypot(Math.max(-b.min.x, b.max.x), Math.max(-b.min.z, b.max.z) * 0.6), -b.min.z, b.max.z)); r.box.top = Math.max(r.box.top, b.max.y) }
/** Look up everything that moves by itself. */
const wire = (r: Rig) => { r.lids = []; r.tails = []; r.boards = []; r.root.traverse(o => { if (o.name === '!lid') r.lids.push(o); if (o.name === '!tail') { o.userData.z ??= o.rotation.z; r.tails.push(o) } if (o.name === '!p:hold') r.boards.push(o); if (o.name === '!armL') r.armL = o; if (o.name === '!armR') r.armR = o }) }
/** Build him from the design. `ready` fires when a held picture has loaded. */
export const build = (m: Man, ready: () => void): Rig => {
  const B = bodyOf(m), root = new T.Group(), g = new T.Group()
  snowCol = m.snowC ? mix(dye(m.snowC), '#F6F9FC', 0.52) : '#F6F9FC'
  g.name = '!body'; root.add(g); g.scale.setScalar(B.k)
  const hb: Ball = [B.head[0], B.head[1], B.head[2], B.head[3]]
  B.balls.forEach((b, i) => snowball(g, b, i * 3 + 2, [...B.balls.filter((_, j) => Math.abs(j - i) === 1), ...(i === B.balls.length - 1 ? [hb] : [])]))
  // loose snow he stands in
  { const r = B.balls[0][2] * 0.78, q = add(g, keep('skirt', () => smooth(mold(new T.SphereGeometry(1, 72, 24), p => { const a = Math.atan2(p.x, p.z), k = 1 + 0.09 * noise(Math.sin(a) * 2.4 + 5, Math.cos(a) * 2.4, 1); p.x *= k; p.z *= k; p.y = Math.max(0, p.y * (1 + 0.5 * noise(Math.sin(a) * 3, Math.cos(a) * 3, 4))) }))), mat(mix(snowCol, '#FFFFFF', 0.3), { r: 1, b: 'snow', bs: 0.75 }), B.balls[0][0], -2, 0); q.scale.set(r, 19, r) }
  wear(g, B, m.outfit, dye(m.outfitC), dye(m.accent), m.scarf !== 'none' && m.scarf !== 'tie')
  const { head, F } = faceOf(B, m); head.name = '!head'; head.position.set(0, -B.neck.y, 0); g.add(head); snowball(F.g, [0, 0, 112, F.hr], 11, [[0, F.hr * 1.7, 118, 110]])
  FACE.forEach(k => partInto(k, m, B, F, g, ready)); TRUNK.forEach(k => partInto(k, m, B, F, g, ready))
  fuse(root); root.updateMatrixWorld(true)
  const r: Rig = { root, body: g, head, neck: -B.neck.y, armL: root, armR: root, lids: [], tails: [], boards: [], k: B.k, box: { r: 0, top: 0 }, sigs: sign(m), own: () => drop(root) }
  size(r, root); wire(r); return r
}
/** Bring an existing figure up to date. Only pieces that changed are made again; false means the body itself changed. */
export const refit = (r: Rig, m: Man, ready: () => void): boolean => {
  const n = sign(m); if (n.base !== r.sigs.base) return false
  const B = bodyOf(m), todo = [...FACE, ...TRUNK].filter(k => n[k] !== r.sigs[k]); if (!todo.length) return true
  for (const k of todo) {
    const onHead = FACE.includes(k), home = onHead ? r.head : r.body, names = NAMES[k] ?? ['!p:' + k]
    home.children.filter(c => names.includes(c.name)).forEach(c => { drop(c); home.remove(c) })
    const { head, F } = faceOf(B, m), g = new T.Group(); partInto(k, m, B, F, g, ready); const src = onHead ? head : g; fuse(src); [...src.children].forEach(c => { home.add(c) })
  }
  r.sigs = n; const keep0 = [r.root.rotation.y, r.body.scale.clone()] as const; r.root.rotation.y = 0; r.body.scale.setScalar(r.k); r.root.updateMatrixWorld(true); todo.forEach(k => r.root.traverse(o => { if ((NAMES[k] ?? ['!p:' + k]).includes(o.name)) size(r, o) })); r.root.rotation.y = keep0[0]; r.body.scale.copy(keep0[1]); wire(r); return true
}
