import * as T from 'three'
import type { Man, Nudge } from '../../shared/scene'
import { DYES, type Dye } from '../../shared/ids'
import { bodyOf, elbow, handsOf, HEADP, type Body, type Hand } from '../art/body'
import { HOLD_AT } from '../art/items'
import { add, box, cloth, deg, fine, fuse, fuzz, gloss, heartShape, keep, lathe, loft, mat, mold, noise, paint, puff, ring, S, seg, smooth, starShape, tone, V, type P3 } from './kit'
import { itemTexture } from './pics'
import { chested, metal, necktie, patch, roll, skinOf, sleeve, strap, wear, type Skin } from './clothes'

/**
 * The snowman as a real solid: matte snow balls, coal, a carrot, and clothes cut to fit whatever pile the player builds.
 * Built on the measurements in art/body.ts, so pins, handles and the camera line up with him exactly.
 */
type Ball = [number, number, number, number]
const CREAM = '#FFF6E6', GOLD = '#F0B94A', CRAN = '#C93F42', COAL = '#2A3038', BARK = '#6B4634', CARROT = '#F07F2E'
const dye = (k: string) => DYES[k as Dye]
const mix = (a: string, b: string, t: number) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
let snowCol = '#F6F9FC'
const snow = () => mat(snowCol, { r: 0.97, b: 'snow', bs: 0.75, vc: true, k: 'snow' })
const DEPTH = 0.97

