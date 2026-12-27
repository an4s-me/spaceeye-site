import * as T from 'three'
import { KEY, light } from './toy'

/**
 * Draws the very same snowman without a graphics card. Remote desktops, old drivers and locked-down browsers have no WebGL, and nobody
 * should get a lesser figure for that: the same shapes, light, weave and shadow, worked out point by point on the processor.
 */
type Rect = { x: number; y: number; w: number; h: number }
type Level = { w: number; h: number; d: Uint8Array | Uint8ClampedArray }
type Tex = { v: number; l: Level[]; m: ArrayLike<number> }
type Draw = { mesh: T.Mesh; kind: number; at: number; n: number; from: number; tri: number; col: [number, number, number]; em: [number, number, number]; a: number; gl: number; spec: number; map: Tex | null; bump: Tex | null; deep: number; two: boolean; uv: ArrayLike<number> | null; vc: ArrayLike<number> | null; occ: ArrayLike<number> | null; pos: ArrayLike<number> }
const KINDS: Record<string, number> = { snow: 0, metal: 1, wool: 2, hard: 3 }

// ---------- colour ----------
const LIN = new Float32Array(256), ENC = new Uint8Array(4097)
for (let i = 0; i < 256; i++) { const v = i / 255; LIN[i] = v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
for (let i = 0; i <= 4096; i++) { const v = i / 4096; ENC[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)) }

// ---------- pictures ----------
const pics = new WeakMap<T.Texture, Tex>()
const levels = (t: T.Texture, one: boolean): Tex | null => {
  const had = pics.get(t); if (had && had.v === t.version) return had
  const c = t.image as HTMLCanvasElement; if (!c?.width) return null
  const src = c.getContext('2d')!.getImageData(0, 0, c.width, c.height), l: Level[] = [], k = one ? 1 : 4
  let w = c.width, h = c.height, d: Uint8Array | Uint8ClampedArray = src.data; if (one) { const g = new Uint8Array(w * h); for (let i = 0; i < g.length; i++) g[i] = src.data[i * 4]; d = g } l.push({ w, h, d })
  while (w > 1 && h > 1 && l.length < 8) { const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), q = new Uint8Array(W * H * k); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let n = 0; n < k; n++) { const i = (y * 2 * w + x * 2) * k + n; q[(y * W + x) * k + n] = (d[i] + d[i + k] + d[i + w * k] + d[i + w * k + k] + 2) >> 2 } w = W; h = H; d = q; l.push({ w, h, d }) }
  t.updateMatrix(); const e = { v: t.version, l, m: t.matrix.elements }; pics.set(t, e); return e
}

// ---------- room to work in ----------
let X = new Float32Array(0), Y = X, Z = X, A = X, B = X, C = X, I = new Uint32Array(0), OF = new Uint16Array(0), zb = X, tb = new Uint32Array(0), sz = X
const SM = 420, sun = { x: [0, 0, 0], y: [0, 0, 0], s: 1, cx: 0, cy: 0, cz: 0 }
const grow = (v: number, t: number, p: number) => {
  if (X.length < v) { const n = Math.ceil(v * 1.3); X = new Float32Array(n); Y = new Float32Array(n); Z = new Float32Array(n); A = new Float32Array(n); B = new Float32Array(n); C = new Float32Array(n) }
  if (OF.length < t) { const n = Math.ceil(t * 1.3); I = new Uint32Array(n * 3); OF = new Uint16Array(n) }
  if (zb.length < p) { zb = new Float32Array(p); tb = new Uint32Array(p) }
}
const list: Draw[] = [], thin: Draw[] = []

