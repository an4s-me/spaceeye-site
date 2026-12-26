import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Small modelling kit. Everything is built from code in the same units as the 2D anchor sheet (y goes up here). */
export type P3 = [number, number, number]
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const deg = Math.PI / 180
const h3 = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) }
/** Smooth value noise, -1..1. */
export const noise = (x: number, y: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, s = (t: number) => t * t * (3 - 2 * t), u = s(f), v = s(g), w = s(h), m = (a: number, b: number, t: number) => a + (b - a) * t
  return m(m(m(h3(i, j, k), h3(i + 1, j, k), u), m(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), m(m(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), m(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w) * 2 - 1
}

// ---------- surfaces ----------
const texs = new Map<string, T.CanvasTexture>()
/** A painted canvas kept once. `data` textures (bumps) stay linear. */
export const paint = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, data = false, rx = 1, ry = 1) => {
  let t = texs.get(key)
  if (!t) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; if (!data) t.colorSpace = T.SRGBColorSpace; texs.set(key, t) }
  return t
}
const grain = (key: string, f: (x: number, y: number) => number, rx: number, ry: number, n = 128) => paint(key, n, n, c => { const d = c.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = Math.max(0, Math.min(255, 128 + 127 * f(x / n, y / n))), i = (y * n + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 } c.putImageData(d, 0, 0) }, true, rx, ry)
const wrapN = (x: number, y: number, s: number, z: number) => { const a = x * Math.PI * 2, b = y * Math.PI * 2, r = s / (Math.PI * 2); return noise(Math.cos(a) * r + 9, Math.sin(a) * r + Math.cos(b) * r + 5, Math.sin(b) * r + z) }
export const bumps = {
  snow: () => grain('snow', (x, y) => wrapN(x, y, 9, 1) * 0.5 + wrapN(x, y, 26, 3) * 0.5, 3, 2),
  fleece: () => grain('fleece', (x, y) => wrapN(x, y, 40, 2) * 0.8, 6, 4),
  knit: () => grain('knit', (x, y) => { const u = (x * 8) % 1, v = (y * 8 + Math.abs(u - 0.5) * 1.1) % 1; return Math.sin(v * Math.PI) * 1.1 * Math.sin(Math.abs(u - 0.5) * 2 * Math.PI) ** 0.5 - 0.3 }, 5, 4),
  rib: () => grain('rib', x => Math.sin(x * Math.PI * 2 * 8), 6, 1),
  twill: () => grain('twill', (x, y) => Math.sin((x + y) * Math.PI * 2 * 22) * 0.5 + wrapN(x, y, 30, 6) * 0.3, 5, 4),
  bark: () => grain('bark', (x, y) => wrapN(x, y * 0.3, 22, 4), 2, 1)
}
export type Look = { r?: number; b?: keyof typeof bumps; bs?: number; map?: T.Texture; side?: boolean; e?: string; ei?: number; o?: number; m?: number; vc?: boolean }
const mats = new Map<string, T.MeshStandardMaterial>()
export const mat = (c: string, o: Look = {}) => {
  const k = c + JSON.stringify({ ...o, map: o.map?.uuid })
  let m = mats.get(k)
  if (!m) { m = new T.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.82, metalness: o.m ?? 0, map: o.map ?? null, side: o.side ? T.DoubleSide : T.FrontSide, vertexColors: !!o.vc, transparent: o.o !== undefined, opacity: o.o ?? 1, emissive: o.e ?? '#000000', emissiveIntensity: o.ei ?? 1 }); if (o.b) { m.bumpMap = bumps[o.b](); m.bumpScale = o.bs ?? 1.2 } mats.set(k, m) }
  return m
}
export const cloth = (c: string, b: keyof typeof bumps = 'fleece', bs = 1.4) => mat(c, { r: 0.92, b, bs })
export const gloss = (c: string) => mat(c, { r: 0.22 })
export const tone = (c: string, k: number) => { const q = new T.Color(c), h = { h: 0, s: 0, l: 0 }; q.getHSL(h); return '#' + (k < 0 ? q.lerp(new T.Color('#10203a'), -k) : q.lerp(new T.Color('#ffffff'), k)).getHexString() }