const rolled = new Map<string, T.BufferGeometry>()
/** A hand-rolled ball: a little lumpy, darker where another ball sits on it. */
const snowball = (g: T.Object3D, [x, y, rx, ry]: Ball, seed: number, near: Ball[]) => {
  const memo = JSON.stringify([fine, x, y, rx, ry, seed, near]), had = rolled.get(memo); if (had) { const m = add(g, had, snow(), x, -y, 0); m.scale.set(rx, ry, rx * DEPTH); return m }
  const geo = smooth(mold(new T.SphereGeometry(1, seg(56), seg(40)), p => p.multiplyScalar(1 + 0.012 * noise(p.x * 2.2 + seed, p.y * 2.2, p.z * 2.2) + 0.005 * noise(p.x * 6, p.y * 6 + seed, p.z * 6)))), P = geo.attributes.position, col = new Float32Array(P.count * 3)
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
/** Cloth panel that follows the ball: `at(s,t)` maps the unit square to the pattern sheet. */
const panel = (g: T.Object3D, b: Ball, at: (s: number, t: number) => [number, number], m: T.Material, o = 1.09, base = 1.045, back = false, nx = 18, ny = 14) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const s = i / nx, t = j / ny, [u, v] = at(s, t), e = Math.min(1, Math.min(s, 1 - s) * nx * 0.6, Math.min(t, 1 - t) * ny * 0.6), p = onBall(b, u, v, base + (o - base) * Math.sqrt(e)); pos.push(back ? 2 * b[0] - p.x : p.x, p.y, back ? -p.z : p.z); uv.push(s, 1 - t); if (i && j) { const q = j * (nx + 1) + i; idx.push(q, q - nx - 1, q - 1, q - 1, q - nx - 1, q - nx - 2) } }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals()
  // mirrored panels come out inside-out; turn them the right way
  { const mid = Math.floor(ny / 2) * (nx + 1) + Math.floor(nx / 2), n = geo.attributes.normal, q = geo.attributes.position; if ((q.getX(mid) - b[0]) * n.getX(mid) + (q.getY(mid) + b[1]) * n.getY(mid) + q.getZ(mid) * n.getZ(mid) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t } geo.setIndex(idx); geo.computeVertexNormals() } }
  return add(g, geo, m)
}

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
  const A = f.m.adj.eyes ?? NONE, tint = f.m.eyeC ? dye(f.m.eyeC) : '', coal = mat(tint || COAL, { r: 0.45 }), shine = mat('#FFFFFF', { r: 0.3, e: '#FFFFFF', ei: 0.6 }), dark = mat(tint ? tone(tint, -0.55) : '#1B222B', { r: 0.14 }), line = mat(tint || '#232A33', { r: 0.6 })
  const at = (q: number, fn: (e: T.Group) => void) => {
    if (f.m.off.includes(q < 0 ? 'eyeL' : 'eyeR')) return
    const n = (q < 0 ? f.m.adj.eyeL : f.m.adj.eyeR) ?? NONE, t = -A[3] * deg, lx = q * EX * A[2], X = lx * Math.cos(t), Y = Math.max(-f.hr * 0.93, Math.min(f.hr * 0.93, EY + A[1] + n[1] - lx * Math.sin(t)))
    const w = new T.Group(), p = new T.Group(), e = new T.Group(); w.name = q < 0 ? '!p:eyeL' : '!p:eyeR'; w.rotation.y = (A[0] + n[0]) * deg; f.g.add(w); p.position.set(X, -Y, hz(X, Y, f.hr) + A[4] + n[4]); p.rotation.z = -(A[3] + n[3]) * deg; lean(p, X, Y, f.hr); p.scale.setScalar(A[2] * n[2]); w.add(p); e.name = '!lid'; p.add(e); fn(e)
  }
  const loc = (x: number, y: number, o = 1): P3 => [x, y, o - (x * x + y * y) / 224], arcs = (e: T.Group, pts: [number, number][], r: number | number[]) => add(e, loft(pts.map(([x, y]) => loc(x, y)), r, 18, 10), line)
  const dot = (e: T.Group) => { S(e, [11, 12.5, 8], coal, 0, 0, 1); S(e, 2.6, shine, -3.6, 4.4, 8, 12) }
  const spark = (e: T.Group) => {
    const c = f.m.eyeC, look = paint('eye' + c, 192, 192, x => {
      const base = tint || '#4C9CC9', g = x.createRadialGradient(96, 150, 6, 96, 118, 100); x.fillStyle = '#0D141C'; x.fillRect(0, 0, 192, 192); g.addColorStop(0, tone(base, 0.55)); g.addColorStop(0.34, base); g.addColorStop(0.72, tone(base, -0.62)); g.addColorStop(1, 'rgba(13,20,28,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(96, 104, 78, 80, 0, 0, 7); x.fill()
      for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2 + 0.05; x.strokeStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(5,14,24,.20)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(96 + Math.cos(a) * 36, 98 + Math.sin(a) * 38); x.lineTo(96 + Math.cos(a) * 74, 104 + Math.sin(a) * 76); x.stroke() }
      const p = x.createRadialGradient(96, 92, 20, 96, 92, 50); p.addColorStop(0, '#0A1017'); p.addColorStop(0.78, '#0A1017'); p.addColorStop(1, 'rgba(10,16,23,0)'); x.fillStyle = p; x.fillRect(0, 0, 192, 192); const t = x.createLinearGradient(0, 0, 0, 96); t.addColorStop(0, 'rgba(6,10,16,.95)'); t.addColorStop(1, 'rgba(6,10,16,0)'); x.fillStyle = t; x.fillRect(0, 0, 192, 96)
    }), ball = add(e, keep('eyeball', () => { const q = new T.SphereGeometry(1, seg(36), seg(24)), P = q.attributes.position, U = q.attributes.uv as T.BufferAttribute; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) * 0.5 + 0.5, P.getY(i) * 0.5 + 0.5); return q }), mat('#FFFFFF', { map: look, r: 0.16 }), 0, 0, 0.5); ball.scale.set(17.5, 20.5, 9.5); S(e, [5.8, 6.6, 2.2], shine, -5.4, 8, 8.4, 18).rotation.z = 0.35; S(e, [2.7, 2.9, 1.2], shine, 6.6, -5.2, 8.6, 12); S(e, [1.5, 1.6, 1], shine, 3, 11, 8.5, 10) }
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
/** Foil-balloon numbers, each a fat tube bent into shape, about 60 units tall. */
const NUM: Record<string, [number, number][]> = { 2: [[-12, 11], [-10, 19], [0, 24], [10, 20], [13, 11], [9, 1], [-1, -10], [-11, -20], [-12.5, -23.5], [-8, -24], [2, -24], [14, -24]], 7: [[-13, 23], [-5, 23.5], [7, 23.5], [13, 23], [13.5, 19], [9, 8], [2, -7], [-2, -24]] }
const digit = (d: string) => keep('num' + d, () => (d === '0' ? smooth(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return V(Math.sin(a) * 12.5, Math.cos(a) * 24, 0) }), true), seg(56, 20), 6.4, seg(14, 8), true)) : loft(NUM[d].map(([x, y]) => [x, y, 0] as P3), 6.4, 52, 14)))
const glasses = (f: Face, c: string) => {
  const k = f.m.glasses; if (k === 'none') return
  const { o, put } = slot(f, 'glasses'), fr = mat(tone(c, -0.12), { r: 0.35 }), dark = mat('#2A3440', { r: 0.3 }), X = 39, z0 = put(0, -13, 0)[2] + 8, g = new T.Group(); g.position.z = z0; o.add(g)
  const lens = (geo: T.BufferGeometry, x: number, m: T.Material) => { const q = add(g, geo, m, x, 0, 0); q.castShadow = false; return q }, clear = (col: string, o: number) => { const q = mat(col, { r: 0.06, o }); q.depthWrite = false; return q }, glass = clear('#DDF0FA', 0.2)
  const temples = (m: T.Material, x = 72, y = 3) => { for (const q of [-1, 1]) add(g, loft([[q * x, y, -3], [q * 104, 5, -z0 * 0.55], [q * 113, 2, -z0]], 2.8, 14, 8), m) }, bridge = (m: T.Material, r = 2.8) => add(g, loft([[-9, 2, 0], [0, 6, 2], [9, 2, 0]], r, 10, 8), m)
  const hollow = (s: T.Shape, n: number) => { const pts = s.getPoints(22), geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts.slice(0, -1).map(p => V(p.x, p.y, 0)), true), 84, n, 10, true); return geo }
  /** A lens blown a little forward, so light slides over it as he turns. */
  const blown = (s: T.Shape, up = 7) => { const pts = s.getSpacedPoints(72).slice(0, -1), n = pts.length, R = 7, c = pts.reduce((a, p) => [a[0] + p.x / n, a[1] + p.y / n], [0, 0]), pos: number[] = [c[0], c[1], up], idx: number[] = []; for (let r = 1; r <= R; r++) pts.forEach(p => pos.push(c[0] + ((p.x - c[0]) * r) / R, c[1] + ((p.y - c[1]) * r) / R, up * (1 - (r / R) ** 2))); for (let i = 0; i < n; i++) { idx.push(0, 1 + i, 1 + ((i + 1) % n)); for (let r = 0; r < R - 1; r++) { const a = 1 + r * n + i, b = 1 + r * n + ((i + 1) % n); idx.push(a, a + n, b, b, a + n, b + n) } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setIndex(T.ShapeUtils.isClockWise(pts) ? idx.map((_, i) => idx[i - (i % 3) + [0, 2, 1][i % 3]]) : idx); q.computeVertexNormals(); return q }
  const pair = (s: () => T.Shape, key: string, m: T.Material, l: T.Material, rim = 3.4, up = 6) => { for (const q of [-1, 1]) { const e = lens(keep(key + 'l', () => blown(s(), up)), q * X, l); if (q < 0) e.scale.x = -1; const h = add(g, keep(key, () => hollow(s(), rim)), m, q * X, 0, 0); if (q < 0) h.scale.x = -1 } temples(m); bridge(m) }
  const circle = (r: number) => () => { const s = new T.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s }
  switch (k) {
    case 'round': pair(circle(29), 'gr', fr, glass); break
    case 'square': pair(() => { const s = new T.Shape(), w = 30, h = 22, r = 10; s.absarc(w - r, h - r, r, 0, 1.57, false); s.absarc(-w + r, h - r, r, 1.57, 3.14, false); s.absarc(-w + r, -h + r, r, 3.14, 4.71, false); s.absarc(w - r, -h + r, r, 4.71, 6.28, false); s.closePath(); return s }, 'gq', fr, glass); break
    case 'heart': pair(() => heartShape(33), 'gh', fr, clear(mix(c, '#ffffff', 0.12), 0.72), 3.6, 8); break
    case 'starry': pair(() => starShape(37, 0.6), 'gs', fr, clear(mix(c, '#ffffff', 0.1), 0.72), 3.4, 8); break
    case 'shades': pair(() => { const s = new T.Shape(); s.moveTo(-30, 20); s.bezierCurveTo(-10, 25, 16, 25, 35, 21); s.bezierCurveTo(38, 8, 33, -14, 22, -21); s.bezierCurveTo(8, -28, -10, -27, -20, -19); s.bezierCurveTo(-29, -10, -32, 6, -30, 20); return s }, 'gd', dark, clear('#121A24', 0.95), 3.8, 9); add(g, keep('gdb', () => box(44, 6, 7, 3)), dark, 0, 18, 1); break
    case 'y2k': pair(() => { const s = new T.Shape(); s.moveTo(-32, 7); s.bezierCurveTo(-30, 18, -8, 21, 10, 20); s.bezierCurveTo(28, 19, 42, 17, 43, 9); s.bezierCurveTo(44, -4, 26, -18, 6, -20); s.bezierCurveTo(-18, -22, -34, -12, -32, 7); return s }, 'gy', metal('#D5DEE6'), clear(mix(c, '#F2B8DA', 0.18), 0.6), 2.2, 9); break
    case 'pixel': { const on = ['111111111111111', '.111111.111111.', '..1111...1111..'], u = 11.4, b = keep('px', () => box(u, u, 9, 0.8)), w = mat('#FFFFFF', { r: 0.4 }), m = mat('#1E2A36', { r: 0.4 }); on.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') add(g, b, (j === 0 && (i === 2 || i === 10)) || (j === 1 && (i === 3 || i === 11)) ? w : m, (i - 7) * u, 12 - j * u, 1) })); temples(m, 84); break }
    case 'ski': { const st = mat(tone(c, -0.25), { r: 0.8 }), fm = mat(c, { r: 0.4 }); const R = 112 + 5, arc = (y: number, r: number, a: number): P3[] => Array.from({ length: 11 }, (_, i) => { const q = (i / 10 - 0.5) * 2 * a; return [Math.sin(q) * r, y, Math.cos(q) * r * DEPTH - z0] }); add(g, loft([...arc(0, R, 0.95)], 27, 24, 18, 0.45), fm); add(g, loft(arc(0, R + 8, 0.78), 19, 24, 18, 0.45), mat('#F4A94E', { r: 0.1 })); const back = Array.from({ length: 15 }, (_, i) => { const q = 0.95 + (i / 14) * (Math.PI * 2 - 1.9); return [Math.sin(q) * (R - 1), 0, Math.cos(q) * (R - 1) * DEPTH - z0] as P3 }); add(g, loft(back, 10, 40, 10, 0.35), st); break }
    case 'g2027': { const m = metal(), rim = mat(c, { r: 0.3 }); pair(circle(29), 'gn', rim, clear('#FFF1C9', 0.26), 4.2); [...'2027'].forEach((d, i) => { const q = add(g, digit(d), m, [-57, -20, 20, 57][i], [39, 46, 46, 39][i], 0); q.scale.setScalar(0.86); q.rotation.z = [11, 3, -3, -11][i] * deg }); break }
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
    case 'top': { const m = mat(tone(c, -0.42), { r: 0.58 }); g.rotation.z = -5 * deg; add(g, keep('topb', () => lathe([[0, 58], [118, 56], [136, 64], [134, 70], [110, 66], [80, 68]], 48)), m).scale.z = 0.92; add(g, keep('topc', () => lathe([[78, 62], [76, 66], [70, 130], [76, 186], [73, 193], [60, 194], [0, 194]], 48)), m); add(g, keep('topr', () => lathe([[79, 70], [80, 72], [76, 98], [74, 100]], 48)), mat(a, { r: 0.5 })); for (const [x, y, r] of [[34, 90, 7], [44, 84, 7], [38, 78, 6]]) S(g, r, gloss(CRAN), x, y, 74 - (x - 30) * 0.4, 14); for (const q of [-1, 1]) { const l = S(g, [18, 8, 4], mat('#3F8A5B'), 40 + q * 17, 86, 66 - q * 8, 16); l.rotation.set(0, 0.5, q * 0.5) } break }
    case 'beanie': { const kn = cloth(c, 'knit', 5); dome(102, 112, 50, kn); const b = shellBand(g, 103, 112, 50, 0.44, 0.6, mat(a, { r: 0.95, b: 'knit', bs: 4 })); void b; const cu = add(g, keep('cuff', () => lathe([[100, 34], [108, 36], [112, 54], [110, 72], [102, 76]], 64)), cloth(tone(c, 0.1), 'rib', 5)); cu.scale.z = DEPTH; fuzz(g, 30, CREAM, 0, 178, 0, 0.12); break }
    case 'santa': { dome(100, 96, 48); const t = new T.Group(); t.name = '!tail'; t.position.set(24, 128, 0); g.add(t); add(t, loft([[-34, -8, 0], [6, 22, 6], [50, 14, 14], [84, -18, 20], [94, -56, 22]], [62, 46, 32, 20, 12], 26, 20), w); fuzz(t, 23, CREAM, 95, -76, 22, 0.13); fuzzRing(g, 106, 48, 20, CREAM); break }
    case 'beret': { const q = S(g, [122, 40, 118], w, 8, 104, -4, 48); q.rotation.z = -0.1; add(g, keep('stem', () => loft([[0, 0, 0], [3, 10, 0], [8, 17, 0]], [5, 4, 4], 8, 8)), w, 12, 142, -4); rim(97, 68, 10, cloth(tone(c, -0.12))); badge(keep('st14', () => puff(starShape(14, 0.5), 4, 2)), mat(GOLD, { r: 0.35 }), 112, 104, -46, 0.05); break }
    case 'flaps': { const fur = '#EBDCC2'; dome(103, 112, 48, cloth(c)); const p = fuzz(g, [86, 36, 24], fur, 0, 88, 84, 0.1); p.rotation.x = -0.28; for (const q of [-1, 1]) { fuzz(g, [20, 56, 42], fur, q * 108, 14, -4, 0.1); add(g, loft([[q * 112, -34, 0], [q * 114, -60, 4], [q * 106, -78, 6]], 2.6, 10, 8), mat(BARK)); S(g, 7, mat(a), q * 106, -82, 6, 12) } fuzz(g, [92, 30, 22], fur, 0, 60, -88, 0.1); break }
    case 'h2027': {
      // a headband from ear to ear, and the year bouncing over it on four springs
      const m = metal(), wire = metal('#D5DEE6'), band = add(g, keep('hb27', () => new T.TorusGeometry(114.5, 6.5, seg(12), seg(56), Math.PI)), cloth(c), 0, 0, 0); band.scale.z = 1.9
      ;[...'2027'].forEach((d, i) => { const t = (i - 1.5) * 21 * deg, o = new T.Group(); o.rotation.z = -t; g.add(o); add(o, keep('coil27', () => loft(Array.from({ length: 22 }, (_, n) => { const u = n / 21, q = u * Math.PI * 6; return [Math.cos(q) * 4.4, u * 17, Math.sin(q) * 4.4] as P3 }), 1.3, 60, 6)), wire, 0, 118, 0); const e = add(o, digit(d), m, 0, 168, 0); e.scale.setScalar(1.24); e.rotation.z = t * 0.34; S(o, 5.4, mat(CRAN, { r: 0.35 }), 0, 119, 0, 14) })
      for (const q of [-1, 1]) { const e = add(g, keep('hb27s', () => puff(starShape(17, 0.5), 5, 3)), mat(a, { r: 0.35 }), q * 118, 2, 8); e.rotation.y = q * 0.9 } break
    }
    case 'grad': { const m = mat(tone(c, -0.42), { r: 0.75 }), z = new T.Group(); add(g, keep('gradc', () => lathe([[98, 46], [100, 60], [92, 112], [0, 116]], 48, false)), m); add(g, keep('gradb', () => box(200, 200, 9, 5).rotateX(Math.PI / 2)), m, 0, 122, 0).rotation.set(0.32, Math.PI / 4, 0, 'XYZ'); g.rotation.x = 0.06; S(g, [8, 5, 8], mat(GOLD), 0, 129, 0, 14); z.name = '!tail'; z.position.set(84, 127, 62); g.add(z); add(g, loft([[0, 129, 0], [44, 130, 32], [84, 128, 62]], 2.6, 12, 8), mat(GOLD)); add(z, loft([[0, 0, 0], [3, -16, 3], [3, -34, 3]], 2.6, 10, 8), mat(GOLD)); add(z, keep('tas', () => lathe([[0, 0], [7, -2], [6, -8], [11, -40], [0, -40]], 16)), mat(GOLD, { r: 0.9, b: 'rib', bs: 3 }), 3, -34, 3); break }
    case 'bucket': { add(g, keep('buc', () => lathe([[94, 70], [92, 74], [80, 108], [70, 158], [58, 166], [0, 168]], 48)), w); add(g, keep('bub', () => lathe([[90, 70], [108, 52], [128, 31], [134, 30], [132, 34], [112, 60], [90, 82]], 48)), mat(c, { r: 0.92, b: 'fleece', bs: 1.4, side: true })); add(g, keep('bus', () => lathe([[86, 96], [82, 112]], 48, false)), mat(a, { side: true })); for (const [r, y] of [[111, 62.5], [122, 48.5]]) add(g, keep('stq' + r, () => ring(r, 1.3)), mat(tone(c, -0.3)), 0, y, 0); break }
    case 'sidara': {
      // a boat of felt pinched along the top, with the deep turn-up that dips over the brow
      const felt = cloth('#2F3742'), grid = (key: string, nx: number, ny: number, f: (u: number, v: number) => T.Vector3) => keep(key, () => { const pos: number[] = [], uv: number[] = [], idx: number[] = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = f(i / nx, j / ny); pos.push(p.x, p.y, p.z); uv.push(i / nx, j / ny); if (i && j) { const n = j * (nx + 1) + i; idx.push(n, n - 1, n - nx - 1, n - 1, n - nx - 2, n - nx - 1) } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(idx); return smooth(q) })
      add(g, grid('sid2', 72, 26, (u, v) => { const t = u * Math.PI * 2 - Math.PI, c = Math.cos(t), z = c * (101 - 15 * v), ridge = 108 + 15 * Math.max(0, c) ** 2 + 5 * Math.max(0, -c) ** 2 - 8 * (1 - c * c); return V(Math.sin(t) * 101 * Math.max(0, 1 - v ** 2.3) ** 0.72, 40 + ridge * Math.sin(v * Math.PI * 0.5) ** 0.92, z * DEPTH) }), felt)
      add(g, grid('sidb2', 96, 16, (u, v) => { const t = u * Math.PI * 2 - Math.PI, top = 60 - 30 * Math.exp(-((t / 0.34) ** 2)) + 10 * Math.exp(-(((Math.abs(t) - 1.2) / 0.7) ** 2)), a = v * Math.PI * 1.3 - 0.3, q = Math.max(0, Math.min(1, v * 1.25)), out = v < 0.8 ? 6 + 3 * Math.sin(q * Math.PI) : 6 - 14 * ((v - 0.8) / 0.2), r = (102 + out) * (1 - 0.055 * q); void a; return V(Math.sin(t) * r, 34 + top * (v < 0.8 ? v / 0.8 : 1 - 0.1 * ((v - 0.8) / 0.2) ** 2), Math.cos(t) * r * DEPTH) }), cloth('#363F4C'))
      add(g, keep('sidc', () => { const P = Array.from({ length: 73 }, (_, i) => { const t = (i / 72) * Math.PI * 2 - Math.PI, top = 60 - 30 * Math.exp(-((t / 0.34) ** 2)) + 10 * Math.exp(-(((Math.abs(t) - 1.2) / 0.7) ** 2)), r = 102.5; return [Math.sin(t) * r, 34 + top - 1.5, Math.cos(t) * r * DEPTH] as P3 }); return loft(P, 1.5, 144, 6) }), mat('#5C6878', { r: 0.9 })); g.rotation.z = 0.05; g.rotation.x = -0.05; break
    }
    case 'charawiya': { const net = paint('net' + c, 128, 128, x => { x.fillStyle = '#FBF3E4'; x.fillRect(0, 0, 128, 128); x.strokeStyle = c; x.lineWidth = 7; for (let i = -128; i < 256; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.moveTo(i, 128); x.lineTo(i + 128, 0); x.stroke() } }, false, 5, 2), m = mat('#FFFFFF', { map: net, r: 0.95 }), n2 = mat('#FFFFFF', { map: net, r: 0.95 }); dome(92, 100, 60, m); for (const [y, t, rx, rz, r] of [[56, 23, 0.1, 0.1, 97], [82, 22, -0.14, -0.16, 90], [106, 18, 0.08, 0.2, 76]]) { const q = add(g, keep(`turb${r}`, () => ring(r, t, 48)), n2, 0, y, 0); q.rotation.set(rx, 0, rz); q.scale.y = 1.05 } S(g, [22, 18, 18], n2, 74, 96, 50, 20); const t = new T.Group(); t.name = '!tail'; t.position.set(84, 78, 30); g.add(t); add(t, loft([[0, 0, 0], [22, -30, 4], [22, -78, 8], [12, -112, 10]], [14, 20, 22, 18], 16, 14, 0.4), n2); break }
    case 'crown': {
      const m = metal(), H2 = (t: number) => { const n = (t / (Math.PI * 2)) * 8, f = Math.abs(((n % 1) + 1) % 1 - 0.5) * 2; return 22 + 62 * f ** 1.5 }, wall = (r0: number, key: string, inn: boolean) => keep(key, () => { const nx = 160, ny = 10, pos: number[] = [], uv: number[] = [], idx: number[] = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const t = (i / nx) * Math.PI * 2, v = j / ny, h = H2(t) * v, r = r0 + h * 0.22; pos.push(Math.sin(t) * r, 54 + h, Math.cos(t) * r * DEPTH); uv.push(i / nx, v); if (i && j) { const n = j * (nx + 1) + i; if (inn) idx.push(n, n - nx - 1, n - 1, n - 1, n - nx - 1, n - nx - 2); else idx.push(n, n - 1, n - nx - 1, n - 1, n - nx - 2, n - nx - 1) } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(idx); return smooth(q) })
      add(g, wall(90, 'crw1', false), m); add(g, wall(86, 'crw2', true), metal('#B97F22')); add(g, keep('crw3', () => loft(Array.from({ length: 129 }, (_, i) => { const t = (i / 128) * Math.PI * 2, h = H2(t), r = 88 + h * 0.22; return [Math.sin(t) * r, 54 + h, Math.cos(t) * r * DEPTH] as P3 }), 2.6, 256, 8)), m)
      rim(90, 54, 6.5, m, 1.15); rim(92.5, 68, 2.4, m, 1); for (let i = 0; i < 8; i++) { const t = (i / 8) * Math.PI * 2, h = H2(t), r = 88 + h * 0.22, u = t + Math.PI / 8; S(g, 8.5, gloss(i % 2 ? c : '#5FB4DA'), Math.sin(t) * r, 59 + h, Math.cos(t) * r * DEPTH, 20); const j2 = add(g, keep('gem', () => new T.OctahedronGeometry(1, 2)), mat(i % 2 ? '#5FB4DA' : c, { r: 0.08 }), Math.sin(u) * 93, 66, Math.cos(u) * 93 * DEPTH); j2.scale.set(8, 8.5, 5); j2.rotation.y = u; const k2 = add(g, keep('gem', () => new T.OctahedronGeometry(1, 2)), mat(CRAN, { r: 0.08 }), Math.sin(t) * 97, 84, Math.cos(t) * 97 * DEPTH); k2.scale.set(6.5, 9, 4); k2.rotation.y = t } break
    }
    case 'chef': { const m = mat('#FFFDF8', { r: 0.95, b: 'fleece', bs: 0.8 }); add(g, keep('chb', () => lathe([[96, 46], [100, 50], [92, 96], [86, 100]], 48)), m); for (let i = 0; i < 7; i++) { const t = (i / 7) * Math.PI * 2; S(g, [50, 44, 50], m, Math.sin(t) * 58, 128, Math.cos(t) * 56, 24) } S(g, [74, 52, 72], m, 0, 148, 0, 30); break }
    case 'party': {
      const print = paint(`party:${c}:${a}`, 256, 256, x => { x.fillStyle = c; x.fillRect(0, 0, 256, 256); const col = [a, CREAM, tone(c, 0.35)]; for (let r = 0, n = 0; r < 4; r++) for (let q = 0; q < 4; q++, n++) { x.fillStyle = col[(q + r) % 3]; x.beginPath(); x.ellipse(q * 64 + (r % 2 ? 48 : 16), 224 - r * 64, 14, 17, 0, 0, 7); x.fill() } }, false, 2, 1.4); g.rotation.z = -9 * deg
      add(g, keep('cone2', () => { const q = new T.CylinderGeometry(5, 74, 150, 56, 22, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 75) / 150, b = 1 + 0.05 * Math.sin(v * Math.PI); p.setX(i, p.getX(i) * b); p.setZ(i, p.getZ(i) * b) } return smooth(q) }), mat('#FFFFFF', { map: print, r: 0.5 }), 0, 145, 0); fuzz(g, 19, a, 0, 224, 0, 0.18); fuzzRing(g, 75, 72, 10, CREAM); break
    }
    case 'bow': { const b = new T.Group(); b.position.set(-30, 112, 22); b.rotation.set(-0.3, -0.2, 0.18); g.add(b); for (const q of [-1, 1]) { const l = add(b, keep('loop', () => smooth(mold(new T.SphereGeometry(1, 28, 20), p => { const t = (p.x + 1) / 2; p.y *= 0.35 + 0.75 * t; p.z *= 0.45 + 0.6 * t; if (p.x > 0.7) p.x = 0.7 + (p.x - 0.7) * 0.4 }))), cloth(c), q * 42, 0, 0); l.scale.set(q * 40, 38, 22) } S(b, [15, 18, 15], cloth(tone(c, 0.12)), 0, 0, 6, 20); for (const q of [-1, 1]) add(b, loft([[q * 5, -8, 2], [q * 17, -34, 9], [q * 27, -62, 5]], [7, 12, 15], 14, 12, 0.26), cloth(tone(c, -0.05))); break }
    case 'pot': { const m = mat('#A9BCC8', { r: 0.35, m: 0.25 }); g.rotation.z = 6 * deg; add(g, keep('potb', () => lathe([[88, 50], [94, 54], [92, 62], [86, 66], [70, 168], [66, 174], [0, 176]], 48)), m); for (const y of [92, 140]) rim(85 - (y - 66) * 0.15, y, 2, mat('#7F97A6', { r: 0.4 })); add(g, loft([[-80, 92, 0], [-116, 84, 0], [-112, 40, 0], [-86, 60, 0]], 3.4, 20, 8), mat('#7F97A6', { r: 0.4 })); S(g, [66, 18, 64], mat('#F6F9FC', { r: 1, b: 'snow' }), 2, 174, 0, 24); break }
    case 'cap': {
      // six panels, a stiff front, a curved peak with its stitching
      const R = 105, crown = (t: number, v: number) => { const a = v * Math.PI * 0.5, f = Math.max(0, Math.cos(t)) ** 2, r = R * Math.cos(a) ** 0.86 * (1 + 0.02 * f), pinch = 1.6 * Math.exp(-(((((t / (Math.PI / 3) + 60.5) % 1) - 0.5) / 0.05) ** 2)) * Math.cos(a); return V(Math.sin(t) * (r - pinch), 44 + (101 + 9 * f) * Math.sin(a) ** (1 - 0.13 * f), Math.cos(t) * (r - pinch) * DEPTH) }
      const sheet3 = (key: string, nx: number, ny: number, f: (u: number, v: number) => T.Vector3, turn = false) => keep(key, () => { const pos: number[] = [], uv: number[] = [], idx: number[] = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = f(i / nx, j / ny); pos.push(p.x, p.y, p.z); uv.push(i / nx, j / ny); if (i && j) { const n = j * (nx + 1) + i; if (turn) idx.push(n, n - nx - 1, n - 1, n - 1, n - nx - 1, n - nx - 2); else idx.push(n, n - 1, n - nx - 1, n - 1, n - nx - 2, n - nx - 1) } } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(idx); return smooth(q) })
      const tw = cloth(c, 'twill'), dk = cloth(tone(c, -0.14), 'twill'), st = mat(tone(c, 0.35), { r: 0.9 }); add(g, sheet3('capc', 120, 30, (u, v) => crown(u * Math.PI * 2 - Math.PI, v)), tw); rim(104.5, 47, 3.2, dk, 2)
      const A = 1.08, bill = (dy: number) => (u: number, v: number) => { const t = (u - 0.5) * 2 * A, q = t / A, L = 84 * Math.max(0, 1 - q * q) ** 0.42, r0 = 103, x = Math.sin(t) * (r0 + L * v * 0.42), z = Math.cos(t) * r0 * DEPTH + L * v * (0.72 + 0.28 * Math.cos(t)); return V(x, 57 - 0.0015 * x * x - 5 * v * v - 3 * v + dy, z) }
      add(g, sheet3('capp', 48, 14, bill(3.2), true), cloth(tone(c, 0.04), 'twill')); add(g, sheet3('capq', 48, 14, bill(-2.6)), dk); add(g, keep('cape', () => loft(Array.from({ length: 33 }, (_, i) => { const p = bill(0.3)(i / 32, 1); return [p.x, p.y, p.z] as P3 }), 3.3, 64, 10)), dk)
      for (const v of [0.35, 0.55, 0.75, 0.92]) add(g, keep('caps' + v, () => loft(Array.from({ length: 25 }, (_, i) => { const p = bill(3.8)(0.07 + (i / 24) * 0.86, v); return [p.x, p.y, p.z] as P3 }), 0.75, 48, 5)), st)
      for (let n = 0; n < 6; n++) { const t = (n + 0.5) * (Math.PI / 3); add(g, keep('capn' + n, () => loft(Array.from({ length: 13 }, (_, i) => { const p = crown(t, 0.03 + (i / 12) * 0.92); return [p.x, p.y + 0.5, p.z] as P3 }), 1.5, 30, 6)), dk); const h = crown((n + 0.0) * (Math.PI / 3), 0.62), e = add(g, keep('capo', () => ring(3.6, 1.2, 18)), dk, h.x, h.y, h.z); e.quaternion.setFromUnitVectors(V(0, 1, 0), V(h.x, (h.y - 44) * 1.1, h.z).normalize()) }
      S(g, [9, 5.5, 9], tw, 0, 146, 0, 20); { const p = crown(0, 0.36), b = add(g, keep('capst2', () => puff(starShape(21, 0.5), 2.4, 2.2)), cloth(a), p.x, p.y, p.z + 2); b.rotation.x = -0.42; const o = add(g, keep('capst3', () => puff(starShape(26, 0.52), 1.4, 1.6)), cloth(tone(a, -0.35)), p.x, p.y, p.z); o.rotation.x = -0.42 } g.rotation.y = 13 * deg; break
    }
    case 'bunny': { dome(104, 116, 44, cloth(c)); fuzzRing(g, 104, 46, 20, tone(c, 0.55)); for (const q of [-1, 1]) { const e = new T.Group(); e.name = '!tail'; e.position.set(q * 44, 138, 0); e.rotation.z = -q * 0.2; g.add(e); const s = add(e, loft([[0, -10, 0], [0, 40, 0], [0, 92, -2], [0, 122, -4]], [17, 25, 21, 11], 20, 18, 0.55), cloth(c)); s.rotation.y = Math.PI / 2; s.rotation.y = 0; const i = add(e, loft([[0, 6, 8], [0, 44, 11], [0, 88, 9], [0, 108, 6]], [6, 12, 10, 4], 16, 12, 0.5), mat('#F8BDB8', { r: 0.9 })); i.castShadow = false } break }
    case 'frog': { const m = cloth('#7DB55C'); dome(106, 104, 44, m); rim(104, 46, 7, m); for (const q of [-1, 1]) { S(g, 32, m, q * 54, 142, 14, 28); S(g, [21, 21, 12], mat('#FDFCF8', { r: 0.4 }), q * 55, 146, 38, 24); S(g, [11, 12, 6], mat('#1B222B', { r: 0.15 }), q * 53, 145, 48, 20); S(g, 3.4, mat('#FFFFFF', { e: '#FFFFFF', ei: 0.5 }), q * 53 - 4, 151, 53, 10); S(g, [13, 8, 5], mat('#F0928C', { r: 0.9 }), q * 60, 92, 84, 16).rotation.y = q * 0.6 } add(g, loft([[-32, 100, 87], [-14, 90, 95], [14, 90, 95], [32, 100, 87]], 3, 16, 8), mat('#3E6B34')); break }
    case 'cowboy': { const m = cloth(c, 'twill', 1); add(g, keep('cowc', () => smooth(mold(new T.CylinderGeometry(62, 84, 128, 48, 12, false), p => { const t = (p.y + 64) / 128; if (t > 0.99) p.y += -16 * Math.exp(-((p.x / 26) ** 2)) + 6; p.x *= 1 - 0.1 * t * t; p.z *= 1 + 0.12 * t; if (t > 0.6) p.x *= 1 - 0.2 * (t - 0.6) * Math.max(0, p.z / 60) }))), m, 0, 103, 0); add(g, keep('cowb', () => smooth(mold(new T.SphereGeometry(1, 64, 20), p => { p.y = p.y * 0.05 + 0.34 * p.x * p.x - 0.1 * p.z * p.z }))), m, 0, 58, 0).scale.set(158, 130, 136); add(g, keep('cowr', () => lathe([[84, 64], [80, 86]], 48, false)), mat(tone(c, -0.5), { side: true })); badge(keep('st11', () => puff(starShape(12, 0.5), 3, 2)), mat(GOLD, { r: 0.3 }), 76, 84, 0, -0.1) }
  }
}
const shellBand = (g: T.Object3D, r: number, h: number, y: number, a: number, b: number, m: T.Material) => { const q = add(g, keep(`sb${a}:${b}`, () => new T.SphereGeometry(1.012, seg(48), seg(6), 0, Math.PI * 2, Math.acos(b), Math.acos(a) - Math.acos(b))), m, 0, y, 0); q.scale.set(r, h, r * DEPTH); return q }
const fuzzRing = (g: T.Object3D, r: number, y: number, t: number, c: string) => { const q = add(g, keep(`fr${r}:${t}`, () => smooth(mold(new T.TorusGeometry(r, t, seg(15), seg(90)).rotateX(Math.PI / 2), p => { const a = Math.atan2(p.x, p.z), cx = Math.sin(a) * r, cz = Math.cos(a) * r, k = 1 + 0.13 * noise(p.x * 0.09, p.y * 0.09, p.z * 0.09) + 0.1 * noise(p.x * 0.2, p.y * 0.2, p.z * 0.2); p.set(cx + (p.x - cx) * k, p.y * k * 1.1, cz + (p.z - cz) * k) }))), mat(c, { r: 1, b: 'fleece', bs: 2 }), 0, y, 0); q.scale.z = DEPTH; return q }
const ears = (f: Face, c: string) => {
  const k = f.m.ears; if (k === 'none') return
  const eg = perch(f, 'ears')
  const bare = f.m.hat === 'none' || f.m.hat === 'bow', R = bare ? 118 : 122, band = (t: number, m: T.Material) => { const q = add(eg, keep(`hb${R}:${t}`, () => new T.TorusGeometry(R, t, seg(11), seg(44), Math.PI)), m, 0, 0, 0); q.scale.y = bare ? 1 : 1.36 }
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
const depthOf = (s: Skin, id: string, B: Body) => { const pad = (({ puffer: 17, hoodie: 7, varsity: 6, sweater: 6, overalls: 7, denim: 4, bisht: 8, suit: 5, jersey: 3 } as Record<string, number>)[id] ?? 0) * s.k, yh = B.neck.y + B.neck.w * 0.72, bulge = id === 'hoodie' ? 24 : id === 'puffer' ? 14 : 0; return (x: number, y: number) => s.front(x, -y) + pad + bulge * Math.exp(-(((y - yh) / (B.neck.w * 0.26)) ** 2)) }
const scarf = (g: T.Object3D, B: Body, k: string, c: string, a: string, F: (x: number, y: number) => number) => {
  if (k === 'none') return
  const w = B.neck.w, y = -B.neck.y
  if (k === 'tie') { const S0 = skinOf('none', B), q = Math.min(1.1, w / 130), wh = cloth('#FDFCF8', 'twill'); roll(g, S0, -B.neck.y - 8, 10, 6, 13 * q + 3, wh, { w: 0.7 }); necktie(g, S0, mat(c, { r: 0.5, b: 'twill', k: 'hard' }), wh, -B.neck.y - 30 * q, -B.neck.y - Math.min(178, w * 1.55), q); return }
  const tex = weave(k, c, a), m = mat('#FFFFFF', { map: tex, r: 0.97, b: k === 'shemagh' ? 'twill' : 'knit' }), t = 17 + w * 0.07
  const geo = keep(`neck${(t / w).toFixed(3)}`, () => { const q = new T.TorusGeometry(1, t / w, seg(16), seg(64)).rotateX(Math.PI / 2), uv = q.attributes.uv as T.BufferAttribute; mold(q, p => { p.y *= 1.35 * (1 + 0.1 * noise(p.x * 4, p.y * 9, p.z * 4)); p.y -= 0.09 * p.z }); for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 4); return smooth(q) })
  const n = add(g, geo, m, 0, y - 6, 0); n.scale.set(w * 1.0, w, w * DEPTH)
  const kx = -w * 0.42, kz = Math.sqrt(Math.max(0, 1 - 0.18)) * w * DEPTH + t * 0.75, knot = S(g, [t * 1.25, t * 1.35, t * 0.9], m, kx, y - 12, kz, 24); knot.rotation.z = 0.2
  ;[[kx - 6, 78 + w * 0.36, 0.17, 0], [kx + 20, 58 + w * 0.32, -0.15, 6]].forEach(([x, len, r, dz]) => {
    const q = new T.Group(); q.name = '!tail'; q.position.set(x, y - 14 - t * 0.6, kz - 2 + dz * 0.4); q.rotation.z = -r; g.add(q)
    const W = 14 + w * 0.09, N = 14, pos: number[] = [], uv: number[] = [], idx: number[] = [], row: [number, number][] = [[-W, 0], [-W * 0.9, 5], [W * 0.9, 5], [W, 0], [W * 0.9, -4], [-W * 0.9, -4]]
    // hangs down the front of whatever is below it
    let z = 0; for (let j = 0; j <= N; j++) { const yy = (j / N) * len, ax = x - Math.sin(r) * yy * 0.9, d = F(ax, B.neck.y + 14 + t * 0.6 + yy) + 8 + dz - (kz - 2 + dz * 0.4); z = j < 2 ? Math.max(0, d * (j / 2)) : Math.max(d, z - len / N * 0.7); const wv = 1 + 0.06 * Math.sin(j); row.forEach(([rx, rz], i) => { pos.push(rx * wv, -yy, z + rz); uv.push(yy / 120, i / 5) }); if (j) for (let i = 0; i < 6; i++) { const A = (j - 1) * 6 + i, C = (j - 1) * 6 + ((i + 1) % 6), D = j * 6 + i, E = j * 6 + ((i + 1) % 6); idx.push(A, D, C, C, D, E) } }
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gg.setIndex(idx); gg.computeVertexNormals(); add(q, gg, mat('#FFFFFF', { map: tex, r: 0.97, b: 'fleece', bs: 2, side: true }))
    for (let i = 0; i < 6; i++) { const fx = -W + 4 + (i * (W * 2 - 8)) / 5; add(q, keep('fringe', () => loft([[0, 0, 0], [0.6, -8, 0.6], [0, -18, 0]], [3, 3.2, 2.2], 6, 6)), mat(k === 'shemagh' ? CREAM : tone(c, -0.1), { r: 1 }), fx, -len, z) }
  })
}