/** Everything that will be drawn, moved to where it stands: positions, and which way each point faces. */
const gather = (root: T.Object3D) => {
  list.length = thin.length = 0; let v = 0, t = 0; const all: { q: T.Mesh; c: number; n: number }[] = []
  root.updateMatrixWorld(true); root.traverseVisible(o => { const q = o as T.Mesh; if (!q.isMesh) return; const g = q.geometry, c = g.attributes.position.count, n = (g.index?.count ?? c) / 3; all.push({ q, c, n }); v += c; t += n }); grow(v, t, 0); v = t = 0
  const nm = new T.Matrix3()
  for (const { q, c, n } of all) {
    const g = q.geometry, m = q.material as T.MeshStandardMaterial, p = g.attributes.position.array, u = g.attributes.normal?.array, x = g.index?.array, e = q.matrixWorld.elements, k = nm.getNormalMatrix(q.matrixWorld).elements, basic = m.type === 'MeshBasicMaterial', rough = m.roughness ?? 1
    for (let i = 0, j = 0, w = v; i < c; i++, j += 3, w++) { const a = p[j], b = p[j + 1], d = p[j + 2]; X[w] = e[0] * a + e[4] * b + e[8] * d + e[12]; Y[w] = e[1] * a + e[5] * b + e[9] * d + e[13]; Z[w] = e[2] * a + e[6] * b + e[10] * d + e[14]; if (u) { const f = u[j], h = u[j + 1], l = u[j + 2]; A[w] = k[0] * f + k[3] * h + k[6] * l; B[w] = k[1] * f + k[4] * h + k[7] * l; C[w] = k[2] * f + k[5] * h + k[8] * l } }
    const D: Draw = { mesh: q, kind: basic ? 4 : KINDS[m.userData.kind as string] ?? 3, at: v, n: c, from: t, tri: n, col: [m.color.r, m.color.g, m.color.b], em: m.emissive ? [m.emissive.r * m.emissiveIntensity, m.emissive.g * m.emissiveIntensity, m.emissive.b * m.emissiveIntensity] : [0, 0, 0], a: m.opacity, gl: 1 - rough, spec: 2 ** (2 + 7 * (1 - rough)), map: m.map ? levels(m.map, false) : null, bump: m.bumpMap ? levels(m.bumpMap, true) : null, deep: m.bumpScale ?? 1, two: m.side === T.DoubleSide, uv: g.attributes.uv?.array ?? null, vc: m.vertexColors ? g.attributes.color?.array ?? null : null, occ: g.attributes.occ?.array ?? null, pos: p }
    const id = m.transparent ? 0 : list.length; (m.transparent ? thin : list).push(D)
    for (let i = 0, j = t * 3, l = n * 3; i < l; i++) I[j + i] = (x ? x[i] : i) + v
    for (let i = t; i < t + n; i++) OF[i] = id
    v += c; t += n
  }
  thin.sort((a, b) => a.mesh.renderOrder - b.mesh.renderOrder)
}

