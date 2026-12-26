import { P, C, D, L, O, E, G, at, sm, poly, brush, starPath, heartPath, dk, lt, mix, CREAM, GOLD, CRAN, WOOD, type Pt } from './paint'
import { plate, rear, V0, wrapDeg, type V } from './spin'

export type Ball = [number, number, number, number]
/** Torso facts an outfit is tailored to: the balls it covers (lowest first), how far down it reaches, and the neck. */
export type Fit = { balls: Ball[]; hem: number[]; neck: { y: number; w: number } }

/** The ball's own outline, a touch wider, cut by a curved hem. Every garment therefore fits every build. */
const shell = ([x, y, rx, ry]: Ball, hem: number, g = 1.05) => {
  const a1 = Math.asin(Math.min(0.98, hem / g)), p: Pt[] = [], N = 16
  for (let i = 0; i <= N; i++) { const a = Math.PI - a1 + ((Math.PI + 2 * a1) * i) / N; p.push([x + Math.cos(a) * rx * g, y + Math.sin(a) * ry * g]) }
  const hx = Math.cos(a1) * rx * g, hy = y + Math.sin(a1) * ry * g, sag = ry * 0.16 * (1.2 - hem)
  const mid: Pt[] = [0.72, 0.36, 0, -0.36, -0.72].map(q => [x + q * hx, hy + sag * 2 * (1 - q * q)] as Pt)
  return { d: sm([...p, ...mid], true, 0.15), hemD: sm([[x + hx, hy], ...mid, [x - hx, hy]], false, 0.15), hx, hy, sag }
}
const ribs = (hemD: string, c: string, w: number) => L(hemD, c, w) + L(hemD, dk(c, 0.35), w, 0.45, ' stroke-dasharray="3 7"')
const DENIM = '#5684A8'

