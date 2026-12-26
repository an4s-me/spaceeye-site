import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BRIDGE, CITY, FORDS, FORD_W, PLAZA, STREAM, WALLS, type Wall } from '../../shared/city'
import { lathe, loft, mold, noise, paint, smooth, V } from '../three/kit'

/**
 * Draws «مدينة ثلجتي» from the same map the server uses. Everything solid is modelled in code; whatever repeats is one instanced mesh,
 * night light on the snow is painted once into the ground, so a small phone draws the whole town in a few dozen calls.
 */
const D = Math.PI / 180, SNOW = '#E9F2FF', BRICK = ['#C98A5C', '#B9774C', '#D39A6A'], WOOD = '#5A3527', WOOD2 = '#7A4A33'
const col = (g: T.BufferGeometry, c: string, top?: string) => { const n = g.index ? g.toNonIndexed() : g.clone(), a = new T.Color(c), b = top ? new T.Color(top) : a, N = n.attributes.normal, o = new Float32Array(N.count * 3); for (let i = 0; i < N.count; i++) { const q = top && N.getY(i) > 0.55 ? b : a; o.set([q.r, q.g, q.b], i * 3) } n.setAttribute('color', new T.BufferAttribute(o, 3)); if (!n.attributes.uv) n.setAttribute('uv', new T.BufferAttribute(new Float32Array(N.count * 2), 2)); for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); return n }
/** Collects coloured pieces and joins them into one mesh. */
class Pile {
  l: T.BufferGeometry[] = []
  put(g: T.BufferGeometry, c: string, x = 0, y = 0, z = 0, o: { ry?: number; rx?: number; rz?: number; s?: number | [number, number, number]; top?: string } = {}) { const q = col(g, c, o.top), s = o.s ?? 1; q.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), typeof s === 'number' ? V(s, s, s) : V(...s))); this.l.push(q); return this }
  mesh(m: T.Material) { return new T.Mesh(mergeGeometries(this.l)!, m) }
  geo() { return mergeGeometries(this.l)! }
}
const geo = new Map<string, T.BufferGeometry>(), keep = (k: string, f: () => T.BufferGeometry) => { let g = geo.get(k); if (!g) geo.set(k, (g = f())); return g }
/** A box with one soft bevel; small things are plain boxes, nobody will see their corners from the air. */
const cube = (w: number, h: number, d: number, r = 5) => keep(`b${[w, h, d, r].map(v => Math.round(v * 2))}`, () => {
  if (Math.max(w, h, d) < 34 || r < 3) return new T.BoxGeometry(w, h, d)
  const q = Math.min(r, w / 2.2, h / 2.2, d / 2.2), x = w / 2 - q, y = h / 2 - q, S = new T.Shape(); S.moveTo(-x, -y - 0.01); S.lineTo(x, -y); S.lineTo(x, y); S.lineTo(-x, y); S.closePath()
  const g = new T.ExtrudeGeometry(S, { depth: Math.max(0.1, d - 2 * q), bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -Math.max(0.1, d - 2 * q) / 2); return g
})
const lumpOf = (n: number) => keep('lump' + n, () => { const g = new T.IcosahedronGeometry(1, n); return smooth(mold(g, p => { p.multiplyScalar(1 + 0.13 * noise(p.x * 1.7 + 3, p.y * 1.7, p.z * 1.7)); if (p.y < 0) p.y *= 0.25 })) }), lump = lumpOf(3), pebble = lumpOf(2)
const cyl = (a: number, b: number, h: number, n = 10) => keep(`c${[a, b, h, n]}`, () => new T.CylinderGeometry(a, b, h, n))

// ---------- painted surfaces ----------
const PANE = ['#E05B52', '#F1B94C', '#5BB2D8', '#3F9A78']
/** Wooden bay with lit arched windows, coloured fanlights and carved lattice: the shanasheel of the design screen, facing the street. */
const bayTex = (glow: boolean) => paint('bay' + glow, 512, 256, c => {
  c.fillStyle = glow ? '#000' : WOOD; c.fillRect(0, 0, 512, 256); if (!glow) { c.fillStyle = '#6B4030'; c.fillRect(0, 0, 512, 16); c.fillRect(0, 214, 512, 42); c.strokeStyle = '#A06A48'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= 512; x += 16) c.lineTo(x, 226 + (x / 16 % 2) * 18); c.stroke() }
  for (let i = 0; i < 5; i++) { const x = 18 + i * 98, w = 84
    c.save(); c.beginPath(); c.moveTo(x, 200); c.lineTo(x, 62); c.arc(x + w / 2, 62, w / 2, Math.PI, 0); c.lineTo(x + w, 200); c.closePath(); c.clip()
    const g = c.createLinearGradient(0, 20, 0, 150); g.addColorStop(0, '#FFE9A8'); g.addColorStop(1, '#FFC862'); c.fillStyle = g; c.fillRect(x, 0, w, 150); c.fillStyle = PANE[i % 4]; c.globalAlpha = 0.9; c.fillRect(x, 0, w, 60); c.globalAlpha = 1
    c.fillStyle = glow ? '#6b4312' : '#8A5638'; c.fillRect(x, 148, w, 60); c.strokeStyle = glow ? '#2a1605' : '#4A2A1E'; c.lineWidth = 3; for (let q = -60; q < 90; q += 13) { c.beginPath(); c.moveTo(x + q, 148); c.lineTo(x + q + 60, 208); c.moveTo(x + q + 60, 148); c.lineTo(x + q, 208); c.stroke() }
    c.strokeStyle = glow ? '#1a0d04' : '#5A3527'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + w / 2, 20); c.lineTo(x + w / 2, 148); c.moveTo(x, 62); c.lineTo(x + w, 62); c.moveTo(x, 148); c.lineTo(x + w, 148); c.stroke(); c.restore()
    if (!glow) { c.strokeStyle = '#9A6040'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 206); c.lineTo(x, 62); c.arc(x + w / 2, 62, w / 2, Math.PI, 0); c.lineTo(x + w, 206); c.stroke() } }
})
/** Doors and lamplit windows of the ground floor: four in a row on one sheet. */
const doorTex = (glow: boolean) => paint('door' + glow, 512, 160, c => {
  c.fillStyle = glow ? '#000' : '#C98A5C'; c.fillRect(0, 0, 512, 160)
  ;['#1F6F78', '#8C2F3D', '#2B6A4E'].forEach((k, i) => { const x = 12 + i * 128, w = 92; c.save(); if (!glow) { c.fillStyle = '#E3B183'; c.beginPath(); c.moveTo(x, 160); c.lineTo(x, 50); c.arc(x + w / 2, 50, w / 2, Math.PI, 0); c.lineTo(x + w, 160); c.fill() } c.beginPath(); c.moveTo(x + 8, 160); c.lineTo(x + 8, 52); c.arc(x + w / 2, 52, w / 2 - 8, Math.PI, 0); c.lineTo(x + w - 8, 160); c.closePath(); c.clip(); c.fillStyle = '#FFD983'; c.fillRect(x, 0, w, 52); c.fillStyle = glow ? '#000' : k; c.fillRect(x, 52, w, 110); if (!glow) { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.strokeRect(x + 18, 66, 24, 80); c.strokeRect(x + 50, 66, 24, 80); c.strokeStyle = '#2E7A4C'; c.lineWidth = 7; c.beginPath(); c.arc(x + w / 2, 86, 14, 0, 7); c.stroke(); c.fillStyle = '#D6453F'; c.beginPath(); c.arc(x + w / 2, 100, 6, 0, 7); c.fill() } c.restore() })
  { const x = 398; c.fillStyle = glow ? '#FFC45C' : '#FFDB8C'; c.fillRect(x, 34, 100, 84); c.strokeStyle = glow ? '#000' : '#6B4030'; c.lineWidth = 8; c.strokeRect(x, 34, 100, 84); c.lineWidth = 5; c.beginPath(); c.moveTo(x + 50, 34); c.lineTo(x + 50, 118); c.moveTo(x, 76); c.lineTo(x + 100, 76); c.stroke() }
})
const glowTex = () => paint('glow', 64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) })
export const shadowTex = () => paint('blob', 64, 64, c => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(18,34,74,.62)'); g.addColorStop(0.6, 'rgba(18,34,74,.34)'); g.addColorStop(1, 'rgba(18,34,74,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) })