/** How far the sun reaches along each of its rays. */
const sunMap = (r: number, top: number) => {
  if (sz.length !== SM * SM) sz = new Float32Array(SM * SM); sz.fill(-1e9)
  const [kx, ky, kz] = KEY, l = Math.hypot(kz, kx); sun.x = [kz / l, 0, -kx / l]; sun.y = [ky * sun.x[2], kz * sun.x[0] - kx * sun.x[2], -ky * sun.x[0]]; const m = Math.max(r, top * 0.62) + 40; sun.s = SM / (2 * m); sun.cy = top * 0.48
  const [ux, , uz] = sun.x, [vx, vy, vz] = sun.y, s = sun.s, h = SM / 2, cy = sun.cy
  for (const d of list) {
    if (!d.mesh.castShadow) continue
    for (let t = d.from, e = d.from + d.tri; t < e; t++) {
      const i = I[t * 3], j = I[t * 3 + 1], q = I[t * 3 + 2]
      const ax = (X[i] * ux + Z[i] * uz) * s + h, bx = (X[j] * ux + Z[j] * uz) * s + h, cx = (X[q] * ux + Z[q] * uz) * s + h, ay = (X[i] * vx + (Y[i] - cy) * vy + Z[i] * vz) * s + h, by = (X[j] * vx + (Y[j] - cy) * vy + Z[j] * vz) * s + h, c2 = (X[q] * vx + (Y[q] - cy) * vy + Z[q] * vz) * s + h
      const area = (bx - ax) * (c2 - ay) - (cx - ax) * (by - ay); if (area === 0 || (area > 0 && !d.two)) continue // the far side casts, so nothing shades itself
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(SM - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, c2) - 0.5)), y1 = Math.min(SM - 1, Math.floor(Math.max(ay, by, c2) - 0.5)); if (x0 > x1 || y0 > y1) continue
      const da = X[i] * kx + (Y[i] - cy) * ky + Z[i] * kz, db = X[j] * kx + (Y[j] - cy) * ky + Z[j] * kz, dc = X[q] * kx + (Y[q] - cy) * ky + Z[q] * kz, n = 1 / area, w1x = (c2 - ay) * n, w1y = -(cx - ax) * n, w2x = -(by - ay) * n, w2y = (bx - ax) * n
      for (let y = y0; y <= y1; y++) { let w1 = (x0 + 0.5 - ax) * w1x + (y + 0.5 - ay) * w1y, w2 = (x0 + 0.5 - ax) * w2x + (y + 0.5 - ay) * w2y; for (let x = x0, k = y * SM + x0; x <= x1; x++, k++, w1 += w1x, w2 += w2x) { if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue; const z = da + (db - da) * w1 + (dc - da) * w2; if (sz[k] < z) sz[k] = z } }
    }
  }
}
/** Lit share of a point, softened over a few rays like the card's own shadow. */
const lit = (x: number, y: number, z: number) => {
  const s = sun.s, u = (x * sun.x[0] + z * sun.x[2]) * s + SM / 2 - 0.5, v = (x * sun.y[0] + (y - sun.cy) * sun.y[1] + z * sun.y[2]) * s + SM / 2 - 0.5, d = x * KEY[0] + (y - sun.cy) * KEY[1] + z * KEY[2] + 3.2, i = Math.floor(u), j = Math.floor(v); if (i < 2 || j < 2 || i >= SM - 3 || j >= SM - 3) return 1
  const f = u - i, g = v - j; let q = 0
  for (let b = -1; b <= 2; b++) { const wy = b === -1 ? 1 - g : b === 2 ? g : 1, k = (j + b) * SM + i; q += wy * ((sz[k - 1] > d ? 0 : 1 - f) + (sz[k] > d ? 0 : 1) + (sz[k + 1] > d ? 0 : 1) + (sz[k + 2] > d ? 0 : f)) }
  return q / 9
}