/** `front` covers the body, `over` is what hangs behind the neck and shows from the back. */
export const outfit = (id: string, dye: string, accent: string, f: Fit, v: V = V0) => { const o = garment(id, dye, accent, f, v) as { back: string; front: string; over?: string }; return { ...o, over: o.over ?? '' } }
const garment = (id: string, dye: string, accent: string, f: Fit, v: V) => {
  if (id === 'none') return { back: '', front: '' }
  const c = id === 'denim' ? mix(dye, DENIM, 0.78) : id === 'overalls' ? mix(dye, DENIM, 0.62) : dye
  const [x, y, rx, ry] = f.balls[f.balls.length - 1], X = (u: number) => +(x + u * rx).toFixed(1), Y = (v: number) => +(y + v * ry).toFixed(1), k = rx / 200
  const q = (pts: [number, number][]) => pts.map(([a, b]) => `${X(a)} ${Y(b)}`)
  const curve = (v: number, bow = 0.13, u = 1.08) => { const [a, b, d] = q([[-u, v - bow], [0, v + bow], [u, v - bow]]); return `M${a}Q${b} ${d}` }
  const n = f.balls.length, rib = 26 * Math.max(0.62, k)
  const cloth = (detail: string, o: { rib?: string; lower?: string } = {}) => f.balls.map((b, i) => {
    const s = shell(b, f.hem[i]), top = i === n - 1
    return P(s.d, c, { sh: b[2] * 0.09, hi: 5, in: (top ? detail : o.lower ?? '') + (i === 0 && o.rib ? ribs(s.hemD, o.rib, rib * 2) : '') + brush(3 + i, b[0] - b[2] * 0.8, b[1] - b[3] * 0.7, b[2] * 0.7, b[3] * 1.2, lt(c, 0.4), 9, 34, 3, 0.2, 1.1) })
  }).join('')
  const F = (a: string) => plate(v, a, rx * 0.9), Bk = (a: string) => rear(v, a, rx * 0.9), Fn = (a: string) => plate(v, a, f.neck.w * 0.95), ring = (deg: number, draw: (u: number) => string) => { const q = wrapDeg(deg + v.a); return Math.abs(q) > 88 ? '' : draw(Math.sin((q * Math.PI) / 180)) }
  const zip = L(`M${X(0.02)} ${Y(-1.05)}Q${X(0.05)} ${Y(0)} ${X(0.02)} ${Y(1.05)}`, dk(c, 0.5), 7 * k + 2) + L(`M${X(0.02)} ${Y(-1.05)}Q${X(0.05)} ${Y(0)} ${X(0.02)} ${Y(1.05)}`, '#E3EEF4', 2.6, 0.9, ' stroke-dasharray="4 4"')
  const collar = (col: string, t = 30) => P(sm([[-f.neck.w * 1.04, f.neck.y - 14], [0, f.neck.y + 24], [f.neck.w * 1.04, f.neck.y - 14], [f.neck.w * 1.02, f.neck.y + t - 6], [0, f.neck.y + t + 34], [-f.neck.w * 1.02, f.neck.y + t - 6]], true, 0.16), col, { sh: 6, hi: 4 })
  const star = (u: number, v: number, r: number, col: string) => P(starPath(r, 0.42, 5, X(u), Y(v)), col, { sh: 3, hi: 2 })
  switch (id) {
    case 'hoodie': return {
      back: P(sm([[-f.neck.w * 1.34, f.neck.y + 30], [-f.neck.w * 1.42, f.neck.y - 46], [-f.neck.w * 0.7, f.neck.y - 96], [0, f.neck.y - 104], [f.neck.w * 0.7, f.neck.y - 96], [f.neck.w * 1.42, f.neck.y - 46], [f.neck.w * 1.34, f.neck.y + 30]], true, 0.18), dk(c, 0.18), { sh: 10, hi: 6 }),
      over: v.c < -0.05 ? G(P(sm([[-f.neck.w * 1.2, f.neck.y - 30], [0, f.neck.y - 52], [f.neck.w * 1.2, f.neck.y - 30], [f.neck.w * 1.12, f.neck.y + 40], [f.neck.w * 0.5, f.neck.y + 96 * k + 26], [0, f.neck.y + 122 * k + 30], [-f.neck.w * 0.5, f.neck.y + 96 * k + 26], [-f.neck.w * 1.12, f.neck.y + 40]], true, 0.17), lt(c, 0.05), { sh: 11, hi: 6, in: L(`M${-f.neck.w * 0.8} ${f.neck.y + 14}Q0 ${f.neck.y + 92 * k + 20} ${f.neck.w * 0.8} ${f.neck.y + 14}`, dk(c, 0.4), 8, 0.7) }), `matrix(${Math.max(0.35, -v.c)} 0 0 1 ${-f.neck.w * 0.75 * v.s} 0)`) : '',
      front: cloth(F(P(`M${q([[-0.5, 0.52], [-0.34, 0.08], [0.34, 0.08], [0.5, 0.52]]).join('L')}Z`, lt(c, 0.1), { sh: 7 * k, hi: 4 }) + P(heartPath(17 * k + 4, X(0.36), Y(-0.28)), accent, { sh: 3, hi: 2 })), { rib: dk(c, 0.14) }) + collar(lt(c, 0.08), 22) + F([-0.13, 0.15].map((u, i) => L(`M${X(u)} ${f.neck.y + 44}q${i ? 5 : -5} 26 ${i ? 2 : -2} ${54 * k + 12}`, CREAM, 6) + O(X(u) + (i ? 2 : -2), f.neck.y + 48 + 54 * k + 12, 5.5, GOLD)).join(''))
    }
    case 'puffer': { const seams = (lv: number[]) => lv.map(v => L(curve(v), dk(c, 0.45), 6.5 * k + 2, 0.75) + G(L(curve(v), lt(c, 0.5), 5 * k + 1.5, 0.6), `translate(0 ${9 * k + 2})`)).join(''); return { back: '', front: cloth(seams([-0.62, -0.32, 0, 0.32, 0.62]) + F(zip + P(poly([[X(0.3), Y(-0.36)], [X(0.52), Y(-0.4)], [X(0.52), Y(-0.24)], [X(0.3), Y(-0.2)]]), accent, { sh: 2, hi: 1 })), { rib: dk(c, 0.3), lower: '' }) + collar(c, 38) + G(L(`M${-f.neck.w * 0.98} ${f.neck.y + 6}Q0 ${f.neck.y + 46} ${f.neck.w * 0.98} ${f.neck.y + 6}`, dk(c, 0.45), 5, 0.6), '') } }
    case 'varsity': return { back: '', front: cloth(F(L(`M${X(0.03)} ${Y(-1.05)}V${Y(1.1)}`, dk(c, 0.4), 5) + [-0.42, -0.1, 0.22, 0.5].map(v => C(X(0.1), Y(v), 8 * k + 2, 8 * k + 2, CREAM, { sh: 2, hi: 0, dark: '#A58C86' })).join('') + star(0.46, -0.22, 32 * k + 6, accent) + star(0.46, -0.22, 17 * k + 3, CREAM) + L(`M${X(-0.62)} ${Y(0.34)}L${X(-0.38)} ${Y(0.24)}`, CREAM, 9 * k + 2)) + Bk(star(0, -0.12, 74 * k + 10, CREAM) + star(0, -0.12, 58 * k + 8, accent) + L(curve(0.4, 0.06, 0.52), CREAM, 9 * k + 2)), { rib: CREAM }) + collar(CREAM, 16) + L(`M${-f.neck.w} ${f.neck.y + 4}Q0 ${f.neck.y + 42} ${f.neck.w} ${f.neck.y + 4}`, accent, 6) }
    case 'denim': { const st = ' stroke-dasharray="7 5"'; return { back: '', front: cloth(Bk(L(curve(-0.34), GOLD, 2.8, 0.85, st) + [-1, 1].map(s => L(`M${q([[s * 0.3, -0.3], [s * 0.22, 1]]).join('L')}`, GOLD, 2.6, 0.8, st)).join('') + G(P(heartPath(34 * k + 8, X(0), Y(0.16)), accent, { sh: 4, hi: 3 }), '')) + F(L(`M${X(0.02)} ${Y(-1)}V${Y(1.1)}`, dk(c, 0.4), 5) + L(`M${X(0.09)} ${Y(-1)}V${Y(1.1)}`, GOLD, 2.6, 0.9, st) + [-1, 1].map(s => P(`M${q([[s * 0.24, -0.3], [s * 0.6, -0.34], [s * 0.6, 0], [s * 0.42, 0.1], [s * 0.24, 0.02]]).join('L')}Z`, lt(c, 0.08), { sh: 4, hi: 2 }) + L(`M${q([[s * 0.24, -0.14], [s * 0.42, -0.04], [s * 0.6, -0.18]]).join('L')}`, dk(c, 0.4), 3.4) + L(`M${q([[s * 0.34, 0.2], [s * 0.28, 0.95]]).join('L')}`, GOLD, 2.6, 0.8, st) + O(X(s * 0.42), Y(-0.12), 5, GOLD)).join('') + [-0.45, -0.08, 0.28, 0.6].map(v => O(X(0.045), Y(v), 6 * k + 1.6, GOLD)).join('')), { rib: dk(c, 0.18) }) + (v.c < 0.05 ? collar(lt(c, 0.14), 20) : '') + Fn([-1, 1].map(s => P(`M${s * 6} ${f.neck.y + 34}L${s * f.neck.w * 1.05} ${f.neck.y - 12}L${s * f.neck.w * 0.98} ${f.neck.y + 34}L${s * f.neck.w * 0.36} ${f.neck.y + 66 + 12 * k}Z`, lt(c, 0.14), { sh: 5, hi: 3 })).join('')) } }
    case 'sweater': { const band = (v: number, col: string) => L(curve(v), col, 30 * k + 4); const zig = (lv: number, col: string) => { let d = ''; const of = (((v.a / 11.25) % 2) + 2) % 2; for (let i = -9; i <= 9; i++) { const u = Math.max(-1, Math.min(1, v.a ? Math.sin((Math.max(-8, Math.min(8, i + of)) * 11.25 * Math.PI) / 180) : i / 8)); if (!v.a && Math.abs(i) > 8) continue; const yy = Y(lv + 0.13 - 0.26 * u * u * 0.98); d += (d ? 'L' : 'M') + X(u * 1.05) + ' ' + (yy + (i % 2 ? -9 : 9) * k - 2) } return L(d, col, 5 * k + 1.6) }; return { back: '', front: cloth(band(-0.42, CREAM) + zig(-0.42, c) + band(0.42, CREAM) + zig(0.42, accent) + (v.a ? Array.from({ length: 14 }, (_, i) => ring((i - 2) * (360 / 14), u => star(u, 0.1 - 0.14 * u * u, 17 * k + 4, i % 2 ? accent : CREAM))) : [-0.75, -0.38, 0, 0.38, 0.75].map((u, i) => star(u, 0.1 - 0.14 * u * u, 17 * k + 4, i % 2 ? accent : CREAM))).join(''), { rib: dk(c, 0.2) }) + collar(dk(c, 0.1), 24) } }
    case 'jersey': return { back: '', front: cloth([-60, 60, 120, 240].map(d => ring(d, s => L(`M${X(s * 0.99)} ${Y(-0.7)}Q${X(s * 0.83)} ${Y(0)} ${X(s * 0.95)} ${Y(1)}`, CREAM, (20 * k + 3) * Math.max(0.35, Math.sqrt(1 - s * s) * 1.6)))).join('') + L(curve(-0.5), CREAM, 7 * k + 2) + F(G(L('M-24 -34H25L-3 36', CREAM, 17), at(X(0.02), Y(0.16), k * 1.1 + 0.12)) + star(-0.36, -0.28, 15 * k + 4, GOLD)) + Bk(G(L('M-24 -34H25L-3 36', CREAM, 17), at(X(0.02), Y(0.12), k * 1.9 + 0.2)) + L(curve(-0.62, 0.05, 0.4), GOLD, 9 * k + 3)), {}) + (v.c < 0.05 ? collar(CREAM, 12) : '') + Fn(P(`M${-f.neck.w * 0.62} ${f.neck.y + 4}L0 ${f.neck.y + 62 + 16 * k}L${f.neck.w * 0.62} ${f.neck.y + 4}L${f.neck.w * 0.36} ${f.neck.y}L0 ${f.neck.y + 38}L${-f.neck.w * 0.36} ${f.neck.y}Z`, CREAM, { sh: 4, hi: 0, dark: '#A58C86' })) }
    case 'overalls': { const st = ' stroke-dasharray="7 5"', low = f.balls[0], s = shell([low[0], low[1], low[2], low[3]], 0.93, 1.035), top = n > 1 || low[3] < 160 ? 0.0 : -0.02, yT = low[1] + low[3] * top, id2 = `M${low[0] - low[2] * 1.2} ${yT}Q${low[0]} ${yT + low[3] * 0.2} ${low[0] + low[2] * 1.2} ${yT}V${low[1] + low[3] * 1.3}H${low[0] - low[2] * 1.2}Z`
      const LX = (u: number) => low[0] + u * low[2], LY = (v: number) => low[1] + v * low[3], bibT = n > 1 ? y + ry * 0.02 : low[1] - low[3] * 0.46
      const pants = cut(s.d, id2, c, { in: rear(v, L(`M${LX(0)} ${LY(0.1)}V${LY(1)}`, dk(c, 0.35), 4, 0.6) + [-1, 1].map(z => P(`M${LX(z * 0.42 - 0.17)} ${LY(0.3)}h${low[2] * 0.34}v${low[3] * 0.24}q${-low[2] * 0.17} ${low[3] * 0.12} ${-low[2] * 0.34} 0Z`, lt(c, 0.1), { sh: 4, hi: 3 })).join(''), low[2] * 0.9) + plate(v, L(`M${LX(0)} ${LY(0.2)}V${LY(1)}`, dk(c, 0.35), 4, 0.6) + [-1, 1].map(z => L(`M${LX(z * 0.4)} ${LY(0.18)}Q${LX(z * 0.5)} ${LY(0.42)} ${LX(z * 0.86)} ${LY(0.36)}`, GOLD, 3, 0.9, st)).join(''), low[2] * 0.9) })
      const bib = P(`M${LX(-0.36)} ${bibT}Q${LX(0)} ${bibT + 9} ${LX(0.36)} ${bibT}L${LX(0.46)} ${LY(0.2)}Q${LX(0)} ${LY(0.32)} ${LX(-0.46)} ${LY(0.2)}Z`, c, { sh: 7 * k + 2, hi: 4 }) + L(`M${LX(-0.31)} ${bibT + 13}Q${LX(0)} ${bibT + 21} ${LX(0.31)} ${bibT + 13}`, GOLD, 3, 0.95, st) + P(`M${LX(-0.17)} ${bibT + 34 * k + 12}h${low[2] * 0.34}v${low[3] * 0.24}q${-low[2] * 0.17} ${low[3] * 0.1} ${-low[2] * 0.34} 0Z`, lt(c, 0.1), { sh: 4, hi: 3 }) + P(heartPath(9 * k + 4, LX(0), bibT + 34 * k + 12 + low[3] * 0.13), accent, { sh: 2, hi: 0 })
      const straps = [-1, 1].map(z => L(`M${LX(z * 0.3)} ${bibT + 12}Q${LX(z * 0.42)} ${(bibT + f.neck.y) / 2} ${z * f.neck.w * 0.86} ${f.neck.y + 16}`, dk(c, 0.3), 25 * k + 5) + L(`M${LX(z * 0.3)} ${bibT + 12}Q${LX(z * 0.42)} ${(bibT + f.neck.y) / 2} ${z * f.neck.w * 0.86} ${f.neck.y + 16}`, c, 20 * k + 4) + C(LX(z * 0.3), bibT + 13, 10 * k + 3, 10 * k + 3, GOLD, { sh: 3, hi: 2, dark: '#A9582A' })).join('')
      const X2 = [-1, 1].map(z => { const d = `M${z * f.neck.w * 0.8} ${f.neck.y + 14}Q${LX(z * 0.1)} ${(yT + f.neck.y) / 2} ${LX(-z * 0.36)} ${yT + low[3] * 0.1}`; return L(d, dk(c, 0.3), 25 * k + 5) + L(d, c, 20 * k + 4) }).join('')
      return { back: '', front: pants + plate(v, straps + bib, low[2] * 0.84) + rear(v, X2, low[2] * 0.7) } }
    case 'suit': return { back: '', front: cloth(Bk(L(`M${X(0)} ${Y(-1)}V${Y(0.35)}M${X(-0.02)} ${Y(0.35)}L${X(0.03)} ${Y(1.1)}`, dk(c, 0.5), 5)) + F(D(poly([[X(-0.36), Y(-1.1)], [X(0.36), Y(-1.1)], [X(0.02), Y(0.3)]]), '#FDFCF8') + P(poly([[X(-0.055), Y(-0.74)], [X(0.055), Y(-0.74)], [X(0.1), Y(-0.05)], [X(0.01), Y(0.16)], [X(-0.08), Y(-0.05)]]), accent, { sh: 4, hi: 3 }) + [-1, 1].map(s => P(`M${q([[s * 0.34, -1.06], [s * 0.62, -0.7], [s * 0.44, -0.44], [s * 0.54, -0.34], [s * 0.03, 0.32]]).join('L')}Z`, lt(c, 0.13), { sh: 6 * k + 1, hi: 3 })).join('') + L(`M${X(0.03)} ${Y(0.3)}Q${X(0.08)} ${Y(0.7)} ${X(0.2)} ${Y(1.1)}`, dk(c, 0.5), 5) + [0.42, 0.68].map(v => C(X(0.13), Y(v), 8 * k + 2, 8 * k + 2, GOLD, { sh: 2, hi: 1 })).join('') + P(poly([[X(0.44), Y(-0.12)], [X(0.52), Y(-0.28)], [X(0.58), Y(-0.16)], [X(0.66), Y(-0.26)], [X(0.68), Y(-0.1)]]), CREAM, { sh: 2, hi: 0 })), {}) + (v.c < 0.05 ? collar(lt(c, 0.13), 14) : '') }
    case 'bisht': return { back: '', front: cloth(Bk(L(curve(-0.86, 0.1, 0.7), GOLD, 15 * k + 4) + L(`M${X(0)} ${Y(-0.8)}V${Y(-0.2)}`, GOLD, 4) + O(X(0), Y(-0.14), 7 * k + 2, GOLD)) + F(D(`M${X(-0.44)} ${Y(-1.1)}Q${X(-0.3)} ${Y(0)} ${X(-0.42)} ${Y(1.2)}H${X(0.42)}Q${X(0.3)} ${Y(0)} ${X(0.44)} ${Y(-1.1)}Z`, '#FBF8F0') + L(`M${X(0)} ${Y(-0.9)}V${Y(0.34)}`, '#B9CAD4', 4) + [-0.5, -0.22, 0.06].map(v => O(X(0), Y(v), 5 * k + 1.6, '#B9CAD4')).join('') + [-1, 1].map(s => { const d = `M${X(s * 0.44)} ${Y(-1.1)}Q${X(s * 0.3)} ${Y(0)} ${X(s * 0.42)} ${Y(1.2)}`; return L(d, GOLD, 21 * k + 4) + L(d, '#A9652A', 5, 0.8, ' stroke-dasharray="2 9"') }).join('') + [-1, 1].map(s => L(`M${X(s * 0.36)} ${Y(-0.16)}q${s * 6} ${30 * k} ${s * 2} ${64 * k}`, GOLD, 4) + O(X(s * 0.36) + s * 2, Y(-0.16) + 68 * k, 7 * k + 2, GOLD)).join('')), { lower: plate(v, D(`M${X(-0.42)} ${y}V${y + 900}H${X(0.42)}V${y}Z`, '#FBF8F0'), f.balls[0][2] * 0.9) }) }
  }
  return { back: '', front: '' }
}
/** Painted intersection of two shapes, used where a garment starts at the waist. */
const cut = (d: string, area: string, fill: string, o: Parameters<typeof P>[2]) => { const id = 'w' + (cutN++).toString(36); return `<clipPath id="${id}"><path d="${area}"/></clipPath><g clip-path="url(#${id})">${P(d, fill, { sh: 14, hi: 5, ...o })}</g>` }
let cutN = 0