/** A foot-shaped form: `w` and `h` give half width and height along its length, from heel to toe. */
const lasted = (key: string, z0: number, z1: number, w: (t: number) => number, h: (t: number) => number, y0: number, sq = 0.82) => keep(key, () => {
  const nz = seg(30), na = seg(22), pos: number[] = [], uv: number[] = [], idx: number[] = []
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= na; i++) { const t = j / nz, a = (i / na) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), e = Math.sin(Math.min(1, Math.min(t, 1 - t) * 7 + 0.0001) * Math.PI * 0.5) ** 0.75, W2 = w(t) * e, H2 = h(t) * e; pos.push(Math.sign(c) * Math.abs(c) ** sq * W2, y0 + (q > 0 ? Math.abs(q) ** sq * H2 : -(Math.abs(q) ** 0.5) * 6 * e), z0 + (z1 - z0) * t); uv.push(i / na, t); if (i && j) { const n = j * (na + 1) + i; idx.push(n, n - 1, n - na - 1, n - 1, n - na - 2, n - na - 1) } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return smooth(g)
})
const shoes = (g: T.Object3D, id: string, c: string, a: string, b: Ball, hem: number) => {
  if (id === 'none') return
  const s = Math.max(0.8, Math.min(1.42, b[2] / 172)), w = mat('#FDFCF8', { r: 0.5 }), cl = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v)), foot = (t: number) => 24 + 7 * Math.sin(cl((t - 0.3) / 0.7) * Math.PI * 0.75) - 3 * cl((0.3 - t) / 0.3)
  const slab = (key: string, grow: number, y0: number, h: number, m: T.Material) => add(oo, keep(key, () => { const N = seg(56), pts = Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2, t = 0.5 - 0.5 * Math.cos(a), z = -40 + 86 * t, e = Math.sin(Math.min(1, Math.min(t, 1 - t) * 7 + 0.0001) * Math.PI * 0.5) ** 0.75; return new T.Vector2(Math.sign(Math.sin(a)) * (foot(t) + grow) * e, z + Math.sign(t - 0.5) * grow * 0.7) }), e = new T.ExtrudeGeometry(new T.Shape(pts), { depth: h, bevelEnabled: true, bevelSize: 1.6, bevelThickness: 1.6, bevelSegments: 3, curveSegments: 4 }); return smooth(e.rotateX(Math.PI / 2).translate(0, y0 + h, 0)) }), m)
  let oo = new T.Group()
  const tall = hem / s > 104
  for (const q of [-1, 1]) {
    const o = new T.Group(); oo = o; o.position.set(b[0] + q * b[2] * 0.4, 0, b[2] * 0.8); o.rotation.y = q * 0.42; o.scale.setScalar(s); g.add(o)
    const instep = (t: number) => (t < 0.34 ? 46 : 46 - 26 * cl((t - 0.34) / 0.5) ** 0.8), lace = (y: number, z: number, W: number, m: T.Material) => add(o, keep('lace' + W, () => loft([[-W, -3, 0], [-W * 0.5, 2.6, 0.4], [W * 0.5, 2.6, 0.4], [W, -3, 0]], 2.3, 14, 8)), m, 0, y, z)
    if (id === 'sneaker') {
      const main = mat(c, { r: 0.5 }), rub = mat('#FFFDF7', { r: 0.42 }); slab('sole2', 3.4, 0, 12, rub); add(o, lasted('snk2', -39, 45, foot, instep, 14), w); add(o, lasted('snktoe', 17, 46.5, t => foot(0.66 + t * 0.34) + 1.3, t => 25 - 7 * t, 13.4), rub); add(o, lasted('snkheel', -41, -14, t => foot(t * 0.3) + 1.4, t => 42 - 5 * t, 14), main)
      for (const d of [-1, 1]) add(o, keep('side' + d, () => loft([[d * 25, 22, -20], [d * 29.6, 24, -2], [d * 30.2, 30, 12], [d * 24, 40, 14]], [3.4, 4.6, 4, 2.6], 18, 10, 0.4)), main); add(o, keep('soleline', () => ring(1, 0.034, 64).scale(31.5, 34, 43.5)), mat(a, { r: 0.5 }), 0, 8, 3)
      add(o, lasted('tongue', -10, 20, () => 13, t => 48 - 10 * t, 16), mat(tone(c, 0.12), { r: 0.7 })); for (const [y, z] of [[57, -2], [52.5, 6], [47, 14], [41, 21]]) lace(y + 2, z, 15, mat(a, { r: 0.7 })); add(o, keep('ank2', () => ring(17.5, 5.4, 36)), cloth(tone(c, -0.1), 'rib'), 0, 60, -19).rotation.x = -0.14
    }
    if (id === 'boots') {
      const m = mat(c, { r: 0.46 }), sole = mat('#4A3227', { r: 0.7 }); slab('bsole2', 3.6, 0, 11, sole); slab('bwelt', 4.4, 11, 2.4, mat('#C99B5F', { r: 0.7 })); for (let i = 0; i < 6; i++) add(o, keep('lug', () => box(64, 5, 6, 1.6)), sole, 0, 1, -32 + i * 14); add(o, lasted('boot2', -39, 45, foot, t => (t < 0.4 ? 54 : 54 - 31 * cl((t - 0.4) / 0.42) ** 0.75), 13), m); if (tall) { add(o, keep('shaft2', () => lathe([[22, 30], [25, 44], [25.6, 62], [27.4, 82], [24, 86]], 40)), m, 0, 0, -17).scale.z = 1.06; fuzzRing(o, 24, 86, 10, CREAM).position.z = -17 } else fuzzRing(o, 19, 60, 8, CREAM).position.z = -18; add(o, lasted('btoe', 15, 46.4, t => foot(0.64 + t * 0.36) + 1.2, t => 27 - 7 * t, 12.6), mat(tone(c, -0.2), { r: 0.42 }))
      for (const [y, z] of tall ? [[44, 18], [53, 12], [62, 9.6], [71, 9.8]] : [[41, 21], [49, 14]]) { lace(y, z + 1, 11, mat(CREAM, { r: 0.8 })); for (const d of [-1, 1]) add(o, keep('hook', () => ring(2.6, 1.1, 14).rotateX(Math.PI / 2)), metal('#D9DEE3'), d * 12, y - 2, z - 1) }
    }
    if (id === 'clogs') { const m = mat(c, { r: 0.42 }); slab('csole2', 3, 0, 11, mat(tone(c, 0.22), { r: 0.5 })); add(o, lasted('clog2', -32, 47, t => foot(t * 0.9 + 0.1) + 3, t => 22 + 24 * Math.sin(cl(t * 1.12 + 0.02) * Math.PI) ** 0.7, 11, 0.9), m); add(o, keep('strap2', () => new T.TorusGeometry(28, 4.6, 12, 32, Math.PI).rotateX(-0.95)), mat(tone(c, 0.18), { r: 0.42 }), 0, 24, -16); for (const d of [-1, 1]) add(o, keep('rivet', () => new T.CylinderGeometry(5, 5, 4, 18).rotateZ(Math.PI / 2)), mat(a, { r: 0.35 }), d * 29.5, 25, -15); for (const [x, z] of [[-13, 12], [0, 14], [13, 12], [-9, 25], [9, 25], [0, 34]]) { const p = add(o, keep('hole', () => ring(3.2, 1.5, 14)), mat(tone(c, -0.5)), x, 56 - Math.abs(x) * 0.42 - Math.max(0, z - 12) * 0.5, z); p.rotation.x = 0.4 } add(o, keep('charm', () => puff(starShape(8, 0.5), 2, 1.6).rotateX(-Math.PI / 2 + 0.4)), mat(a, { r: 0.35 }), 0, 44, 31).rotation.x = 0.35 }
    if (id === 'skates') {
      add(o, lasted('boot3', -36, 42, foot, t => (t < 0.4 ? 54 : 54 - 31 * cl((t - 0.4) / 0.42) ** 0.75), 26), w); if (tall) { add(o, keep('shaft3', () => lathe([[22, 42], [25, 56], [25.6, 76], [27, 94], [23, 98]], 40)), w, 0, 0, -15).scale.z = 1.06; add(o, keep('skc2', () => ring(26.5, 5, 40)), cloth(c, 'rib'), 0, 97, -15) } else add(o, keep('ank2', () => ring(17.5, 5.4, 36)), cloth(c, 'rib'), 0, 78, -18); slab('ssole', 2, 22, 5, mat('#4A3227', { r: 0.6 }))
      const st = metal('#CBD8E2'); add(o, keep('blade', () => { const e = new T.Shape(); e.moveTo(-42, 0); e.lineTo(40, 0); e.quadraticCurveTo(54, 1, 55, 15); e.lineTo(49, 15); e.quadraticCurveTo(47, 7, 38, 7); e.lineTo(-42, 7); return new T.ExtrudeGeometry(e, { depth: 3.4, bevelEnabled: true, bevelSize: 0.7, bevelThickness: 0.7, bevelSegments: 2 }).rotateY(-Math.PI / 2).translate(1.7, 0, 0) }), st); for (const z of [-24, 22]) add(o, keep('post', () => box(12, 18, 12, 3)), st, 0, 14, z); for (const [y, z] of tall ? [[56, 19], [65, 13], [74, 10.6], [83, 10.8]] : [[54, 21], [62, 14]]) lace(y, z + 1, 11, mat(c, { r: 0.7 }))
    }
  }
}