// ---------- one triangle at a time ----------
/** What stays the same all over one triangle. */
const q = { t: -1, d: null as Draw | null, i: 0, j: 0, k: 0, ax: 0, ay: 0, w1x: 0, w1y: 0, w2x: 0, w2y: 0, face: 1, zx: 0, zy: 0, lm: 0, lb: 0, u0: 0, v0: 0, u1: 0, v1: 0, u2: 0, v2: 0, qux: 0, qvx: 0, quy: 0, qvy: 0 }
let cr = 0, cg = 0, cb = 0, ca = 0
const setup = (t: number, d: Draw, u: number) => {
  const i = I[t * 3], j = I[t * 3 + 1], k = I[t * 3 + 2], ax = X[i], ay = Y[i], bx = X[j] - ax, by = Y[j] - ay, cx = X[k] - ax, cy = Y[k] - ay, area = bx * cy - cx * by, n = 1 / area
  q.t = t; q.d = d; q.i = i; q.j = j; q.k = k; q.ax = ax; q.ay = ay; q.w1x = cy * n; q.w1y = -cx * n; q.w2x = -by * n; q.w2y = bx * n; q.face = area > 0 ? 1 : -1
  q.zx = ((Z[j] - Z[i]) * q.w1x + (Z[k] - Z[i]) * q.w2x) * u; q.zy = ((Z[j] - Z[i]) * q.w1y + (Z[k] - Z[i]) * q.w2y) * u
  if (d.uv) {
    const o = d.at, e = d.uv; q.u0 = e[(i - o) * 2]; q.v0 = e[(i - o) * 2 + 1]; q.u1 = e[(j - o) * 2] - q.u0; q.v1 = e[(j - o) * 2 + 1] - q.v0; q.u2 = e[(k - o) * 2] - q.u0; q.v2 = e[(k - o) * 2 + 1] - q.v0
    q.qux = (q.u1 * q.w1x + q.u2 * q.w2x) * u; q.qvx = (q.v1 * q.w1x + q.v2 * q.w2x) * u; q.quy = (q.u1 * q.w1y + q.u2 * q.w2y) * u; q.qvy = (q.v1 * q.w1y + q.v2 * q.w2y) * u
    const step = (x: Tex) => { const L = x.l[0], a = Math.hypot((x.m[0] * q.qux + x.m[3] * q.qvx) * L.w, (x.m[1] * q.qux + x.m[4] * q.qvx) * L.h), b = Math.hypot((x.m[0] * q.quy + x.m[3] * q.qvy) * L.w, (x.m[1] * q.quy + x.m[4] * q.qvy) * L.h), p = Math.log2(Math.max(1, Math.min(Math.max(a, b), Math.min(a, b) * 3 + 0.001))); return Math.min(x.l.length - 1, Math.round(p)) }
    if (d.map) q.lm = step(d.map); if (d.bump) q.lb = step(d.bump)
  }
}
const tall = (x: Tex, n: number, u: number, v: number) => {
  const L = x.l[n], W = L.w, H = L.h, a = (u - Math.floor(u)) * W - 0.5, b = (1 - (v - Math.floor(v))) * H - 0.5, i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, i0 = i < 0 ? W - 1 : i, i1 = i + 1 >= W ? 0 : i + 1, j0 = (j < 0 ? H - 1 : j) * W, j1 = (j + 1 >= H ? 0 : j + 1) * W, d = L.d
  return ((d[j0 + i0] * (1 - f) + d[j0 + i1] * f) * (1 - g) + (d[j1 + i0] * (1 - f) + d[j1 + i1] * f) * g) / 255
}
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v), ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const grain = (x: number, y: number, z: number) => { let a = x * 0.1031, b = y * 0.103, c = z * 0.0973; a -= Math.floor(a); b -= Math.floor(b); c -= Math.floor(c); const d = a * (b + 33.33) + b * (a + 33.33) + c * (c + 33.33); a += d; b += d; c += d; const v = (a + b) * c; return v - Math.floor(v) }
/** The same sums as the shader in toy.ts, for one point of triangle `t`. Leaves the colour in cr, cg, cb (0..255) and ca (0..1). */
const paint = (px: number, py: number) => {
  const d = q.d!, w1 = (px - q.ax) * q.w1x + (py - q.ay) * q.w1y, w2 = (px - q.ax) * q.w2x + (py - q.ay) * q.w2y, w0 = 1 - w1 - w2, i = q.i, j = q.j, k = q.k
  let r = d.col[0], g = d.col[1], b = d.col[2]; ca = d.a; let u = 0, v = 0
  if (d.uv) { u = q.u0 + q.u1 * w1 + q.u2 * w2; v = q.v0 + q.v1 * w1 + q.v2 * w2 }
  if (d.map) {
    const m = d.map.m, L = d.map.l[q.lm], W = L.w, H = L.h, U = m[0] * u + m[3] * v + m[6], V = m[1] * u + m[4] * v + m[7], a = (U - Math.floor(U)) * W - 0.5, c = (1 - (V - Math.floor(V))) * H - 0.5, i0 = Math.floor(a), j0 = Math.floor(c), f = a - i0, e = c - j0, D = L.d
    const p0 = ((j0 < 0 ? H - 1 : j0) * W + (i0 < 0 ? W - 1 : i0)) * 4, p1 = ((j0 < 0 ? H - 1 : j0) * W + (i0 + 1 >= W ? 0 : i0 + 1)) * 4, p2 = ((j0 + 1 >= H ? 0 : j0 + 1) * W + (i0 < 0 ? W - 1 : i0)) * 4, p3 = ((j0 + 1 >= H ? 0 : j0 + 1) * W + (i0 + 1 >= W ? 0 : i0 + 1)) * 4, a0 = (1 - f) * (1 - e), a1 = f * (1 - e), a2 = (1 - f) * e, a3 = f * e
    const n0 = D[p0 + 3] * a0, n1 = D[p1 + 3] * a1, n2 = D[p2 + 3] * a2, n3 = D[p3 + 3] * a3, n = n0 + n1 + n2 + n3; ca *= n / 255; if (ca < 0.01) return
    r *= (LIN[D[p0]] * n0 + LIN[D[p1]] * n1 + LIN[D[p2]] * n2 + LIN[D[p3]] * n3) / n; g *= (LIN[D[p0 + 1]] * n0 + LIN[D[p1 + 1]] * n1 + LIN[D[p2 + 1]] * n2 + LIN[D[p3 + 1]] * n3) / n; b *= (LIN[D[p0 + 2]] * n0 + LIN[D[p1 + 2]] * n1 + LIN[D[p2 + 2]] * n2 + LIN[D[p3 + 2]] * n3) / n
  }
  if (d.kind === 4) { cr = ENC[(clamp(r) * 4096) | 0]; cg = ENC[(clamp(g) * 4096) | 0]; cb = ENC[(clamp(b) * 4096) | 0]; return }
  if (d.vc) { const e = d.vc, o = d.at, a = (i - o) * 3, c = (j - o) * 3, f = (k - o) * 3; r *= e[a] * w0 + e[c] * w1 + e[f] * w2; g *= e[a + 1] * w0 + e[c + 1] * w1 + e[f + 1] * w2; b *= e[a + 2] * w0 + e[c + 2] * w1 + e[f + 2] * w2 }
  let nx = A[i] * w0 + A[j] * w1 + A[k] * w2, ny = B[i] * w0 + B[j] * w1 + B[k] * w2, nz = C[i] * w0 + C[j] * w1 + C[k] * w2, n = q.face / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= n; ny *= n; nz *= n
  const gx = nx, gy = ny, gz = nz; let hollow = 0
  if (d.bump) {
    const h = tall(d.bump, q.lb, u, v), hx = (tall(d.bump, q.lb, u + q.qux, v + q.qvx) - h) * d.deep, hy = (tall(d.bump, q.lb, u + q.quy, v + q.qvy) - h) * d.deep, s = pxu, zx = q.zx, zy = q.zy
    // px = (s, 0, zx), py = (0, s, zy): a = py x N, b = N x px
    const ax = s * nz - zy * ny, ay = zy * nx, az = -s * nx, bx = ny * zx, by = nz * s - nx * zx, bz = -ny * s, det = s * ax + zx * az, S = det < 0 ? -1 : 1, D = Math.abs(det)
    nx = D * nx - S * (hx * ax + hy * bx); ny = D * ny - S * (hx * ay + hy * by); nz = D * nz - S * (hx * az + hy * bz); n = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= n; ny *= n; nz *= n; hollow = clamp(0.5 - h, -0.5, 0.5)
  }
  const z = Z[i] * w0 + Z[j] * w1 + Z[k] * w2, sh = lit(px + gx * 4, py + gy * 4, z + gz * 4), open = d.occ ? 1 - (d.occ[i - d.at] * w0 + d.occ[j - d.at] * w1 + d.occ[k - d.at] * w2) / 255 : 1
  const up = ny * 0.5 + 0.5, edge = 1 - clamp(nz), nl = nx * KEY[0] + ny * KEY[1] + nz * KEY[2], rx = 2 * nz * nx, ry = 2 * nz * ny, rz = 2 * nz * nz - 1, bx = ss(0.8, 0.93, rx * -0.4 + ry * 0.74 + rz * 0.54), behind = edge > 0.02 ? ss(-0.35, 0.9, nx * 0.8 + ny * 0.42 - nz * 0.42) : 0, e3 = edge * edge * edge
  const [k0, k1, k2] = light.key, [s0, s1, s2] = light.sky, [g0, g1, g2] = light.ground, [m0, m1, m2] = light.rim; let R = 0, G = 0, Q = 0
  if (d.kind === 0) {
    const D = ss(-0.55, 1, nl) * (0.2 + 0.8 * sh), o = D * (0.7 + 0.3 * open), a = 1 - up, e = e3 * 0.42 * behind * open, h = edge > 0.01 ? edge ** 1.6 * open : 0
    R = r * ((g0 * 1.12 * a + s0 * up) * (0.5 + 0.5 * open) + k0 * o) + m0 * e + 0.1 * h; G = g * ((g1 * 1.12 * a + s1 * up) * (0.56 + 0.44 * open) + k1 * o) + m1 * e + 0.14 * h; Q = b * ((g2 * 1.12 * a + s2 * up) * (0.86 + 0.14 * open) + k2 * o) + m2 * e + 0.22 * h
    const p = d.pos, o1 = (i - d.at) * 3, o2 = (j - d.at) * 3, o3 = (k - d.at) * 3, X0 = (p[o1] * w0 + p[o2] * w1 + p[o3] * w2) * 0.26, Y0 = (p[o1 + 1] * w0 + p[o2 + 1] * w1 + p[o3 + 1] * w2) * 0.26, Z0 = (p[o1 + 2] * w0 + p[o2 + 2] * w1 + p[o3 + 2] * w2) * 0.26, fx = Math.floor(X0), fy = Math.floor(Y0), fz = Math.floor(Z0)
    if (grain(fx, fy, fz) >= 0.985) { const l = Math.hypot(X0 - fx - 0.5, Y0 - fy - 0.5, Z0 - fz - 0.5); if (l < 0.34) { const t = (1 - ss(0.1, 0.34, l)) * ss(0.35, 1, grain(fx + 7 + Math.floor(nx * 5), fy + 7 + Math.floor(nz * 5), fz + 7 + Math.floor(ny * 5))) * (0.25 + 0.75 * D) * 0.7; R += t; G += t; Q += t } }
  } else if (d.kind === 1) {
    const e = ss(-0.55, 0.8, ry), lo = 1.1 * (1 - ss(0, 0.36, Math.abs(ry + 0.4))), h = bx * 1.7 + 0.42 * Math.max(0, rx * KEY[0] + ry * KEY[1] + rz * KEY[2]) + 0.3 * Math.max(0, rz), o = (0.35 + 0.65 * open) * (0.72 + 0.28 * sh), y = 0.28 * Math.max(0, nl) * sh, w = e3 * 0.5 * behind * open
    R = r * ((0.3 + (s0 * 1.9 - 0.3) * e + g0 * lo + k0 * h) * o + k0 * y) + m0 * w; G = g * ((0.24 + (s1 * 1.9 - 0.24) * e + g1 * lo + k1 * h) * o + k1 * y) + m1 * w; Q = b * ((0.24 + (s2 * 1.9 - 0.24) * e + g2 * lo + k2 * h) * o + k2 * y) + m2 * w
  } else if (d.kind === 2) {
    const h = 1 - hollow * 0.55; r *= h; g *= h; b *= h; const o = ss(-0.3, 1, nl) * sh * (0.65 + 0.35 * open) * 1.04, a = 1 - up, e = edge * edge * 0.95 * open, w = e3 * 0.8 * behind * open
    R = r * ((g0 * a + s0 * 1.08 * up) * (0.24 + 0.76 * open) + k0 * o) + (r * 0.75 + 0.05) * (s0 * 0.85 + k0 * 0.25) * e + m0 * (r * 0.6 + 0.12) * w; G = g * ((g1 * a + s1 * 1.08 * up) * (0.23 + 0.77 * open) + k1 * o) + (g * 0.75 + 0.05) * (s1 * 0.85 + k1 * 0.25) * e + m1 * (g * 0.6 + 0.12) * w; Q = b * ((g2 * a + s2 * 1.08 * up) * (0.36 + 0.64 * open) + k2 * o) + (b * 0.75 + 0.05) * (s2 * 0.85 + k2 * 0.25) * e + m2 * (b * 0.6 + 0.12) * w
  } else {
    const l = d.gl, o = ss(-0.16, 1, nl) * sh * (0.7 + 0.3 * open) * 1.04, a = 1 - up, hx = KEY[0], hy = KEY[1], hz = KEY[2] + 1, hn = Math.max(0, (nx * hx + ny * hy + nz * hz) / Math.hypot(hx, hy, hz)), p = hn > 0.3 ? hn ** d.spec * (0.1 + 0.75 * l * l) * sh * open : 0, h = bx * l * l * 0.75 * open, e = e3 * edge * l * 0.55 * open, w = e3 * 0.7 * behind * open
    R = r * ((g0 * a + s0 * 1.08 * up) * (0.26 + 0.74 * open) + k0 * o) + k0 * p + (s0 * 0.9 + k0 * 0.5) * h + s0 * e + m0 * (r * 0.4 + 0.25) * w; G = g * ((g1 * a + s1 * 1.08 * up) * (0.25 + 0.75 * open) + k1 * o) + k1 * p + (s1 * 0.9 + k1 * 0.5) * h + s1 * e + m1 * (g * 0.4 + 0.25) * w; Q = b * ((g2 * a + s2 * 1.08 * up) * (0.38 + 0.62 * open) + k2 * o) + k2 * p + (s2 * 0.9 + k2 * 0.5) * h + s2 * e + m2 * (b * 0.4 + 0.25) * w
  }
  R += d.em[0]; G += d.em[1]; Q += d.em[2]; cr = ENC[(soft(R) * 4096) | 0]; cg = ENC[(soft(G) * 4096) | 0]; cb = ENC[(soft(Q) * 4096) | 0]
  ca *= ss(-13, 7, py + 1.5 * Math.sin(px * 0.05))
}
/** Bright colours lean towards white instead of being cut off. */
const soft = (v: number) => (v <= 0.7 ? (v < 0 ? 0 : v) : 0.7 + 0.3 * (1 - Math.exp((0.7 - v) / 0.3)))
let pxu = 1