// ---------- shapes ----------
const geos = new Map<string, T.BufferGeometry>()
export const keep = (k: string, f: () => T.BufferGeometry) => { let g = geos.get(k); if (!g) { g = f(); geos.set(k, g) } return g }
const ball = (n = 32) => keep('ball' + n, () => new T.SphereGeometry(1, n, Math.round(n * 0.7)))
export const add = (g: T.Object3D, geo: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q }
export const S = (g: T.Object3D, r: number | P3, m: T.Material, x = 0, y = 0, z = 0, n = 32) => { const q = add(g, ball(n), m, x, y, z); if (typeof r === 'number') q.scale.setScalar(r); else q.scale.set(...r); return q }
/** Reshape a geometry point by point and give it fresh normals. */
export const mold = (geo: T.BufferGeometry, f: (p: T.Vector3) => void) => { const a = geo.attributes.position as T.BufferAttribute, p = V(); for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i); f(p); a.setXYZ(i, p.x, p.y, p.z) } geo.computeVertexNormals(); return geo }
/** Fluffy lump: wool, fur trims, pompoms. */
export const fuzz = (g: T.Object3D, r: number | P3, c: string, x = 0, y = 0, z = 0, k = 0.09) => { const q = add(g, keep('fuzz' + k, () => smooth(mold(new T.IcosahedronGeometry(1, 12), p => p.multiplyScalar(1 + k * noise(p.x * 5, p.y * 5, p.z * 5) + k * 0.7 * noise(p.x * 11, p.y * 11, p.z * 11))))), mat(c, { r: 1, b: 'fleece', bs: 2 }), x, y, z); if (typeof r === 'number') q.scale.setScalar(r); else q.scale.set(...r); return q }
/** Seams of a sphere or lathe share positions but not normals; average them so no line shows. */
export const smooth = (geo: T.BufferGeometry) => {
  geo.computeVertexNormals(); const p = geo.attributes.position, n = geo.attributes.normal as T.BufferAttribute, m = new Map<string, number[]>()
  for (let i = 0; i < p.count; i++) { const k = `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`, l = m.get(k); if (l) l.push(i); else m.set(k, [i]) }
  for (const l of m.values()) if (l.length > 1) { const v = V(); l.forEach(i => v.add(V(n.getX(i), n.getY(i), n.getZ(i)))); v.normalize(); l.forEach(i => n.setXYZ(i, v.x, v.y, v.z)) }
  return geo
}
/** Turned shape from a list of [radius, height]. */
export const lathe = (pts: [number, number][], n = 48, soft = true) => { const c = soft ? new T.SplineCurve(pts.map(p => new T.Vector2(Math.max(0, p[0]), p[1]))).getPoints(pts.length * 5).map(v => new T.Vector2(Math.max(0, v.x), v.y)) : pts.map(p => new T.Vector2(...p)); return smooth(new T.LatheGeometry(c, n, 0)) }
export const ring = (r: number, t: number, n = 48, arc = Math.PI * 2) => new T.TorusGeometry(r, t, 14, n, arc).rotateX(Math.PI / 2)
/** A tube whose thickness changes along the way, with round ends. */
export const loft = (pts: P3[], rad: number[] | number, seg = 20, side = 10, flat = 1) => {
  const c = new T.CatmullRomCurve3(pts.map(p => V(...p))), F = c.computeFrenetFrames(seg, false), pos: number[] = [], uv: number[] = [], idx: number[] = [], R = (t: number) => { if (typeof rad === 'number') return rad; const q = t * (rad.length - 1), i = Math.min(rad.length - 2, Math.floor(q)); return rad[i] + (rad[i + 1] - rad[i]) * (q - i) }
  const rows: [T.Vector3, T.Vector3, T.Vector3, number, number][] = []
  const cap = 4, len = c.getLength()
  for (let i = cap; i > 0; i--) { const a = (i / cap) * Math.PI / 2; rows.push([c.getPointAt(0).addScaledVector(F.tangents[0], -Math.sin(a) * R(0)), F.normals[0], F.binormals[0], Math.cos(a) * R(0), 0]) }
  for (let i = 0; i <= seg; i++) rows.push([c.getPointAt(i / seg), F.normals[i], F.binormals[i], R(i / seg), i / seg])
  for (let i = 1; i <= cap; i++) { const a = (i / cap) * Math.PI / 2; rows.push([c.getPointAt(1).addScaledVector(F.tangents[seg], Math.sin(a) * R(1)), F.normals[seg], F.binormals[seg], Math.cos(a) * R(1), 1]) }
  rows.forEach(([p, n, b, r, t], i) => { for (let j = 0; j <= side; j++) { const a = (j / side) * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r * flat; pos.push(p.x + n.x * x + b.x * y, p.y + n.y * x + b.y * y, p.z + n.z * x + b.z * y); uv.push((t * len) / 60, j / side); if (i && j) { const q = i * (side + 1) + j; idx.push(q, q - 1, q - side - 1, q - 1, q - side - 2, q - side - 1) } } })
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return smooth(g)
}
export const starShape = (r: number, k = 0.5, n = 5) => { const s = new T.Shape(); for (let i = 0; i <= n * 2; i++) { const a = Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * k : r; if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q) } return s }
export const heartShape = (r: number) => { const s = new T.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 0.5, -r * 0.55, -r * 1.12, -r * 0.1, -r, r * 0.38); s.bezierCurveTo(-r * 0.85, r * 0.95, -r * 0.2, r * 0.98, 0, r * 0.42); s.bezierCurveTo(r * 0.2, r * 0.98, r * 0.85, r * 0.95, r, r * 0.38); s.bezierCurveTo(r * 1.12, -r * 0.1, r * 0.5, -r * 0.55, 0, -r); return s }
export const poly = (p: [number, number][]) => { const s = new T.Shape(); p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s }
/** Puffy cut-out: badges, hearts, stars. */
export const puff = (s: T.Shape, d = 6, b = 3) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -d / 2); return g }
export const box = (w: number, h: number, d: number, r = 6) => { const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2, false); s.absarc(-x, y, r, Math.PI / 2, Math.PI, false); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5, false); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2, false); const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.1, d - r), bevelEnabled: true, bevelThickness: r / 2, bevelSize: 0.01, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(d - r) / 2); return g }