/** Sleeve over the shoulder end of a twig arm (quadratic p0-c-p1), cut at `t`. */
export const sleeve = (id: string, dye: string, accent: string, p0: Pt, c: Pt, p1: Pt, w: number) => {
  if (id === 'none' || id === 'overalls') return ''
  const t = id === 'jersey' ? 0.42 : 0.66, m = (a: Pt, b: Pt, u: number): Pt => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]
  const a = m(p0, c, t), b = m(a, m(c, p1, t), t), f = (p: Pt) => p[0].toFixed(1) + ' ' + p[1].toFixed(1), d = `M${f(p0)}Q${f(a)} ${f(b)}`
  const col = id === 'varsity' ? CREAM : id === 'denim' ? mix(dye, DENIM, 0.78) : dye, cu = id === 'varsity' ? dye : id === 'bisht' ? GOLD : id === 'jersey' ? CREAM : id === 'suit' ? '#FDFCF8' : dk(col, 0.18)
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), wide = id === 'bisht' ? w * 1.5 : id === 'puffer' ? w * 1.22 : w
  const cuff = `M${f([b[0] - Math.cos(ang) * 5, b[1] - Math.sin(ang) * 5])}L${f([b[0] + Math.cos(ang) * 9, b[1] + Math.sin(ang) * 9])}`
  const butt = ' style="stroke-linecap:butt"'
  let s = L(d, dk(col, 0.42), wide + 5) + L(d, col, wide) + G(L(d, lt(col, 0.35), wide * 0.26, 0.55), `translate(${-wide * 0.12} ${-wide * 0.22})`)
  if (id === 'puffer') for (const u of [0.3, 0.55, 0.8]) { const x0 = m(m(p0, a, u), m(a, b, u), u), an = Math.atan2(a[1] - p0[1] + (b[1] - 2 * a[1] + p0[1]) * u, a[0] - p0[0] + (b[0] - 2 * a[0] + p0[0]) * u) + Math.PI / 2; s += L(`M${f([x0[0] - Math.cos(an) * wide * 0.47, x0[1] - Math.sin(an) * wide * 0.47])}L${f([x0[0] + Math.cos(an) * wide * 0.47, x0[1] + Math.sin(an) * wide * 0.47])}`, dk(col, 0.45), 5, 0.7) }
  s += L(cuff, dk(cu, 0.35), wide + 7, 1, butt) + L(cuff, cu, wide + 3, 1, butt)
  if (id === 'varsity') s += L(cuff, accent, wide + 3, 1, ' style="stroke-linecap:butt" stroke-dasharray="4 20"')
  return s
}