/** Draws `root` as seen through `r` into w x h pixels. `fine` smooths the edges with four looks per pixel. */
export const softDraw = (root: T.Object3D, box: { r: number; top: number }, r: Rect, w: number, h: number, fine: boolean): ImageData => {
  gather(root); sunMap(box.r, box.top); const S = fine ? 2 : 1, W = w * S, H = h * S; grow(0, 0, W * H); zb.fill(-1e9, 0, W * H); tb.fill(0, 0, W * H)
  const kx = W / r.w, ky = H / r.h, x0s = r.x, y0s = -r.y, u = r.w / w; pxu = u; const out = new ImageData(w, h), o = out.data
  // who is in front, for every look
  const scan = (d: Draw, hit: (k: number, z: number, t: number) => void) => {
    for (let t = d.from, e = d.from + d.tri; t < e; t++) {
      const i = I[t * 3], j = I[t * 3 + 1], k = I[t * 3 + 2], ax = (X[i] - x0s) * kx, bx = (X[j] - x0s) * kx, cx = (X[k] - x0s) * kx, ay = (y0s - Y[i]) * ky, by = (y0s - Y[j]) * ky, cy = (y0s - Y[k]) * ky, area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (area === 0 || (area > 0 && !d.two)) continue
      const xa = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), xb = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), ya = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), yb = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5)); if (xa > xb || ya > yb) continue
      const n = 1 / area, w1x = (cy - ay) * n, w1y = -(cx - ax) * n, w2x = -(by - ay) * n, w2y = (bx - ax) * n, za = Z[i], z1 = Z[j] - za, z2 = Z[k] - za
      for (let y = ya; y <= yb; y++) { let w1 = (xa + 0.5 - ax) * w1x + (y + 0.5 - ay) * w1y, w2 = (xa + 0.5 - ax) * w2x + (y + 0.5 - ay) * w2y; for (let x = xa, m = y * W + xa; x <= xb; x++, m++, w1 += w1x, w2 += w2x) { if (w1 < 0 || w2 < 0 || w1 + w2 > 1) continue; const z = za + z1 * w1 + z2 * w2; if (z > zb[m]) hit(m, z, t) } }
    }
  }
  const front = (m: number, z: number, t: number) => { zb[m] = z; tb[m] = t + 1 }; for (const d of list) scan(d, front)
  const see = (m: number) => { const t = tb[m] - 1; if (t !== q.t) setup(t, list[OF[t]], u); paint(x0s + ((m % W) + 0.5) / kx, y0s - (Math.floor(m / W) + 0.5) / ky) }
  q.t = -1
  if (S === 1) { for (let m = 0; m < W * H; m++) if (tb[m]) { see(m); const p = m * 4; o[p] = cr; o[p + 1] = cg; o[p + 2] = cb; o[p + 3] = ca * 255 } }
  else {
    const at = [0, 1, W, W + 1], far = u * 6
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const m = y * 2 * W + x * 2, a = tb[m], b = tb[m + 1], c = tb[m + W], d = tb[m + W + 1]; if (!(a | b | c | d)) continue
      const p = (y * w + x) * 4, one = a && b && c && d && (a === b && b === c && c === d || (OF[a - 1] === OF[b - 1] && OF[b - 1] === OF[c - 1] && OF[c - 1] === OF[d - 1] && Math.abs(zb[m] - zb[m + W + 1]) < far && Math.abs(zb[m + 1] - zb[m + W]) < far))
      if (one) { see(m); o[p] = cr; o[p + 1] = cg; o[p + 2] = cb; o[p + 3] = ca * 255; continue }
      let R = 0, G = 0, B2 = 0, A2 = 0; for (const e of at) if (tb[m + e]) { see(m + e); R += cr * ca; G += cg * ca; B2 += cb * ca; A2 += ca } if (A2) { o[p] = R / A2; o[p + 1] = G / A2; o[p + 2] = B2 / A2; o[p + 3] = (A2 / 4) * 255 }
    }
  }
  // glass, blushes and held pictures go over the rest
  for (const d of thin) scan(d, (m, z, t) => { const x = m % W, y = Math.floor(m / W); if (S === 2 && (x & 1 || y & 1)) return; if (t !== q.t || q.d !== d) setup(t, d, u); paint(x0s + (x + S * 0.5) / kx, y0s - (y + S * 0.5) / ky); if (ca < 0.01) return; const p = ((y / S) * w + x / S) * 4, B0 = o[p + 3] / 255, a = ca + B0 * (1 - ca); o[p] = (cr * ca + o[p] * B0 * (1 - ca)) / a; o[p + 1] = (cg * ca + o[p + 1] * B0 * (1 - ca)) / a; o[p + 2] = (cb * ca + o[p + 2] * B0 * (1 - ca)) / a; o[p + 3] = a * 255; if (d.mesh.material && (d.mesh.material as T.Material).depthWrite) zb[m] = z })
  return out
}
