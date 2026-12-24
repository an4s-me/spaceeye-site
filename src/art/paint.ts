/**
 * Paper-gouache painter. Every asset goes through `P`, so the light always comes from the upper left,
 * shadows always lean toward cold blue and highlights toward warm cream. That one rule keeps 100+ assets in one world.
 */
export const COAL = '#26323E'
export const SNOW = '#F7FBFC'
export const ICE = '#BCE6F5'
export const WOOD = '#8C5B3E'
export const GOLD = '#F0B94A'
export const CRAN = '#C93F42'
export const PINE = '#2A6B5C'
export const CREAM = '#FFF7E8'

const h2 = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
export const mix = (a: string, b: string, t: number) => {
  const A = h2(a), B = h2(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
export const dk = (c: string, t = 0.34) => mix(c, '#1B3355', t)
export const lt = (c: string, t = 0.42) => mix(c, '#FFF6E2', t)

/** Shade and light that keep their colour: darker means deeper and a touch cooler, lighter means warmer, never grey. */
const hsl = (c: string): [number, number, number] => { const [r, g, b] = h2(c).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [0, 0, l]; const q = l > 0.5 ? d / (2 - M - m) : d / (M + m), h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, q, l] }
const hex = (h: number, s: number, l: number) => { const a = s * Math.min(l, 1 - l), k = (q: number) => { const t = (q + h / 30 + 12) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(t - 3, 9 - t, 1)))).toString(16).padStart(2, '0') }; return '#' + k(0) + k(8) + k(4) }
const deepC = new Map<string, string>()
export const deep = (c: string) => { let v = deepC.get(c); if (!v) { const [h, s, l] = hsl(c); v = s < 0.12 ? dk(c, 0.42) : l > 0.84 ? mix(c, '#8A6470', 0.5) : hex((h + (h < 70 || h > 330 ? -13 : 9) + 360) % 360, Math.min(1, s * 1.08 + 0.04), l * 0.56); deepC.set(c, v) } return v }
const warmC = new Map<string, string>()
export const warm = (c: string) => { let v = warmC.get(c); if (!v) { const [h, s, l] = hsl(c); v = s < 0.12 ? lt(c, 0.6) : hex((h + (h < 50 ? 9 : h > 330 ? 6 : -9) + 360) % 360, Math.min(1, s * 1.05), Math.min(0.9, l + (1 - l) * 0.42)); warmC.set(c, v) } return v }

let n = 0
export const uid = () => 'k_' + (n++).toString(36)
const f = (v: number) => Math.round(v * 10) / 10