const LAMPS = WALLS.filter(o => o.k === 'lamp').map(o => [o.x, o.y] as [number, number])
const EDGE_LAMPS: [number, number][] = [[1560, 250], [1840, 250], [700, 2505], [1450, 2505], [1950, 2505], [2700, 2505], [100, 1750], [3300, 1750]]
const ALL_LAMPS = [...LAMPS, ...EDGE_LAMPS]
/** Night on the snow: trodden paths, warm pools under every lamp and window, blue shade where walls meet the ground. */
const ground = (px: number) => {
  const O = 420, W = CITY.w + O * 2, H = CITY.h + O * 2, k = px / W, cv = document.createElement('canvas'); cv.width = px; cv.height = Math.round(H * k); const c = cv.getContext('2d')!
  c.scale(k, k); c.translate(O, O); c.fillStyle = '#8FB0DA'; c.fillRect(-O, -O, W, H)
  for (let i = 0; i < 240; i++) { const x = -O + W * ((i * 0.618) % 1), y = -O + H * ((i * 0.377 + 0.13) % 1), r = 90 + 190 * ((i * 0.271) % 1), g = c.createRadialGradient(x, y, 0, x, y, r), on = i % 3; g.addColorStop(0, on ? 'rgba(178,205,240,.34)' : 'rgba(104,140,194,.3)'); g.addColorStop(1, 'rgba(140,175,218,0)'); c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1, 0.55); c.translate(-x, -y); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore() }
  // the plaza: a ring of old bricks showing through the snow
  c.save(); c.translate(PLAZA.x, PLAZA.y); for (let ring = 0; ring < 5; ring++) { const r = 190 + ring * 60, n = Math.round(r / 11); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + ring * 0.2; if (noise(Math.cos(a) * 2 + ring, Math.sin(a) * 2, 1) < -0.32) continue; c.save(); c.rotate(a); c.fillStyle = ['#B99A8E', '#C6A898', '#AD8F88'][(i + ring) % 3]; c.globalAlpha = 0.42; c.beginPath(); c.roundRect(r, -r * 0.022 * Math.PI, 50, (Math.PI * 2 * r) / n - 7, 9); c.fill(); c.restore() } } c.restore()
  // trodden ways
  const ways: [[number, number][], number][] = [], way = (pts: [number, number][], w: number) => { ways.push([pts, w]) }
  const M = CITY.w; way([[1700, 1250], [1700, 1600], [1700, 1860], [1700, 2100], [1500, 2250], [1100, 2200], [700, 2230], [250, 2250]], 120); way([[1700, 2100], [1900, 2250], [2300, 2230], [2750, 2230], [3150, 2250]], 120); way([[1700, 1250], [1700, 850], [1700, 450]], 120)
  for (const f of [(x: number) => x, (x: number) => M - x]) { way([[f(1700), 1250], [f(1250), 1330], [f(700), 1300], [f(450), 1380], [f(150), 1300]], 115); way([[f(1500), 900], [f(1000), 850], [f(400), 850], [f(170), 850]], 100); way([[f(815), 830], [f(815), 640], [f(815), 400]], 90); way([[f(150), 380], [f(800), 390], [f(1700), 440]], 100); way([[f(650), 1350], [f(650), 1650], [f(650), 1860], [f(650), 2200]], 110) }
  // all edges first, then all middles, so crossings melt into each other
  for (const [dw, s, dash] of [[34, 'rgba(112,142,192,1)', 0], [4, 'rgba(176,196,226,1)', 0], [-34, 'rgba(196,209,230,1)', 0], [-62, 'rgba(160,184,218,.8)', 1], [-88, 'rgba(196,209,230,1)', 0]] as const) { c.strokeStyle = s; c.lineCap = c.lineJoin = 'round'; for (const [pts, w] of ways) { c.lineWidth = Math.max(4, w + dw); c.setLineDash(dash ? [9, 34] : []); c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(...pts[pts.length - 1]); c.stroke() } } c.setLineDash([])
  // frozen stream
  { const y = (x: number, e: number) => STREAM.y + e * (STREAM.h / 2 - 6) + Math.sin(x * 0.011 + e) * 7; c.beginPath(); c.moveTo(-O, y(-O, -1)); for (let x = -O; x <= M + O; x += 40) c.lineTo(x, y(x, -1)); for (let x = M + O; x >= -O; x -= 40) c.lineTo(x, y(x, 1)); c.closePath(); const g = c.createLinearGradient(0, STREAM.y - 70, 0, STREAM.y + 70); g.addColorStop(0, '#5F92C6'); g.addColorStop(0.5, '#93C4E6'); g.addColorStop(1, '#6FA3D2'); c.fillStyle = g; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(235,248,255,.7)'; c.lineWidth = 4; for (let i = 0; i < 60; i++) { const x = -O + i * 75, q = STREAM.y - 50 + ((i * 37) % 100); c.beginPath(); c.moveTo(x, q); c.lineTo(x + 46, q - 9); c.lineTo(x + 80, q + 6); c.stroke() } c.restore() }
  // shade at the foot of everything
  c.fillStyle = 'rgba(40,66,124,.34)'; for (const o of WALLS) { if (o.k === 'stream') continue; c.beginPath(); if (o.t === 'c') c.ellipse(o.x + 10, o.y + 12, o.r * 1.35, o.r * 1.15, 0, 0, 7); else c.roundRect(o.x - o.w / 2 - 16, o.y - o.h / 2 - 8, o.w + 44, o.h + 34, 26); c.filter = 'none'; c.fill() }
  // night deepens away from the lamps, and every lamp warms its own patch
  c.fillStyle = 'rgba(52,72,140,.26)'; c.fillRect(-O, -O, W, H)
  const pool = (x: number, y: number, r: number, a = 0.8) => { for (const [op, k, col] of [['source-over', 0.62, '255,190,112'], ['screen', 0.3, '255,170,80']] as const) { c.globalCompositeOperation = op; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a * k})`); g.addColorStop(0.5, `rgba(${col},${a * k * 0.38})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2) } }
  ALL_LAMPS.forEach(([x, y]) => pool(x, y + 20, 290)); pool(PLAZA.x, PLAZA.y + 60, 560, 0.7); WALLS.forEach(o => { if (o.k === 'house' && o.t === 'r') pool(o.x, o.y + o.h / 2 + 30, 240, 0.7); if (o.k === 'stall') pool(o.x, o.y + 80, 210, 0.75) }); for (let x = 180; x < M; x += 330) pool(x, 260, 210, 0.55)
  c.globalCompositeOperation = 'source-over'
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t, fog: true })); m.position.set(CITY.w / 2, 0, CITY.h / 2); return m
}