// ---------- arms ----------
const mitt = (g: T.Object3D, p: P3, ang: number, c: string, flip: number) => { const o = new T.Group(); o.position.set(...p); o.rotation.z = -ang * deg; g.add(o); const m = cloth(c, 'knit', 4); S(o, [23, 31, 17], m, 0, 30, 0, 26); const t = S(o, [11, 18, 11], m, flip * 22, 22, 4, 18); t.rotation.z = -flip * 0.7; fuzz(o, [21, 11, 19], CREAM, 0, 2, 0, 0.12); add(o, keep('mst', () => puff(starShape(9, 0.5), 2, 1.5)), mat(CREAM), 0, 34, 16) }
const arm = (root: T.Group, m: Man, B: Body, h: Hand, q: number, oc: string, a: string, mc: string) => {
  const sw = B.sh.w, x0 = q * sw * (h.front ? 0.93 : 0.8), y0 = B.sh.y + (h.front ? 14 : 10), z0 = h.front ? sw * 0.35 : 0, z1 = h.front ? B.balls[B.balls.length - 1][2] * 1.12 + 10 : 46
  const A = m.adj[q < 0 ? 'armL' : 'armR'] ?? NONE, w = new T.Group(), o = new T.Group(), up = new T.Group(); w.name = q < 0 ? '!p:armL' : '!p:armR'; w.rotation.y = A[0] * deg; root.add(w); up.position.set(x0, -y0, z0); up.rotation.z = -q * A[1] * deg; up.rotation.x = A[3] * deg; up.scale.setScalar(A[2]); w.add(up); o.name = q < 0 ? '!armL' : '!armR'; up.add(o)
  const [ex, ey] = elbow(x0, y0, h.p[0], h.p[1], h.bend), E: P3 = [ex - x0, y0 - ey, h.front ? (z0 + z1) * 0.72 - z0 : 26], H: P3 = [h.p[0] - x0, y0 - h.p[1], z1 - z0], M = (p: P3, r: P3, t: number): P3 => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, p[2] + (r[2] - p[2]) * t], Q = (t: number) => M(M([0, 0, 0], E, t), M(E, H, t), t)
  const bark = mat(BARK, { r: 0.95, b: 'bark', bs: 3 }), pts = [0, 0.25, 0.5, 0.75, 1].map(Q); add(o, loft(pts, [8.5, 7.6, 7, 6.4, 5.6], 20, 9), bark)
  const an = Math.atan2(H[1] - E[1], H[0] - E[0]), twig = (p: P3, d: number, l: number, r: number) => add(o, loft([p, [p[0] + Math.cos(an + d) * l * 0.55, p[1] + Math.sin(an + d) * l * 0.55, p[2] + 3], [p[0] + Math.cos(an + d * 1.12) * l, p[1] + Math.sin(an + d * 1.12) * l, p[2] + 2]], [r, r * 0.8, r * 0.45], 8, 7), bark)
  if (m.hands !== 'mitten' || (q < 0 && m.hold !== 'none')) { twig(H, -0.72, 38, 4.6); twig(H, 0.02, 44, 4.8); twig(H, 0.72, 34, 4.4) } twig(Q(0.62), q * (h.bend * q > 0 ? 0.95 : -0.95), 26, 4)
  if (m.hands === 'mitten') mitt(o, [H[0], H[1] - 4, H[2]], h.ang, mc, h.front ? -q : q)
  if (m.outfit !== 'none' && m.outfit !== 'overalls') sleeve(o, m.outfit, Q, m.balls.length ? Math.max(15, Math.min(30, B.balls[B.balls.length - 1][2] * 0.14)) : m.body === 'round' ? 29 : 23, oc, a)
  return { o, H, x: x0, y: -y0, z: z0 }
}