/** Deterministic random stream. */
export const rnd = (seed: number) => {
  let a = (seed * 2654435761) >>> 0 || 1
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Pt = [number, number]
/** Smooth path through points (Catmull-Rom). */
export const sm = (p: Pt[], closed = true, k = 0.17) => {
  const N = p.length
  const at = (i: number) => (closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))])
  let d = `M${f(p[0][0])} ${f(p[0][1])}`
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2)
    d += `C${f(b[0] + (c[0] - a[0]) * k)} ${f(b[1] + (c[1] - a[1]) * k)} ${f(c[0] - (e[0] - b[0]) * k)} ${f(c[1] - (e[1] - b[1]) * k)} ${f(c[0])} ${f(c[1])}`
  }
  return d + (closed ? 'Z' : '')
}
/** Hand-cut circle/ellipse: slightly irregular on purpose. */
export const circ = (cx: number, cy: number, rx: number, ry = rx, seed = 1, j = 0.018) => {
  const r = rnd(seed + 7), p: Pt[] = []
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, q = 1 + (r() - 0.5) * 2 * j
    p.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q])
  }
  return sm(p)
}
export const rr = (x: number, y: number, w: number, h: number, r = 6) => {
  r = Math.min(r, w / 2, h / 2)
  return `M${f(x + r)} ${f(y)}h${f(w - 2 * r)}q${f(r)} 0 ${f(r)} ${f(r)}v${f(h - 2 * r)}q0 ${f(r)} ${f(-r)} ${f(r)}h${f(-(w - 2 * r))}q${f(-r)} 0 ${f(-r)} ${f(-r)}v${f(-(h - 2 * r))}q0 ${f(-r)} ${f(r)} ${f(-r)}Z`
}
export const poly = (p: Pt[]) => 'M' + p.map(q => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z'

export type PO = { sh?: number; hi?: number; in?: string; dark?: string; light?: string; so?: number; ho?: number; vol?: number; cast?: number; flat?: boolean }
/**
 * Soft-toy volume. One outline, defined once and re-used: base colour, details, a rounded light-to-shade falloff,
 * a feathered core shadow at the lower right, a thin bounce light on its edge and a soft key light at the upper left.
 * Feathering is stacked strokes, not filters, so it prints the same in every browser and in the PNG.
 */
export const P = (d: string, fill: string, o: PO = {}) => {
  const id = uid(), sh = o.sh ?? 7, hi = o.hi ?? 3.5, so = o.so ?? 0.5, ho = o.ho ?? 0.75, dark = o.dark ?? deep(fill), light = o.light ?? warm(fill)
  const u = (w: number, k: number, c: string, op: number) => `<use href="#${id}" fill="none" stroke="${c}" stroke-width="${f(w * 2)}" opacity="${Math.round(op * 100) / 100}" transform="translate(${f(k * 0.62 * w)} ${f(k * 0.78 * w)})"/>`
  const cast = o.cast ? `<g fill="none" stroke="#1B3355" stroke-linejoin="round" transform="translate(${f(o.cast * 0.45)} ${f(o.cast)})"><path d="${d}" fill="#1B3355" opacity=".1" stroke-width="${f(o.cast * 1.3)}"/><path d="${d}" fill="#1B3355" opacity=".1" stroke-width="${f(o.cast * 0.5)}"/></g>` : ''
  return `${cast}<clipPath id="c${id}"><path id="${id}" d="${d}"/></clipPath><use href="#${id}" fill="${fill}"/><g clip-path="url(#c${id})">${o.in ?? ''}` +
    (sh || hi ? `<use href="#${id}" fill="url(#vo)" opacity="${o.vol ?? 0.9}"/>` : '') +
    (sh ? u(sh * 1.7, -1, dark, so * 0.42) + u(sh * 1.15, -1, dark, so * 0.5) + u(sh * 0.62, -1, dark, so * 0.56) + (sh > 3 && !o.flat ? u(Math.max(0.9, sh * 0.16), -1, light, 0.5) : '') : '') +
    (hi ? u(hi * 1.7, 1, light, ho * 0.3) + u(hi * 0.75, 1, light, ho * 0.6) : '') + `</g>`
}
export const C = (cx: number, cy: number, rx: number, ry: number, fill: string, o: PO & { seed?: number } = {}) => P(circ(cx, cy, rx, ry, o.seed ?? 1), fill, o)
export const R = (x: number, y: number, w: number, h: number, r: number, fill: string, o: PO = {}) => P(rr(x, y, w, h, r), fill, o)
export const D = (d: string, fill: string, op = 1) => `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`
export const L = (d: string, stroke: string, w: number, op = 1, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ''}${extra}/>`
export const O = (cx: number, cy: number, r: number, fill: string, op = 1) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`
export const E = (cx: number, cy: number, rx: number, ry: number, fill: string, op = 1) =>
  `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`
export const G = (inner: string, t: string, attr = '') => `<g transform="${t}"${attr ? ' ' + attr : ''}>${inner}</g>`
export const at = (x: number, y: number, s = 1, r = 0) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ''}${s !== 1 ? ` scale(${Math.round(s * 1000) / 1000})` : ''}`

/** Dry-brush strokes scattered in a box. */
export const brush = (seed: number, x: number, y: number, w: number, h: number, color: string, count: number, len = 26, sw = 3, op = 0.3, ang = -0.35) => {
  const r = rnd(seed)
  let d = ''
  for (let i = 0; i < count; i++) {
    const px = x + r() * w, py = y + r() * h, a = ang + (r() - 0.5) * 0.5, l = len * (0.5 + r())
    d += `M${f(px)} ${f(py)}q${f(Math.cos(a) * l * 0.5)} ${f(Math.sin(a) * l * 0.5 - l * 0.08)} ${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}`
  }
  return L(d, color, sw, op)
}
export const specks = (seed: number, x: number, y: number, w: number, h: number, color: string, count: number, r0 = 1.5, r1 = 4, op = 0.8) => {
  const r = rnd(seed)
  let s = ''
  for (let i = 0; i < count; i++) s += `<circle cx="${f(x + r() * w)}" cy="${f(y + r() * h)}" r="${f(r0 + r() * (r1 - r0))}"/>`
  return `<g fill="${color}" opacity="${op}">${s}</g>`
}
/** A lump of settled snow lying on a line from (x1,y1) to (x2,y2). */
export const snowcap = (x1: number, y1: number, x2: number, y2: number, h: number, seed = 1, drip = 0.5) => {
  const r = rnd(seed), N = Math.max(3, Math.round(Math.abs(x2 - x1) / (h * 1.1))), p: Pt[] = []
  for (let i = 0; i <= N; i++) {
    const t = i / N, e = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.5
    p.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t - h * e * (0.75 + r() * 0.4)])
  }
  for (let i = N; i >= 0; i--) {
    const t = i / N
    p.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + h * drip * (0.15 + r() * 0.9)])
  }
  return P(sm(p, true, 0.17), '#FDFEFF', { sh: h * 0.26, hi: 0, dark: '#86B9D6', so: 0.55, vol: 0, flat: true, cast: Math.min(6, h * 0.16) })
}
export const starPath = (r: number, k = 0.5, n5 = 5, cx = 0, cy = 0, round = 0.06) => {
  const p: Pt[] = []
  for (let i = 0; i < n5 * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n5, q = i % 2 ? r * k : r
    p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q])
  }
  return sm(p, true, round)
}
export const heartPath = (s: number, cx = 0, cy = 0) => {
  const q = (x: number, y: number) => `${f(cx + x * s)} ${f(cy + y * s)}`
  return `M${q(0, 0.85)}C${q(-0.5, 0.45)} ${q(-1.05, 0.1)} ${q(-1, -0.38)}C${q(-0.95, -0.9)} ${q(-0.25, -0.98)} ${q(0, -0.45)}C${q(0.25, -0.98)} ${q(0.95, -0.9)} ${q(1, -0.38)}C${q(1.05, 0.1)} ${q(0.5, 0.45)} ${q(0, 0.85)}Z`
}
/** Shared gradients; must exist once in the page and once in every exported SVG. */
export const DEFS = `<radialGradient id="gw"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset=".35" stop-color="#FFD67A" stop-opacity=".45"/><stop offset="1" stop-color="#FFC95C" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="gi"><stop offset="0" stop-color="#F3FCFF" stop-opacity=".95"/><stop offset=".35" stop-color="#C6EBFA" stop-opacity=".45"/><stop offset="1" stop-color="#BCE6F5" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="gs"><stop offset="0" stop-color="#2C5476" stop-opacity=".5"/><stop offset=".6" stop-color="#3A6A8E" stop-opacity=".25"/><stop offset="1" stop-color="#4F86AA" stop-opacity="0"/></radialGradient>` +
  // body of a snowball: warm key, long soft falloff, cold core shadow, light bouncing back off the ground
  `<radialGradient id="gb" cx=".5" cy=".5" r=".53" fx=".33" fy=".25"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".34" stop-color="#FBFDFF"/><stop offset=".6" stop-color="#E3F0F7"/><stop offset=".8" stop-color="#BBD8E8"/><stop offset=".93" stop-color="#94BED7"/><stop offset="1" stop-color="#B4D4E5"/></radialGradient>` +
  `<radialGradient id="vo" cx=".32" cy=".2" r=".98"><stop offset="0" stop-color="#FFF9EC" stop-opacity=".36"/><stop offset=".32" stop-color="#FFF6E2" stop-opacity=".12"/><stop offset=".52" stop-color="#1B3355" stop-opacity="0"/><stop offset="1" stop-color="#16294A" stop-opacity=".22"/></radialGradient>` +
  // glass over a picture: clear in the middle, darker toward the rim
  `<radialGradient id="gg" cx=".42" cy=".36" r=".66"><stop offset=".55" stop-color="#16294A" stop-opacity="0"/><stop offset="1" stop-color="#16294A" stop-opacity=".5"/></radialGradient>` +
  `<radialGradient id="sp"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity=".5"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="ao"><stop offset="0" stop-color="#2A5378" stop-opacity=".62"/><stop offset=".55" stop-color="#356489" stop-opacity=".26"/><stop offset="1" stop-color="#4F86AA" stop-opacity="0"/></radialGradient>`
/** Soft specular spot and soft contact shadow. */
export const spec = (x: number, y: number, rx: number, ry: number, r = -38, op = 1) => `<ellipse rx="${f(rx)}" ry="${f(ry)}" fill="url(#sp)" opacity="${op}" transform="translate(${f(x)} ${f(y)}) rotate(${r})"/>`
export const ao = (x: number, y: number, rx: number, ry: number, op = 1, r = 0) => `<ellipse rx="${f(rx)}" ry="${f(ry)}" fill="url(#ao)" opacity="${op}" transform="translate(${f(x)} ${f(y)}) rotate(${r})"/>`
export const glow = (x: number, y: number, r: number, id = 'gw', op = 1) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id})"${op < 1 ? ` opacity="${op}"` : ''}/>`