export type Mats = { solid: T.MeshLambertMaterial; lit: T.MeshBasicMaterial }
const house = (o: { x: number; y: number; w: number; h: number }, H: number, i: number, front = true) => {
  const g = new T.Group(), p = new Pile(), lit = new Pile(), d = o.h - 26, zf = o.h / 2 - 26, bw = o.w * 0.76, bh = H * 0.36, by = H * 0.7
  p.put(cube(o.w, H, d, 8), BRICK[i % 3], 0, H / 2, -13); p.put(cube(o.w + 10, 14, d + 10, 5), '#DDA97C', 0, H * 0.46, -13); p.put(cube(o.w + 14, 18, d + 14, 6), '#E0AE82', 0, H - 6, -13)
  for (let n = 0; n < 18; n++) p.put(cube(30, 9, 4, 2), n % 2 ? '#A9683F' : '#B57648', (((n * 73) % 100) / 100 - 0.5) * (o.w - 50), 14 + ((n * 41) % 100) / 100 * (H * 0.9), zf + 1)
  // roof snow, thick and uneven
  const roof = keep(`roof${Math.round(o.w)}x${Math.round(d)}`, () => smooth(mold(new T.BoxGeometry(o.w + 26, 34, d + 26, 12, 2, 7), q => { q.y += q.y > 0 ? 7 * noise(q.x * 0.017, q.z * 0.02, i) : -9 * Math.max(0, noise(q.x * 0.05 + 9, q.z * 0.05, i)) * 1.4; q.x *= q.y > 0 ? 0.985 : 1 }))); p.put(roof, SNOW, 0, H + 14, -13); p.put(cube(46, 40, 40, 5), '#B9774C', o.w * 0.3 * (i % 2 ? 1 : -1), H + 40, -d * 0.2, { top: SNOW })
  p.put(cube(bw, bh, 26, 4), WOOD, 0, by, zf + 13); p.put(cube(bw + 14, 11, 34, 4), WOOD2, 0, by + bh / 2 + 2, zf + 14); p.put(keep(`bs${Math.round(bw)}`, () => smooth(mold(new T.BoxGeometry(bw + 18, 20, 40, 9, 1, 2), q => { q.y += q.y > 0 ? 4 * noise(q.x * 0.03, 1, i) : -6 * Math.max(0, noise(q.x * 0.07, 4, i)) }))), SNOW, 0, by + bh / 2 + 15, zf + 13)
  for (let n = 0; n < 5; n++) p.put(cube(10, 24, 16, 3), WOOD2, (n / 4 - 0.5) * (bw - 24), by - bh / 2 - 12, zf + 8)
  g.add(p.mesh(solid())); if (lit.l.length) g.add(lit.mesh(lights()))
  const face = (tex: (g: boolean) => T.Texture, w: number, h: number, x: number, y: number, z: number, u0 = 0, u1 = 1) => { const q = new T.PlaneGeometry(w, h), uv = q.attributes.uv; for (let n = 0; n < uv.count; n++) uv.setX(n, u0 + (u1 - u0) * uv.getX(n)); q.translate(x, y, z); return [tex, q] as const }
  const parts = [face(bayTex, bw - 6, bh - 4, 0, by, zf + 26.6)], doors = [face(doorTex, H * 0.24, H * 0.36, -o.w * 0.24, H * 0.18, zf + 1.6, ((i % 3) * 128 + 8) / 512, ((i % 3) * 128 + 108) / 512), face(doorTex, H * 0.24, H * 0.31, o.w * 0.17, H * 0.23, zf + 1.6, 392 / 512, 504 / 512)]
  void front; for (const l of [parts, doors]) g.add(new T.Mesh(mergeGeometries(l.map(q => q[1]))!, facade(l[0][0] === bayTex ? 'bay' : 'door')))
  g.position.set(o.x, 0, o.y); return g
}
let SOLID: T.MeshLambertMaterial | null = null, LIT: T.MeshBasicMaterial | null = null; const FAC = new Map<string, T.MeshLambertMaterial>()
const solid = () => (SOLID ??= new T.MeshLambertMaterial({ vertexColors: true })), lights = () => (LIT ??= new T.MeshBasicMaterial({ vertexColors: true, fog: true }))
const facade = (k: 'bay' | 'door') => { let m = FAC.get(k); if (!m) { const f = k === 'bay' ? bayTex : doorTex; m = new T.MeshLambertMaterial({ map: f(false), emissiveMap: f(true), emissive: '#ffffff', emissiveIntensity: 0.95 }); FAC.set(k, m) } return m }