const shoe = (id: string, c: string, a: string): string => {
  switch (id) {
    case 'sneaker': return P('M-46 -6Q-50 -46 -26 -52L0 -50Q6 -34 30 -28Q56 -22 56 -4Z', '#FDFCF8', { sh: 7, hi: 0, dark: '#8FB4CB', in: D('M-50 -20Q-30 -14 -20 -54L-60 -60Z', c) + D('M20 -34Q36 -10 62 -10V-40Z', c) + L('M-10 -44L10 -36M-14 -34L6 -26M-18 -24L4 -16', a, 4.6) }) + P('M-52 -10H58Q64 6 52 10H-46Q-56 6 -52 -10Z', CREAM, { sh: 5, hi: 0, dark: '#A58C86', in: L('M-50 1H58', a, 5) })
    case 'boots': return P('M-44 4V-62H8V-34Q50 -34 54 4Z', c, { sh: 9, hi: 5, in: L('M-20 -46L4 -42M-20 -32L6 -28M-18 -18L12 -15', CREAM, 4) }) + P(sm([[-52, -76], [-18, -82], [16, -76], [18, -56], [-18, -50], [-52, -56]], true, 0.2), '#FBF4E6', { sh: 5, hi: 0, dark: '#8FB4CB', in: brush(3, -52, -84, 70, 30, '#fff', 16, 10, 4, 0.9) }) + P('M-48 -2H57V9H-48Z', WOOD, { sh: 3, hi: 2 })
    case 'clogs': return P('M-50 8Q-58 -30 -30 -40Q8 -56 40 -36Q62 -20 56 8Q0 16 -50 8Z', c, { sh: 8, hi: 5, in: [[2, -28], [20, -24], [36, -14], [12, -12], [28, -4]].map(([x, y]) => O(x, y, 4.6, dk(c, 0.5), 0.75)).join('') }) + L('M-38 -34Q-28 -56 -4 -42', lt(c, 0.2), 9) + P(heartPath(8, 2, -26), a, { sh: 2, hi: 0 }) + P(starPath(9, 0.5, 5, 28, -16), GOLD, { sh: 2, hi: 0 }) + L('M-48 8Q0 16 55 7', CREAM, 6)
    default: return P('M-44 -8V-66H4V-38Q46 -38 50 -8Z', '#FDFCF8', { sh: 8, hi: 0, dark: '#8FB4CB', in: L('M-22 -50L0 -46M-22 -36L4 -32M-20 -22L10 -19', c, 4.4) }) + P(sm([[-48, -72], [-18, -76], [8, -72], [8, -58], [-18, -56], [-48, -58]], true, 0.2), c, { sh: 3, hi: 2 }) + L('M-28 -6V8M30 -6V8', '#7A8F9E', 6) + L('M-52 10H56Q66 8 62 -4', '#7A8F9E', 6.5) + L('M-48 8H52', '#E3EEF4', 2.4)
  }
}
export const feet = (id: string, c: string, a: string, b: Ball, v: V = V0) => {
  if (id === 'none') return ''
  const s = Math.max(0.95, Math.min(1.42, b[2] / 172))
  // toes point outwards, so each shoe swings through its own angle
  const one = (q: number) => { const g = Math.sin(((q * 52 + v.a) * Math.PI) / 180) / Math.sin((52 * Math.PI) / 180), k = v.a ? Math.sign(g || 1) * Math.max(0.55, Math.min(1, Math.abs(g))) : q, z = -q * v.s; return { z, art: G(shoe(id, c, a), `translate(${(b[0] + (v.a ? b[2] * (0.37 * q * v.c + 0.2 * v.s) : q * b[2] * 0.37)).toFixed(1)} ${(b[1] + b[3] + 4 + 6 * z).toFixed(1)}) scale(${(k * s).toFixed(3)} ${s})`) } }
  return E(b[0], b[1] + b[3] - 2, b[2] * 0.7, 16, '#5F9DC1', 0.3) + [one(-1), one(1)].sort((p, q) => p.z - q.z).map(o => o.art).join('')
}
export const chain = (w: number, y: number) => { const d = `M${-w * 0.86} ${y - 6}Q0 ${y + w * 1.15} ${w * 0.86} ${y - 6}`; return L(d, '#8A5A1E', 13, 0.5) + L(d, GOLD, 11, 1, ' stroke-dasharray="1 12.500"') + L(d, '#FFE9A8', 5, 0.9, ' stroke-dasharray="1 12.500"') + P(starPath(25, 0.44, 5, 0, y + w * 0.62), GOLD, { sh: 5, hi: 3, dark: '#A9582A' }) + O(0, y + w * 0.62, 6, CRAN) }