/** Join meshes that share a material, so a whole outfit costs a handful of draw calls. Groups named with `!` stay loose (they move). */
export const fuse = (root: T.Object3D) => {
  root.updateMatrixWorld(true)
  const walk = (home: T.Object3D) => {
    const bins = new Map<T.Material, T.Mesh[]>(), loose: T.Object3D[] = []
    const dig = (o: T.Object3D) => { for (const c of o.children) { if (c.name.startsWith('!')) loose.push(c); else { if ((c as T.Mesh).isMesh) { const m = (c as T.Mesh).material as T.Material; bins.set(m, [...(bins.get(m) ?? []), c as T.Mesh]) } dig(c) } } }
    dig(home); const inv = home.matrixWorld.clone().invert(), M = new T.Matrix4(), out: T.Mesh[] = []
    for (const [m, l] of bins) {
      const gs = l.map(q => { const g = q.geometry.index ? q.geometry.toNonIndexed() : q.geometry.clone(); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(n)) g.deleteAttribute(n); if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if ((m as T.MeshStandardMaterial).vertexColors) { if (!g.attributes.color) g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)) } else g.deleteAttribute('color'); M.multiplyMatrices(inv, q.matrixWorld); g.applyMatrix4(M); if (M.determinant() < 0) { const p = g.attributes.position.array as Float32Array, nn = g.attributes.normal.array as Float32Array, uv = g.attributes.uv.array as Float32Array; for (let i = 0; i < p.length; i += 9) for (const [arr, k] of [[p, 3], [nn, 3]] as [Float32Array, number][]) for (let j = 0; j < k; j++) { const t = arr[i + 3 + j]; arr[i + 3 + j] = arr[i + 6 + j]; arr[i + 6 + j] = t } for (let i = 0; i < uv.length; i += 6) for (let j = 0; j < 2; j++) { const t = uv[i + 2 + j]; uv[i + 2 + j] = uv[i + 4 + j]; uv[i + 4 + j] = t } } return g })
      const q = new T.Mesh(gs.length > 1 ? mergeGeometries(gs)! : gs[0], m); q.castShadow = l.some(x => x.castShadow); q.receiveShadow = true; q.userData.own = true; q.renderOrder = l[0].renderOrder; out.push(q)
    }
    const rest = loose.map(o => { const w = o.matrixWorld.clone().premultiply(inv); return [o, w] as const })
    home.clear(); out.forEach(q => home.add(q)); rest.forEach(([o, w]) => { home.add(o); w.decompose(o.position, o.quaternion, o.scale) })
    root.updateMatrixWorld(true); rest.forEach(([o]) => { if (!o.userData.keep) walk(o) })
  }
  walk(root); return root
}