const palmGeo = () => { const p = new Pile(), H = 235; p.put(loft([[0, 0, 0], [7, H * 0.4, 0], [0, H * 0.8, 3], [-4, H, 0]], [19, 14, 12, 14], 12, 8), '#8A6A4C'); for (let i = 0; i < 9; i++) p.put(cyl(15.5 - i * 0.35, 17.5 - i * 0.35, 6, 8), '#6F5239', 3, 16 + i * 24, 0); p.put(lump, SNOW, 0, 0, 0, { s: [46, 26, 40] })
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.2, L = i % 2 ? 108 : 92, f = new T.PlaneGeometry(40, L, 4, 7); f.rotateX(-Math.PI / 2); mold(f, q => { const t = (L / 2 - q.z) / L; q.z = -t * L; q.x *= Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)) * 1.05; q.y = 34 * Math.sin(t * 2.1) - 88 * t * t - Math.abs(q.x) * 0.55 }); const b = f.toNonIndexed(), back = b.clone(), P = back.attributes.position; for (let n = 0; n < P.count; n += 3) { const x = [P.getX(n + 1), P.getY(n + 1), P.getZ(n + 1)]; P.setXYZ(n + 1, P.getX(n + 2), P.getY(n + 2), P.getZ(n + 2)); P.setXYZ(n + 2, x[0], x[1], x[2]) } back.computeVertexNormals(); b.computeVertexNormals(); p.put(b, i % 2 ? '#3D7A5E' : '#2F6A54', -4, H, 0, { ry: a, top: i % 2 ? '#CFE3F4' : '#4C8D6C' }); p.put(back, '#2B5C4A', -4, H, 0, { ry: a }) }
  p.put(lump, SNOW, -4, H + 4, 0, { s: [24, 17, 24] }); return p.geo() }