const extras = (g: T.Object3D, m: Man, B: Body, a: string, s: Skin, F: (x: number, y: number) => number) => {
  const ch = B.chest, gold = metal(), pad = F(0, ch.y) - s.front(0, -ch.y), front = (x: number, y: number, o = 6): P3 => [x, -y, F(x, y) + o], low = m.outfit === 'hoodie' || m.outfit === 'puffer' ? B.neck.w * 0.34 : m.outfit === 'none' ? 0 : B.neck.w * 0.2
  if (m.extra === 'medal') {
    const x = ch.x + 10, y = ch.y + 6; for (const q of [-1, 1]) add(g, loft([front(q * B.neck.w * 0.62, B.neck.y + 26 + low, 3), front(x * 0.6 + q * B.neck.w * 0.34, (B.neck.y + low + y) / 2, 5), front(x, y - 20, 7)], 9, 24, 12, 0.3), cloth(q < 0 ? CRAN : '#2B4A6F', 'rib'))
    const e = new T.Group(); e.position.set(...front(x, y, 10)); e.rotation.x = 0.05; g.add(e); add(e, keep('mdl', () => lathe([[0, -4], [30, -4], [34, 0], [30, 4], [26, 2.4], [25, 1.6], [0, 1.6]], 56).rotateX(Math.PI / 2)), gold); add(e, keep('mdb', () => new T.TorusGeometry(29, 1.5, 8, 56)), gold, 0, 0, 3.6); add(e, keep('mds', () => puff(starShape(17, 0.5), 2, 2)), gold, 0, 0, 3.4)
  }
  if (m.extra === 'chain') {
    const w = B.neck.w, N = 27, P = Array.from({ length: N }, (_, i) => { const t = ((i / (N - 1)) - 0.5) * Math.PI * 1.06, x = Math.sin(t) * w * 1.02, y = B.neck.y + 4 + low * Math.max(0, Math.cos(t)) + Math.cos(t) * w * 0.56; return [x, -y, Math.max(Math.cos(t) * w * 0.98, F(x, y)) + 5] as P3 }), back = Array.from({ length: 16 }, (_, i) => { const t = 0.53 * Math.PI + ((i + 1) / 17) * Math.PI * 0.94; return [Math.sin(t) * w * 1.03, -B.neck.y - 4, Math.cos(t) * w * 1.03] as P3 }), all = [...P, ...back]
    // real links: each one turned a quarter from the last
    all.forEach((p, i) => { const n = all[(i + 1) % all.length], d = V(n[0] - p[0], n[1] - p[1], n[2] - p[2]), l = add(g, keep('link', () => new T.TorusGeometry(6.4, 2.3, seg(8, 5), seg(18, 10)).scale(1.32, 1, 1)), gold, (p[0] + n[0]) / 2, (p[1] + n[1]) / 2, (p[2] + n[2]) / 2), z = V(p[0], 0, p[2]).normalize(), x = d.normalize(), y = V().crossVectors(z, x).normalize(); l.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, V().crossVectors(x, y))); if (i % 2) l.rotateX(Math.PI * 0.42) })
    const c = P[(N - 1) / 2], q = add(g, keep('pend', () => puff(starShape(23, 0.52), 5, 3.4)), gold, c[0], c[1] - 28, F(0, -c[1] + 28) + 8); add(g, keep('bail', () => ring(5, 1.8, 18).rotateX(Math.PI / 2)), gold, c[0], c[1] - 7, F(0, -c[1] + 8) + 8); add(g, keep('gem', () => new T.OctahedronGeometry(1, 2)), mat(CRAN, { r: 0.08 }), c[0], c[1] - 28, q.position.z + 6).scale.set(7, 7, 4)
  }
  if (m.extra === 'bag') {
    const hide = mat('#9A5E38', { r: 0.5, b: 'fleece', k: 'hard' }), y0 = -ch.y, h = Math.min(150, (s.top || -B.neck.y) - y0 + 60); strap(g, s, Array.from({ length: 25 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return [t + 0.0001, y0 + 18 - h * 0.5 * Math.sin(t)] as [number, number] }), 9, 4, hide, pad + 3, 90)
    const p = s.at(1.18, y0 - h * 0.42, pad + 24), e = new T.Group(); e.position.copy(p); e.rotation.y = 0.98; g.add(e); add(e, keep('bagb', () => box(92, 68, 34, 14)), hide); add(e, keep('bagf', () => box(97, 44, 12, 13)), mat('#B97848', { r: 0.48, b: 'fleece', k: 'hard' }), 0, 14, 18); add(e, keep('bagp', () => ring(1, 0.028, 4)), hide).visible = false; add(e, keep('bagl', () => box(18, 20, 6, 4)), gold, 0, -2, 26); add(e, keep('bagk', () => new T.CylinderGeometry(3, 3, 3, 14).rotateX(Math.PI / 2)), mat('#7A5418', { r: 0.6 }), 0, -4, 30)
  }
  if (m.extra === 'lights') for (let j = 0; j < 2; j++) {
    const P: P3[] = Array.from({ length: 49 }, (_, i) => { const t = (i / 48) * Math.PI * 2, y = Math.max(12, -(ch.y + (j ? 54 : -26)) - Math.sin(t * 2 + j) * 12 - Math.cos(t) * 22), p = s.at(t, y, pad + 5); return [p.x, p.y, p.z] }); add(g, loft(P, 2.3, 120, 7), mat('#2D5148', { r: 0.6 })); const col = ['#F6BE4A', '#EA4B4E', '#6FC6EE', '#F6A6A0', '#90CF66']
    for (let i = 0; i < 12; i++) { const n = (i * 4 + j * 2) % 48, p = P[n], c = col[(i + j * 2) % 5]; add(g, keep('sock', () => new T.CylinderGeometry(3.6, 4.4, 8, 14)), mat('#2D5148', { r: 0.6 }), p[0] * 1.015, p[1] - 4, p[2] * 1.015); add(g, keep('bulb', () => lathe([[0, 0], [4, -1], [7.4, -9], [6.6, -16], [2.6, -23], [0, -25]], 20)), mat(c, { r: 0.12, e: c, ei: 0.5 }), p[0] * 1.02, p[1] - 6, p[2] * 1.02) }
  }
  if (m.extra === 'apron') {
    const tx = paint('ap2' + a, 256, 256, x => { x.fillStyle = a; x.fillRect(0, 0, 256, 256); x.strokeStyle = CREAM; x.globalAlpha = 0.85; for (let i = 0; i <= 256; i += 32) { x.lineWidth = i % 64 ? 3 : 9; x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.moveTo(0, i); x.lineTo(256, i); x.stroke() } }), am = mat('#FFFFFF', { map: tx, r: 0.9, k: 'wool' }), trim = cloth(tone(a, -0.16), 'twill'), t0 = Math.min(-B.neck.y - 40 * s.k, -ch.y + 92 * s.k), b0 = Math.max(30, -ch.y - 126 * s.k), mid = t0 - (t0 - b0) * 0.4, s0 = B.balls[B.balls.length - 1][2] / 200
    patch(g, s, (u, v) => { const y = b0 + v * (t0 - b0), hw = (y > mid ? 66 : 66 + 44 * Math.min(1, (mid - y) / 34) ** 0.6) * s0; return [Math.asin(Math.max(-0.97, Math.min(0.97, ((u - 0.5) * 2 * hw) / s.R(y)))), y] }, am, pad + 7, pad + 2, 26, 26); patch(g, s, (u, v) => { const y = b0 + (mid - b0) * (0.26 + 0.5 * v); return [Math.asin(Math.min(0.9, (52 * s0) / s.R(y))) * (u - 0.5) * 2, y] }, trim, pad + 12, pad + 7, 14, 10); strap(g, s, Array.from({ length: 25 }, (_, i) => [(i / 24) * Math.PI * 2 + 0.0001, mid - 4] as [number, number]), 6, 3.4, trim, pad + 6, 80)
    for (const q of [-1, 1]) { strap(g, s, [[q * Math.asin(Math.min(0.9, (56 * s0) / s.R(t0))), t0 - 5], [q * 0.66, (t0 - B.neck.y) / 2], [q * 1.05, -B.neck.y - 6]], 7, 3.4, trim, pad + 3, 20); const p = s.at(Math.PI + q * 0.12, mid - 4, pad + 12), l = S(g, [25, 15, 8], trim, p.x, p.y, p.z, 24); l.rotation.set(0, Math.PI, q * 0.25) }
  }
}
const buttons = (g: T.Object3D, m: Man, B: Body, a: string) => {
  if (m.buttons === 'none' || m.outfit !== 'none' || m.extra === 'apron') return
  const pts = m.extra === 'chain' ? B.btn.slice(1) : B.btn, s = 1.02 / Math.sqrt(B.k)
  pts.forEach(([x, y], i) => {
    const b = B.balls.reduce((p, q) => (Math.abs((y - q[1]) / q[3]) < Math.abs((y - p[1]) / p[3]) ? q : p)), u = (x - b[0]) / b[2], v = (y - b[1]) / b[3], c = ['#C93F42', '#F0B94A', '#2A6B5C', '#7FC1DB', '#7C3F63'][i % 5], put = (geo: T.BufferGeometry, mm: T.Material, k = 1, o = 1.0) => stick(g, b, u, v, geo, mm, o, k * s), disc = keep('btn', () => lathe([[0, 0], [0.9, 0], [1, 0.2], [0.85, 0.42], [0, 0.36]], 20).rotateX(Math.PI / 2))
    switch (m.buttons) {
      case 'color': put(disc, mat(c, { r: 0.35 }), 15); put(keep('bh', () => ring(0.55, 0.07, 20).rotateX(Math.PI / 2)), mat(tone(c, -0.3)), 15, 1.03); break
      case 'heart': put(keep('hh', () => puff(heartShape(1), 0.16, 0.12)), mat(a, { r: 0.35 }), 15, 1.01); break
      case 'star': put(keep('ws', () => puff(starShape(1, 0.5), 0.14, 0.08)), mat(a, { r: 0.35 }), 18, 1.01); break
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
    base: j(m.body, m.balls, m.tall, m.hd, m.w, m.h, m.snowC, m.outfit, chested(m), m.outfitC, m.outfit === 'none' ? '' : m.accent, m.outfit !== 'none' && m.scarf !== 'none' && m.scarf !== 'tie'), eyes: j(m.eyes, m.eyeC, A('eyes', 'eyeL', 'eyeR')), mouth: j(m.mouth, A('mouth')), nose: j(m.nose, m.noseC, A('nose')), cheeks: j(m.cheeks, A('cheeks')), glasses: j(m.glasses, m.accent, A('glasses')),
    hat: j(m.hat, m.hatC, m.accent, A('hat')), ears: j(m.ears, m.accent, m.hat === 'none' || m.hat === 'bow', A('ears')), scarf: j(m.scarf, m.scarfC, m.accent, A('scarf')), buttons: j(m.buttons, m.accent, m.extra, A('buttons')), extra: j(m.extra, m.accent, A('extra')), feet: j(m.feet, m.accent, m.outfitC, A('feet')), arms: j(m.arms, m.hands, m.hold, m.scarfC, A('armL', 'armR', 'hold'))
  }
}
/** Things round the body turn about its axis, slide up and down, tilt and grow about their own middle. */
const collarOf = (g: T.Group, m: Man, k: 'scarf' | 'buttons' | 'extra' | 'feet', y: number) => { const a = m.adj[k] ?? NONE, w = new T.Group(), o = new T.Group(); w.name = '!p:' + k; w.position.y = -y - a[1]; w.rotation.set(0, a[0] * deg, 0); g.add(w); w.scale.setScalar(a[2]); o.rotation.z = -a[3] * deg; w.add(o); const i = new T.Group(); i.position.y = y; o.add(i); return i }
const faceOf = (B: Body, m: Man): { head: T.Group; F: Face } => { const head = new T.Group(), f = new T.Group(), u = B.head[2] / 112, hr = 112 * (B.head[3] / B.head[2]); f.position.set(B.head[0], -(B.head[1] - B.neck.y), 0); f.scale.setScalar(u); f.rotation.z = -B.tilt * deg; head.add(f); return { head, F: { g: f, hr, m } } }
const partInto = (k: PartK, m: Man, B: Body, F: Face, g: T.Group, ready: () => void) => {
  const a = dye(m.accent), oc = dye(m.outfitC), sc = dye(m.scarfC), s = skinOf(m.outfit, B), front = depthOf(s, m.outfit, B)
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
    case 'extra': return extras(collarOf(g, m, 'extra', B.chest.y), m, B, a, s, front)
    case 'feet': return shoes(collarOf(g, m, 'feet', 0), m.feet, a, oc, B.balls[0], m.outfit === 'none' ? 999 : s.hem)
    case 'scarf': return scarf(collarOf(g, m, 'scarf', B.neck.y), B, m.scarf, sc, a, front)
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
  // the drift he stands in: loose lumps pushed up round his foot
  { const b = B.balls[0], r = b[2] * 0.86, drift = mat(mix(snowCol, '#FFFFFF', 0.4), { r: 1, b: 'snow', k: 'snow' }), q = add(g, keep('drift', () => smooth(mold(new T.TorusGeometry(1, 0.15, seg(16), seg(110)).rotateX(Math.PI / 2), p => { const a = Math.atan2(p.x, p.z), n = noise(Math.sin(a) * 2.1 + 5, Math.cos(a) * 2.1, 1), n2 = noise(Math.sin(a) * 5 + 2, Math.cos(a) * 5, p.y * 3), k = 1 + 0.05 * n; p.x *= k; p.z *= k; p.y = p.y * (0.86 + 0.34 * n + 0.1 * n2) }))), drift, b[0], 0, 0); q.scale.set(r, Math.min(r, 165), r * 0.94)
    for (const [a, u, w] of [[-1.0, 1.1, 13], [0.7, 1.12, 16], [1.5, 1.1, 11], [2.4, 1.1, 14], [-2.2, 1.1, 16]] as const) { const e = add(g, keep('clod' + w, () => smooth(mold(new T.IcosahedronGeometry(1, 5), p => p.multiplyScalar(1 + 0.12 * noise(p.x * 1.6 + w, p.y * 1.6, p.z * 1.6))))), drift, b[0] + Math.sin(a) * r * u, w * 0.1, Math.cos(a) * r * u); e.scale.set(w * 1.2, w * 0.66, w) } }
  wear(g, B, m, skinOf(m.outfit, B), dye(m.outfitC), dye(m.accent), m.scarf !== 'none' && m.scarf !== 'tie')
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