const lampGeo = () => { const p = new Pile(); p.put(cyl(6, 8, 112, 8), '#1E4744', 0, 56, 0); p.put(cyl(15, 19, 12, 8), '#1E4744', 0, 6, 0); p.put(cyl(21, 13, 6, 6), '#1E4744', 0, 113, 0); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.put(cyl(1.6, 1.6, 38, 4), '#1E4744', Math.cos(a) * 17, 134, Math.sin(a) * 17) } p.put(cyl(2, 25, 14, 6), '#1E4744', 0, 159, 0); p.put(lump, SNOW, 0, 160, 0, { s: [25, 14, 25] }); p.put(lump, SNOW, 0, 0, 0, { s: [32, 12, 28] }); for (const s of [-1, 1]) p.put(cube(26, 19, 9, 5), '#CF3F45', s * 15, 88, 9, { rz: s * 0.35 }); p.put(cube(12, 13, 12, 4), '#A92E38', 0, 88, 11); return p.geo() }
const gift = (p: Pile, x: number, z: number, s: number, c: string, r: string, ry = 0) => { p.put(cube(44, 36, 44, 4), c, x, 18 * s, z, { s, ry }); p.put(cube(46, 37.5, 9, 2), r, x, 18 * s, z, { s, ry }); p.put(cube(9, 37.5, 46, 2), r, x, 18 * s, z, { s, ry }); p.put(cube(20, 9, 8, 3), r, x - 7 * s, 41 * s, z, { s, ry: ry + 0.5, rz: 0.5 }); p.put(cube(20, 9, 8, 3), r, x + 7 * s, 41 * s, z, { s, ry: ry + 0.5, rz: -0.5 }) }
const stall = (p: Pile, l: Pile, o: Extract<Wall, { t: 'r' }>, n: number) => {
  const c = [['#C93F42', '#FFF3E0'], ['#1F6F78', '#FFF3E0'], ['#E2A53A', '#FFF3E0'], ['#7C3F63', '#FFE7D0']][n % 4], w = o.w, d = o.h
  p.put(cube(w - 8, 52, d * 0.5, 5), WOOD2, o.x, 26, o.y + d * 0.2); p.put(cube(w, 9, d * 0.6, 4), '#A06A48', o.x, 55, o.y + d * 0.2, { top: '#D7E6F7' }); for (let i = 0; i < 6; i++) p.put(cube(5, 46, 3, 1), WOOD, o.x + (i / 5 - 0.5) * (w - 30), 26, o.y + d * 0.45 + 1)
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.put(cyl(4.5, 4.5, b > 0 ? 132 : 150, 6), WOOD, o.x + a * (w / 2 - 7), b > 0 ? 66 : 75, o.y + b * (d / 2 - 7))
  const k = Math.round(w / 24); for (let i = 0; i < k; i++) { p.put(cube(w / k + 0.6, 6, d + 26, 2), c[i % 2], o.x + ((i + 0.5) / k - 0.5) * w, 143, o.y + 2, { rx: 0.19 }); p.put(cyl(w / k / 2, w / k / 2, 5, 10), c[i % 2], o.x + ((i + 0.5) / k - 0.5) * w, 127, o.y + d / 2 + 14, { rx: Math.PI / 2 }) }
  p.put(lump, SNOW, o.x - w * 0.16, 152, o.y - 14, { s: [w * 0.34, 15, d * 0.4] }); p.put(lump, SNOW, o.x + w * 0.24, 149, o.y - 6, { s: [w * 0.24, 12, d * 0.34] })
  for (let i = 0; i < 4; i++) { const x = o.x + (i / 3 - 0.5) * (w - 56), z = o.y + d * 0.2; if ((n + i) % 3 === 0) gift(p, x, z, 0.001, '#fff', '#fff'); p.put((n + i) % 2 ? lump : cube(24, 22, 24, 4), ['#E05B52', '#F1B94C', '#3F9A78', '#5BB2D8', '#F3E2C8'][(n * 2 + i) % 5], x, 60 + ((n + i) % 2 ? 0 : 10), z, { s: (n + i) % 2 ? [14, 20, 14] : 1, ry: i }) }
  for (let i = 0; i < 5; i++) l.put(cyl(4, 5, 9, 8), ['#FFD37A', '#FF9E80', '#FFE7A8'][i % 3], o.x + (i / 4 - 0.5) * (w - 24), 116, o.y + d / 2 + 6)
}

export type TownParts = { root: T.Group; houses: { g: T.Group; o: { x: number; y: number; w: number; h: number }; H: number; a: number }[]; glow: T.Points; twinkle: (t: number) => void }
export const buildTown = (tier: 0 | 1 | 2, treeArt: { c: HTMLCanvasElement; w: number; h: number; foot: number } | null, tilt: number): TownParts => {
  const root = new T.Group(), p = new Pile(), l = new Pile(), houses: TownParts['houses'] = [], glows: [number, number, number, string, number][] = []
  root.add(ground(tier ? 2560 : 1536))
  let hn = 0, sn = 0
  for (const o of WALLS) switch (o.k) {
    case 'house': if (o.t === 'r') { const H = o.w > 300 ? 270 : 225, g = house(o, H, hn++); houses.push({ g, o, H, a: 1 }); root.add(g); glows.push([o.x, H * 0.66, o.y + o.h / 2 + 20, '#FFB45E', 330]) } break
    case 'stall': if (o.t === 'r') { stall(p, l, o, sn++); glows.push([o.x, 108, o.y + o.h / 2 + 12, '#FFB45E', 230]) } break
    case 'fort': if (o.t === 'c') { const n = 11; for (let row = 0; row < 3; row++) for (let i = 0; i < n; i++) { const a = ((i + (row % 2) / 2) / n) * Math.PI * 2; p.put(cube(32, 24, 24, 7), row % 2 ? '#DCE9FA' : '#F3F8FF', o.x + Math.cos(a) * (o.r - 14), 13 + row * 23, o.y + Math.sin(a) * (o.r - 14), { ry: -a + Math.PI / 2 }) } p.put(lump, '#EAF3FF', o.x, 40, o.y, { s: [o.r - 14, 34, o.r - 14] }); p.put(cyl(2.6, 2.6, 96, 6), WOOD2, o.x, 104, o.y); p.put(cube(44, 27, 3, 1), o.x < PLAZA.x ? '#C93F42' : '#1F6F78', o.x + 23, 138, o.y, { rz: 0.06 }) } break
    case 'mound': if (o.t === 'c') { p.put(lump, '#EFF6FF', o.x, 0, o.y, { s: [o.r, 62, o.r * 0.94] }); p.put(lump, SNOW, o.x + 18, 0, o.y + 16, { s: [o.r * 0.6, 38, o.r * 0.55] }) } break
    case 'gift': if (o.t === 'c') { gift(p, o.x - 16, o.y - 8, 1.15, '#C93F42', '#FFE2A0', 0.3); gift(p, o.x + 22, o.y + 8, 0.9, '#1F6F78', '#FFF3E0', -0.4); gift(p, o.x - 6, o.y + 24, 0.62, '#E2A53A', '#C93F42', 0.8) } break
    case 'fountain': if (o.t === 'c') { const ice = '#BFE2F7'; p.put(keep('ft', () => lathe([[0, 0], [92, 0], [92, 30], [80, 34], [78, 14], [0, 14]], 28, false)), '#A8B7CC', o.x, 0, o.y, { top: SNOW }); p.put(keep('fi', () => new T.CylinderGeometry(79, 79, 3, 28)), '#8FC6E8', o.x, 18, o.y); p.put(cyl(11, 17, 70, 10), '#A8B7CC', o.x, 48, o.y); p.put(keep('fb', () => lathe([[0, 0], [14, 0], [48, 16], [50, 22], [0, 20]], 24, false)), '#A8B7CC', o.x, 78, o.y, { top: SNOW }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.put(keep('ic', () => new T.ConeGeometry(6, 46, 6).rotateX(Math.PI)), ice, o.x + Math.cos(a) * 46, 76, o.y + Math.sin(a) * 46) } p.put(lump, ice, o.x, 98, o.y, { s: [15, 36, 15] }) } break
  }
  // banks of the stream, broken where people cross
  for (const e of [-1, 1]) for (let x = -380; x < CITY.w + 380; x += 58) { if ([...FORDS.map(f => [f, FORD_W / 2 - 6]), [BRIDGE.x, BRIDGE.w / 2 + 6]].some(([c, w]) => Math.abs(x - c) < w)) continue; const q = noise(x * 0.02, e, 2); p.put(pebble, '#E6F0FD', x, 0, STREAM.y + e * (STREAM.h / 2 - 4) + q * 6, { s: [44, 20 + q * 7, 21] }) }
  // the little bridge
  { const w = BRIDGE.w, L = STREAM.h + 130, n = 13; for (let i = 0; i < n; i++) { const v = (i + 0.5) / n - 0.5; p.put(cube(w, 9, L / n - 2, 2), i % 2 ? '#8A5A3C' : '#9A6846', BRIDGE.x, 30 * Math.cos(v * Math.PI) - 3, STREAM.y + v * L, { rx: 30 * Math.PI / L * Math.sin(v * Math.PI), top: i % 3 ? '#A8765A' : '#B98B70' }) }
    for (const s of [-1, 1]) { p.put(loft([[0, 34, -L / 2], [0, 66, 0], [0, 34, L / 2]], 6, 14, 6), WOOD2, BRIDGE.x + s * (w / 2 - 4), 6, STREAM.y); p.put(loft([[0, 34, -L / 2], [0, 66, 0], [0, 34, L / 2]], 7, 14, 6), SNOW, BRIDGE.x + s * (w / 2 - 4), 12, STREAM.y); for (let i = 0; i <= 6; i++) { const v = i / 6 - 0.5; p.put(cyl(5, 5, 48, 6), WOOD, BRIDGE.x + s * (w / 2 - 4), 30 * Math.cos(v * Math.PI) + 14, STREAM.y + v * L) } glows.push([BRIDGE.x + s * (w / 2 - 4), 62, STREAM.y + L / 2, '#FFC56E', 90]); l.put(cyl(7, 9, 15, 8), '#FFD37A', BRIDGE.x + s * (w / 2 - 4), 60, STREAM.y + L / 2) } }
  // the north row: a street of houses closing the view, with the old clock tower in the middle
  { let x = -330, i = 1; while (x < CITY.w + 300) { const w = [300, 260, 330, 280][i % 4], H = [330, 285, 360, 310][(i * 3) % 4]; if (Math.abs(x + w / 2 - PLAZA.x) > w / 2 + 95) root.add(house({ x: x + w / 2, y: 130, w: w - 6, h: 200 }, H, i)); else if (x < PLAZA.x) { x = PLAZA.x + 105; i++; continue } x += w; i++ }
    const X = PLAZA.x, Z = 110; p.put(cube(150, 250, 130, 8), '#C08050', X, 125, Z); p.put(cube(166, 18, 146, 6), '#E0AE82', X, 250, Z, { top: SNOW }); p.put(cube(112, 190, 104, 8), '#CB8D60', X, 350, Z); p.put(cube(128, 16, 120, 6), '#E0AE82', X, 446, Z, { top: SNOW }); p.put(cyl(38, 50, 60, 8), '#CB8D60', X, 480, Z); p.put(keep('dm', () => lathe([[46, 0], [44, 22], [26, 46], [6, 62], [0, 70]], 16)), '#2D7F86', X, 508, Z); p.put(lump, SNOW, X, 548, Z, { s: [30, 22, 30] }); p.put(cyl(37, 37, 8, 28), WOOD, X, 372, Z + 53, { rx: Math.PI / 2 }); l.put(cyl(31, 31, 8, 28), '#FFE9B0', X, 372, Z + 56, { rx: Math.PI / 2 }); p.put(cube(4, 25, 3, 1), WOOD, X, 382, Z + 62); p.put(cube(4, 18, 3, 1), WOOD, X + 8, 370, Z + 62, { rz: 1.3 }); glows.push([X, 372, Z + 74, '#FFD98A', 230]); for (const q of [-28, 28]) l.put(cube(20, 46, 4, 6), '#FFC862', X + q, 150, Z + 65) }
  // east, west and south edges: snow banks you can see over
  for (let y = 210; y < 2700; y += 92) for (const s of [0, 1]) p.put(pebble, y % 184 ? '#DCE8FA' : SNOW, s ? CITY.w - 18 + noise(y, 1, 1) * 9 : 18 + noise(y, 2, 1) * 9, 0, y, { s: [58, 46 + noise(y * 0.1, s, 3) * 12, 62] })
  for (let x = -100; x < CITY.w + 160; x += 96) { p.put(pebble, x % 192 ? '#DCE8FA' : SNOW, x, 0, CITY.y1 + 52, { s: [66, 34 + noise(x * 0.1, 2, 3) * 8, 42] }) }
  { const X = PLAZA.x, Z = PLAZA.y; p.put(lump, '#EAF3FF', X, 0, Z, { s: [122, 34, 106] }); gift(p, X - 84, Z + 58, 0.85, '#7C3F63', '#FFE2A0', 0.4); gift(p, X + 78, Z + 62, 1, '#1F6F78', '#FFF3E0', -0.3); gift(p, X + 28, Z + 88, 0.7, '#C93F42', '#FFE2A0', 0.2) }
  root.add(p.mesh(solid()))
  const inst = (g: T.BufferGeometry, m: T.Material, at: [number, number, number, number][]) => { const q = new T.InstancedMesh(g, m, at.length), o = new T.Object3D(); at.forEach(([x, z, s, r], i) => { o.position.set(x, 0, z); o.scale.setScalar(s); o.rotation.y = r; o.updateMatrix(); q.setMatrixAt(i, o.matrix) }); q.frustumCulled = false; root.add(q); return q }
  const grove = WALLS.filter(o => o.k === 'palm').map((o, i): [number, number, number, number] => [o.x, o.y, 0.94 + (i % 3) * 0.09, i * 1.7]), rimP: [number, number, number, number][] = [[-70, 420, 1.2, 1], [-90, 900, 1.05, 2], [-60, 1420, 1.25, 3], [-110, 2100, 1.1, 4], [3480, 520, 1.15, 5], [3500, 1050, 1.25, 6], [3470, 1500, 1.05, 7], [3510, 2250, 1.2, 8]]
  inst(palmGeo(), solid(), [...grove, ...rimP]); inst(lampGeo(), solid(), ALL_LAMPS.map(([x, y]) => [x, y, 1, 0]))
  { const g = new T.InstancedMesh(cyl(15, 12, 38, 6), new T.MeshBasicMaterial({ color: '#FFD27A' }), ALL_LAMPS.length), o = new T.Object3D(); ALL_LAMPS.forEach(([x, y], i) => { o.position.set(x, 134, y); o.updateMatrix(); g.setMatrixAt(i, o.matrix); glows.push([x, 134, y, '#FFB860', 300]) }); g.frustumCulled = false; root.add(g) }
  // strings of bulbs over the square and the alleys
  const bulbs: [number, number, number, string, number][] = [], wire: number[] = [], string = (a: [number, number, number], b: [number, number, number], sag: number) => { const n = Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / 46); let P: number[] | null = null; for (let i = 0; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; if (P) wire.push(...P, ...q); P = q; if (i && i < n) { const c = ['#FFC14D', '#FF6B61', '#5CB8E4', '#5FC98F'][(i + bulbs.length) % 4]; l.put(keep('bulb', () => new T.IcosahedronGeometry(6, 1)), c, q[0], q[1] - 7, q[2]); bulbs.push([q[0], q[1] - 7, q[2], c, 62]) } } }
  const A = LAMPS.filter(q => Math.abs(q[0] - 1700) < 420 && q[1] > 800 && q[1] < 1750); for (let i = 0; i < A.length; i++) string([A[i][0], 158, A[i][1]], [1700, 470, PLAZA.y], 70)
  for (const s of [1, -1]) { const f = (x: number) => (s > 0 ? x : CITY.w - x); string([f(740), 250, 700], [f(890), 250, 700], 26); string([f(740), 235, 600], [f(890), 235, 600], 26) }
  root.add(l.mesh(lights())); { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(wire, 3)); root.add(new T.LineSegments(g, new T.LineBasicMaterial({ color: '#2A3A55' }))) }
  const G = [...glows, ...bulbs], gg = new T.BufferGeometry(), gc = new Float32Array(G.length * 3), gs = new Float32Array(G.length); gg.setAttribute('position', new T.Float32BufferAttribute(G.flatMap(q => [q[0], q[1], q[2]]), 3)); G.forEach((q, i) => { const c = new T.Color(q[3]); gc.set([c.r, c.g, c.b], i * 3); gs[i] = q[4] }); gg.setAttribute('color', new T.BufferAttribute(gc, 3)); gg.setAttribute('size', new T.BufferAttribute(gs, 1))
  const gm = new T.ShaderMaterial({ uniforms: { map: { value: glowTex() }, k: { value: 1 }, t: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute float size; attribute vec3 color; uniform float k; uniform float t; varying vec3 c; varying float a; void main(){ c=color; a = size < 80. ? .55+.45*sin(t*2.6+position.x*.7+position.z) : .92+.08*sin(t*3.+position.x); vec4 p = modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize = min(size*k/-p.z, 420.); }', fragmentShader: 'uniform sampler2D map; varying vec3 c; varying float a; void main(){ gl_FragColor = vec4(c, texture2D(map, gl_PointCoord).a*.62*a); }' })
  const glow = new T.Points(gg, gm); glow.frustumCulled = false; glow.renderOrder = 5; root.add(glow)
  // the room's own tree, exactly as the friends dressed it
  if (treeArt) { const t = new T.CanvasTexture(treeArt.c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const h = 560, w = (h * treeArt.w) / treeArt.h, q = new T.Mesh(new T.PlaneGeometry(w, h).translate(0, h * (0.5 - treeArt.foot), 0), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.35 })); q.position.set(PLAZA.x, 16, PLAZA.y + 6); q.rotation.x = -tilt * 0.42; q.renderOrder = 1; root.add(q) }
  return { root, houses, glow, twinkle: t => { gm.uniforms.t.value = t } }
}
export const freeTown = (r: T.Object3D) => r.traverse(o => { const m = o as T.Mesh; if (m.geometry && ![...geo.values()].includes(m.geometry)) m.geometry.dispose(); if ((o as T.InstancedMesh).isInstancedMesh) (o as T.InstancedMesh).dispose() })
export { D as RAD }
