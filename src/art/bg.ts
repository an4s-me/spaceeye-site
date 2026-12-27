import { P, C, R, D, L, O, E, G, at, sm, rnd, rr, poly, brush, specks, snowcap, starPath, glow, dk, lt, mix, uid, circ, WOOD, GOLD, CRAN, PINE, CREAM, SNOW, type Pt } from './paint'
import { item } from './items'

/** Lens softness by distance. These filters only run while baking the WebP backdrops. */
export const BG_DEFS = [1.2, 2.4, 5, 11, 24].map((v, i) => `<filter id="b${i}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${v}"/></filter>`).join('')
const far = (i: number, art: string) => `<g filter="url(#b${i})">${art}</g>`
const X0 = -260, X1 = 1340, WW = X1 - X0
const wash = (stops: [number, string][], y0 = 0, y1 = 1920) => { const id = uid(); return `<linearGradient id="${id}" x1="0" y1="${y0}" x2="0" y2="${y1}" gradientUnits="userSpaceOnUse">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><rect x="${X0}" y="0" width="${WW}" height="1920" fill="url(#${id})"/>` }
/** Broad gouache strokes so skies never look like a plain gradient. */
const sky = (seed: number, col: string, y: number, h: number, n: number, op = 0.22) => {
  const r = rnd(seed); let s = ''
  for (let i = 0; i < n; i++) { const w = 200 + r() * 460, x = X0 + r() * WW - 100, yy = y + r() * h, t = 14 + r() * 34; s += `<path d="${sm([[x, yy], [x + w * 0.3, yy - t], [x + w * 0.72, yy - t * 0.7], [x + w, yy], [x + w * 0.6, yy + t * 0.45], [x + w * 0.25, yy + t * 0.4]], true, 0.2)}"/>` }
  return `<g fill="${col}" opacity="${op * 1.25}" filter="url(#b3)">${s}</g>`
}
const cloud = (x: number, y: number, s: number, col = '#FFFFFF', op = 0.85) => G(far(3, `<g opacity="${op * 0.8}">` + E(6, 18, 126, 26, '#8FBDD6', 0.8) + '</g>') + far(2, `<g opacity="${op}">` + [[-74, 2, 44], [-28, -24, 54], [30, -30, 60], [82, -4, 42], [0, 6, 60]].map(([a, b, r]) => O(a, b, r, col)).join('') + '</g>'), at(x, y, s))
/** A snowdrift: bright crest rolling into blue shade, with soft hollows instead of drawn lines. */
const hill = (pts: Pt[], col: string, o: { dark?: string; seed?: number; n?: number; op?: number } = {}) => {
  const ys = pts.map(p => p[1]), top = Math.min(...ys), d = sm([...pts, [X1 + 80, 2000], [X0 - 80, 2000]], true, 0.14), id = uid(), r = rnd((o.seed ?? 3) * 7), sh = o.dark ?? '#A9CFE2'
  let dips = ''
  for (let i = 0; i < 9; i++) dips += E(X0 + r() * WW, top + 90 + r() * 210, 120 + r() * 190, 13 + r() * 17, sh, 0.5)
  let lit = ''
  for (let i = 0; i < 7; i++) lit += E(X0 + r() * WW, top + 60 + r() * 190, 110 + r() * 170, 10 + r() * 13, '#FFFFFF', 0.85)
  return far(3, `<path d="${d}" fill="#3F7598" opacity=".3" transform="translate(0 -9)"/>`) + `<linearGradient id="${id}" x1="0" y1="${top - 10}" x2="0" y2="${top + 330}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".22" stop-color="${mix(col, '#FFFFFF', 0.45)}"/><stop offset="1" stop-color="${mix(col, sh, 0.4)}"/></linearGradient><clipPath id="c${id}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#${id})"/><g clip-path="url(#c${id})">${far(3, dips + lit)}</g>` + far(1, L(sm(pts, false), '#FFFFFF', 9, 0.85))
}
/** Snow floor shared by the outdoor scenes; the subject stands near y=1488. */
const floor = (a = '#EAF4F8', b = '#F6FBFC', shade = '#A3CCE0', y = 1330) =>
  hill([[X0 - 40, y + 26], [0, y - 8], [320, y + 20], [640, y - 4], [980, y + 18], [X1 + 40, y - 10]], a, { dark: shade, seed: 4, n: 18 }) +
  hill([[X0 - 40, y + 236], [120, y + 190], [520, y + 226], [900, y + 196], [X1 + 40, y + 244]], b, { dark: shade, seed: 9, n: 22 }) +
  hill([[X0 - 40, y + 430], [200, y + 392], [600, y + 430], [1000, y + 388], [X1 + 40, y + 420]], mix(b, '#FFFFFF', 0.5), { dark: shade, seed: 12, n: 20, op: 0.42 }) +
  specks(21, X0, y + 40, WW, 520, '#FFFFFF', 60, 2, 6, 0.9) + specks(22, X0, y + 60, WW, 500, shade, 40, 2, 5, 0.5)

const palm = (x: number, y: number, h: number, o: { c?: string; snow?: boolean; lean?: number; seed?: number; fade?: number; fc?: string } = {}) => {
  const ln = o.lean ?? 0, r = rnd(o.seed ?? 3), F = o.fade ?? 0, fc = o.fc ?? '#BFDDEA', tr = mix(o.c ?? '#7B5A45', fc, F), gr = mix('#3F7A5E', fc, F), w = h * 0.042
  const tx = ln, ty = -h
  let s = P(`M${-w * 1.25} 0Q${ln * 0.15 - w} ${-h * 0.5} ${tx - w * 0.8} ${ty}H${tx + w * 0.8}Q${ln * 0.15 + w} ${-h * 0.5} ${w * 1.25} 0Z`, tr, { sh: w * 0.45, hi: w * 0.15, in: L(Array.from({ length: Math.round(h / 24) }, (_, i) => { const t = i / Math.round(h / 24), cx = ln * t * t; return `M${(cx - w * 1.3).toFixed(1)} ${(-h * t).toFixed(1)}q${(w * 1.3).toFixed(1)} ${(w * 0.9).toFixed(1)} ${(w * 2.6).toFixed(1)} 0` }).join(''), dk(tr, 0.3), 3, 0.55) })
  const N = 11, R0 = h * 0.4
  const fr: [number, string][] = []
  for (let i = 0; i < N; i++) {
    const a = -Math.PI * (0.02 + 0.96 * (i / (N - 1))), l = R0 * (0.86 + r() * 0.24), ex = Math.cos(a) * l, ey = Math.sin(a) * l * 0.62 + l * 0.3 * Math.abs(Math.cos(a)) ** 1.5, mx = Math.cos(a) * l * 0.55, my = Math.sin(a) * l * 0.82 - l * 0.12
    const nx = -Math.sin(Math.atan2(ey, ex)), ny = Math.cos(Math.atan2(ey, ex)), th = l * 0.13
    const top = `M0 0Q${mx - nx * th} ${my - ny * th} ${ex} ${ey}`, d = `M0 0Q${(mx + (ex > 0 ? 1 : -1) * 0).toFixed(1)} ${(my - th * 0.7).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${(mx * 0.92).toFixed(1)} ${(my + th * 1.5).toFixed(1)} 0 0Z`
    void top
    let teeth = ''
    for (let k = 2; k < 9; k++) { const u = k / 9, px = 2 * u * (1 - u) * mx + u * u * ex, py = 2 * u * (1 - u) * my + u * u * ey; teeth += `M${px.toFixed(1)} ${py.toFixed(1)}l${(ex > 0 ? 1 : -1) * l * 0.045} ${(l * 0.15 * (1.1 - Math.abs(u - 0.5))).toFixed(1)}` }
    let g = L(teeth, mix(gr, '#1B3355', 0.12), Math.max(2.4, l * 0.022)) + P(d, i % 2 ? gr : mix(gr, '#8DA653', 0.22), { sh: l * 0.03, hi: 0 })
    if (o.snow !== false && Math.abs(Math.cos(a)) < 0.985) g += D(`M${(mx * 0.35).toFixed(1)} ${(my * 0.42).toFixed(1)}Q${mx.toFixed(1)} ${(my - th * 1.15).toFixed(1)} ${(ex * 0.86).toFixed(1)} ${(ey * 0.86 - th * 0.1).toFixed(1)}Q${mx.toFixed(1)} ${(my - th * 0.15).toFixed(1)} ${(mx * 0.35).toFixed(1)} ${(my * 0.42).toFixed(1)}Z`, mix(SNOW, fc, F * 0.7))
    fr.push([Math.abs(Math.cos(a)), g])
  }
  fr.sort((p, q) => q[0] - p[0])
  s += G(fr.map(q => q[1]).join('') + C(0, 0, w * 1.3, w * 1.2, tr, { sh: w * 0.4, hi: 0 }) + (o.snow !== false ? snowcap(-w * 1.6, -w * 0.4, w * 1.6, -w * 0.4, w * 1.1, 3) : ''), at(tx, ty))
  s += snowcap(-w * 3, 4, w * 3, 4, w * 1.2, 7)
  return G(s, at(x, y))
}
const bpine = (x: number, y: number, h: number, c: string, sn = SNOW, seed = 1) => {
  const w = h * 0.3, r = rnd(seed); let s = D(rr(-h * 0.02, -h * 0.12, h * 0.04, h * 0.13, 2), mix(c, WOOD, 0.5))
  for (let i = 0; i < 5; i++) {
    const t0 = 0.06 + i * 0.175, bw = w * (1 - i * 0.18), yb = -h * t0, yt = -h * (t0 + 0.3)
    s += P(sm([[0, yt], [bw * 0.45, yb - h * 0.11], [bw, yb], [bw * 0.5, yb + h * 0.012], [bw * 0.2, yb + h * 0.03], [-bw * 0.2, yb + h * 0.012], [-bw * 0.5, yb + h * 0.03], [-bw, yb - h * 0.005], [-bw * 0.45, yb - h * 0.11]], true, 0.12), c, { sh: h * 0.014, hi: 0 })
    s += D(sm([[-bw * 0.94, yb - h * 0.012], [-bw * 0.62, yb - h * 0.07], [-bw * 0.36, yb - h * 0.1], [-bw * 0.16, yb - h * (0.06 + r() * 0.03)], [-bw * 0.4, yb - h * 0.045], [-bw * 0.62, yb - h * 0.016]], true, 0.2), sn) + D(sm([[bw * 0.1, yb - h * 0.075], [bw * 0.42, yb - h * 0.088], [bw * 0.86, yb - h * 0.02], [bw * 0.55, yb - h * 0.028], [bw * 0.32, yb - h * 0.036]], true, 0.2), sn)
  }
  s += D(sm([[-w * 0.1, -h * 0.9], [0, -h * 1.02], [w * 0.1, -h * 0.9], [w * 0.02, -h * 0.87]], true, 0.2), sn)
  return G(s, at(x, y))
}

/** Baghdadi house with a projecting shanasheel (lattice bay window). */
const house = (x: number, y: number, w: number, h: number, wall: string, seed: number, o: { wood?: string; glass?: string[]; door?: string; lit?: string } = {}) => {
  const wood = o.wood ?? '#8A5136', glass = o.glass ?? [CRAN, GOLD, '#4FA0BF', PINE], lit = o.lit ?? '#FFDF9A', r = rnd(seed)
  let br = ''
  for (let i = 0; i < 34; i++) { const bx = r() * w, by = -h + 24 + r() * (h - 30); br += `M${bx.toFixed(0)} ${by.toFixed(0)}h${(16 + r() * 12).toFixed(0)}` }
  let s = R(0, -h, w, h + 30, 4, wall, { sh: 15, hi: 5, in: L(br, dk(wall, 0.24), 5.5, 0.42) + D(rr(0, -h, w, h * 0.05, 0), dk(wall, 0.18), 0.55) + D(rr(0, -h * 0.44, w, 9, 0), lt(wall, 0.3), 0.7) })
  s += R(-9, -h - 13, w + 18, 21, 4, lt(wall, 0.2), { sh: 6, hi: 3 })
  // door
  const dw = w * 0.25, dh = h * 0.29, dx = w * (seed % 2 ? 0.14 : 0.6)
  s += P(`M${dx - 9} 20V${-dh * 0.72}Q${dx - 9} ${-dh - 11} ${dx + dw / 2} ${-dh - 13}Q${dx + dw + 9} ${-dh - 11} ${dx + dw + 9} ${-dh * 0.72}V20Z`, lt(wall, 0.32), { sh: 5, hi: 2 }) + P(`M${dx} 20V${-dh * 0.7}Q${dx} ${-dh} ${dx + dw / 2} ${-dh}Q${dx + dw} ${-dh} ${dx + dw} ${-dh * 0.7}V20Z`, o.door ?? '#2F6F78', { sh: 7, hi: 3, in: L(`M${dx + dw / 2} ${-dh}V20`, '#1D4950', 3.4, 0.7) + D(`M${dx} ${-dh * 0.7}Q${dx} ${-dh} ${dx + dw / 2} ${-dh}Q${dx + dw} ${-dh} ${dx + dw} ${-dh * 0.7}Z`, lit) + L(`M${dx + dw / 2} ${-dh * 0.7}V${-dh}M${dx + dw / 2} ${-dh * 0.7}L${dx + dw * 0.12} ${-dh * 0.93}M${dx + dw / 2} ${-dh * 0.7}L${dx + dw * 0.88} ${-dh * 0.93}M${dx} ${-dh * 0.7}H${dx + dw}`, wood, 4) })
  s += G(L(circ(0, 0, 17), PINE, 11) + L(circ(0, 0, 17), lt(PINE, 0.3), 3, 0.7, ' stroke-dasharray="5 7"') + G(item('bowtie', 0.26), at(0, 16)), at(dx + dw / 2, -dh * 0.45))
  // small ground window
  const gx = w * (seed % 2 ? 0.56 : 0.14), gw = w * 0.27, gh = h * 0.17
  s += glow(gx + gw / 2, -h * 0.22, gw * 1.15, 'gw', 0.6) + R(gx - 6, -h * 0.31 - 6, gw + 12, gh + 12, 4, wood, { sh: 4, hi: 2 }) + R(gx, -h * 0.31, gw, gh, 2, lit, { sh: 5, hi: 0, dark: '#E08A3B', so: 0.4 }) + L(`M${gx + gw / 2} ${-h * 0.31}v${gh}M${gx} ${-h * 0.31 + gh * 0.45}h${gw}`, wood, 5) + snowcap(gx - 12, -h * 0.31 + gh + 8, gx + gw + 12, -h * 0.31 + gh + 8, 13, seed + 4)
  // shanasheel
  const bx = w * 0.1, bw = w * 0.8, by = -h * 0.9, bh = h * 0.4, n = Math.max(3, Math.round(bw / 58)), cw = (bw - 20) / n
  s += D(poly([[bx + 6, by + bh], [bx + bw - 6, by + bh], [bx + bw - 26, by + bh + 40], [bx + 26, by + bh + 40]]), '#1B3355', 0.28)
  for (let i = 0; i <= n; i += 1) s += P(`M${bx + 12 + i * ((bw - 40) / n)} ${by + bh}h16l-4 30q-8 6 -10 -4Z`, dk(wood, 0.2), { sh: 3, hi: 1 })
  s += R(bx, by, bw, bh, 5, wood, { sh: 11, hi: 5 })
  for (let i = 0; i < n; i++) {
    const wx = bx + 10 + i * cw + 4, ww = cw - 8, wy = by + bh * 0.13, wh = bh * 0.6
    const d = `M${wx} ${wy + wh}V${wy + ww * 0.5}Q${wx} ${wy} ${wx + ww / 2} ${wy - 5}Q${wx + ww} ${wy} ${wx + ww} ${wy + ww * 0.5}V${wy + wh}Z`
    let net = ''; for (let k = -wh; k < ww + wh; k += 11) net += `M${(wx + k).toFixed(0)} ${(wy + wh * 0.62).toFixed(0)}l${(wh * 0.4).toFixed(0)} ${(wh * 0.4).toFixed(0)}M${(wx + k).toFixed(0)} ${(wy + wh * 1.02).toFixed(0)}l${(wh * 0.4).toFixed(0)} ${(-wh * 0.4).toFixed(0)}`
    s += glow(wx + ww / 2, wy + wh * 0.4, ww * 1.05, 'gw', 0.5) + P(d, lit, { sh: 4, hi: 0, dark: '#E08A3B', so: 0.45, in: D(`M${wx} ${wy - 8}h${ww}v${ww * 0.62}h${-ww}Z`, glass[(i + seed) % glass.length], 0.9) + D(rr(wx, wy + wh * 0.64, ww, wh * 0.4, 0), wood) + L(net, lt(wood, 0.42), 2.4, 0.95) + L(`M${wx + ww / 2} ${wy - 8}V${wy + wh * 0.64}M${wx} ${wy + ww * 0.58}h${ww}M${wx} ${wy + wh * 0.64}h${ww}`, dk(wood, 0.1), 4) }) + L(d, dk(wood, 0.3), 3, 0.8)
  }
  s += L(`M${bx + 8} ${by + bh * 0.83}h${bw - 16}`, lt(wood, 0.35), 4, 0.8) + L(Array.from({ length: Math.round(bw / 20) }, (_, i) => `M${bx + 14 + i * 20} ${by + bh * 0.88}l7 ${bh * 0.07}l7 ${-bh * 0.07}`).join(''), lt(wood, 0.3), 3, 0.75)
  s += R(bx - 9, by - 17, bw + 18, 23, 4, dk(wood, 0.1), { sh: 5, hi: 3 }) + snowcap(bx - 16, by - 15, bx + bw + 16, by - 15, 25, seed + 2) + snowcap(-18, -h - 8, w + 18, -h - 8, 36, seed)
  return G(s, at(x, y))
}
const bunting = (pts: Pt[], cols: string[], bulbs = true) => {
  const d = sm(pts, false); let s = L(d, '#3B4A57', 3.6, 0.85)
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u + 3, c = cols[(i * 4 + k) % cols.length]; s += bulbs ? glow(x, y + 12, 40) + P(sm([[x - 6, y], [x + 6, y], [x + 10, y + 12], [x, y + 25], [x - 10, y + 12]], true, 0.2), c, { sh: 3, hi: 2, light: '#fff' }) : '' }
  return s
}

export const BG: Record<string, () => string> = {
  shan: () => wash([[0, '#7FB6D6'], [0.3, '#AFD6E7'], [0.55, '#E3EFEF'], [0.7, '#FBE6CB']]) + sky(3, '#FFFFFF', 60, 560, 16, 0.2) + sky(8, '#5E9FC6', 0, 300, 9, 0.2) + sky(5, '#F9D9B4', 780, 340, 10, 0.4) + cloud(150, 300, 0.8, '#fff', 0.6) + cloud(960, 190, 1, '#fff', 0.6) +
    far(1, palm(430, 1310, 430, { fade: 0.55, lean: 24, fc: '#CFE3E8' }) + palm(690, 1318, 500, { fade: 0.5, lean: -30, seed: 7, fc: '#CFE3E8' }) + palm(560, 1312, 350, { fade: 0.68, lean: 8, seed: 11, fc: '#D7E7EA' })) +
    far(0, house(296, 1352, 190, 430, '#DDB48C', 6, { wood: '#94603F', door: '#A44A3F' }) + house(620, 1352, 180, 470, '#D9A884', 7, { wood: '#7D4A35', door: '#3C7B72' })) +
    house(20, 1392, 316, 650, '#CF9468', 4, { door: '#2F6F78' }) + house(764, 1392, 320, 700, '#D6A277', 3, { wood: '#74432F', door: '#8E3B3F' }) +
    house(-300, 1430, 360, 820, '#D9A97E', 9, { wood: '#7D4A35', door: '#8E3B3F' }) + house(1050, 1430, 380, 780, '#C98A62', 8, { door: '#2F6F78' }) +
    bunting([[56, 660], [300, 752], [540, 782], [780, 748], [1056, 664]], ['#FFD98A', '#E8504F', '#FFD98A', '#6FC0E4', '#FFD98A', '#5FB98B']) +
    floor('#E4F0F5', '#F5FAFB', '#9FC9DE', 1376) + far(0, G(item('lamp'), at(-120, 1420, 3.1)) + G(item('lamp'), at(1206, 1426, 3.1)) + snowcap(-210, 1610, -30, 1614, 34, 5) + snowcap(1100, 1616, 1300, 1610, 36, 8)),

  river: () => wash([[0, '#6EA3C6'], [0.25, '#A9C7DA'], [0.45, '#F1CFC0'], [0.6, '#FBE0BE'], [0.7, '#EAF1F1']]) + sky(4, '#FFFFFF', 80, 440, 12, 0.18) + sky(6, '#EF9F8C', 640, 330, 14, 0.24) + sky(9, '#FFF0CF', 860, 220, 9, 0.5) + O(815, 905, 74, '#FFF3D2', 0.95) + glow(815, 905, 260) +
    far(1, D(poly([[X0, 1160], [X0, 1056], [-190, 1056], [-190, 1010], [-120, 1010], [-120, 1064], [-40, 1064], [-40, 1030], [40, 1030], [40, 1076], [130, 1076], [130, 990], [178, 990], [178, 1070], [280, 1070], [280, 1040], [370, 1040], [370, 1082], [520, 1082], [520, 1050], [590, 1050], [590, 1086], [720, 1086], [720, 1036], [800, 1036], [800, 1076], [900, 1076], [900, 1006], [960, 1006], [960, 1066], [1090, 1066], [1090, 1026], [1180, 1026], [1180, 1072], [X1, 1072], [X1, 1160]]), '#8FA9C0', 0.75) + specks(31, X0, 1050, WW, 90, '#FFE2A0', 58, 2.4, 4.4, 0.95) + L(`M${X0} 1054h70M-188 1008h66M-38 1028h76M132 988h44M282 1038h86M522 1048h66M722 1034h76M902 1004h56M1092 1024h86`, '#fff', 8, 0.9) +
    [-170, 74, 232, 452, 654, 860, 1024, 1240].map((x, i) => palm(x, 1160, 170 + (i % 3) * 34, { fade: 0.42, lean: i % 2 ? 9 : -9, seed: i + 2, fc: '#9DB6C9' })).join('')) +
    D(rr(X0, 1150, WW, 330, 0), '#C5DDE9') + brush(14, X0, 1160, WW, 260, '#FFFFFF', 46, 200, 7, 0.55, 0) + brush(15, X0, 1165, WW, 250, '#7FAECB', 34, 150, 5, 0.4, 0) + brush(17, 690, 1160, 250, 230, '#FFE6B4', 26, 90, 7, 0.75, 0) + L('M120 1290l80 -18l50 30l90 -10M900 1360l-60 -34l-88 10', '#8FB9D1', 4, 0.6) +
    // bridge
    (() => { let s = ''; const y = 1150; for (let i = 0; i < 4; i++) { const x = -330 + i * 430; s += L(`M${x} ${y}Q${x + 215} ${y - 236} ${x + 430} ${y}`, '#4B6E85', 17) + L(`M${x} ${y - 4}Q${x + 215} ${y - 240} ${x + 430} ${y - 4}`, '#F7FBFC', 6); let v = ''; for (let k = 1; k < 9; k++) { const u = k / 9; v += `M${x + 430 * u} ${y}V${y - 4 * u * (1 - u) * 118}` } s += L(v, '#4B6E85', 6, 0.9) + R(x - 21, y - 12, 42, 170, 4, '#7E98A9', { sh: 9, hi: 4 }) + snowcap(x - 34, y + 156, x + 34, y + 156, 18, i + 2) } s += R(X0 - 40, y - 12, WW + 80, 27, 2, '#5C8098', { sh: 7, hi: 0 }) + snowcap(X0 - 30, y - 12, X1 + 30, y - 12, 13, 3, 0.4); for (let i = 0; i < 9; i++) { const x = -230 + i * 195; s += L(`M${x} ${y - 16}v-62`, '#33505F', 5.5) + glow(x, y - 86, 46) + O(x, y - 86, 10, '#FFF0C4') } return s })() +
    G(P('M-150 -20Q-70 26 60 22Q132 16 168 -34Q134 48 60 56Q-84 60 -150 -20Z', '#8A5136', { sh: 9, hi: 5, in: L('M-140 -8Q-60 40 60 36Q120 32 160 -14', '#C98B5A', 5, 0.8) }) + snowcap(-104, 14, 98, 14, 25, 4), at(110, 1400, 0.86)) +
    floor('#E8F2F6', '#F7FBFC', '#A5CADE', 1440),

  palms: () => wash([[0, '#9BD0DF'], [0.35, '#CDE9E8'], [0.6, '#FDF3DC'], [0.72, '#F2F6F3']]) + sky(12, '#FFFFFF', 60, 620, 18, 0.28) + sky(2, '#6FB3CB', 0, 260, 8, 0.2) + O(260, 640, 82, '#FFF7DF', 0.9) + glow(260, 640, 280, 'gw', 0.8) + cloud(860, 420, 0.95, '#fff', 0.6) +
    far(2, [[-150, 1300, 470, 0.62], [60, 1290, 420, 0.68], [250, 1296, 380, 0.7], [470, 1290, 400, 0.72], [660, 1290, 380, 0.72], [850, 1296, 420, 0.7], [1040, 1296, 450, 0.66], [1240, 1300, 470, 0.62]].map(([x, y, h, f], i) => palm(x, y, h, { fade: f, lean: i % 2 ? 14 : -16, seed: i + 1, fc: '#CFE6E4' })).join('')) +
    D(sm([[X0 - 40, 1322], [200, 1286], [560, 1304], [900, 1284], [X1 + 40, 1318], [X1 + 40, 1500], [X0 - 40, 1500]], true, 0.1), '#E4F0EF') +
    palm(118, 1380, 690, { lean: -46, seed: 3, fade: 0.18, fc: '#CFE6E4' }) + palm(966, 1384, 740, { lean: 54, seed: 5, fade: 0.18, fc: '#CFE6E4' }) + palm(-140, 1440, 900, { lean: 46, seed: 8 }) + palm(1230, 1444, 930, { lean: -54, seed: 6 }) +
    floor('#E3F0F1', '#F6FBFA', '#A6D0D8', 1366) + G(item('snowballs'), at(170, 1690, 1.1)) + L('M906 1640q16 -34 0 -60M922 1644q22 -24 30 -52M892 1642q-14 -22 -30 -40', '#8DA653', 7) + snowcap(850, 1650, 980, 1650, 18, 3),

  forest: () => wash([[0, '#8FC4DD'], [0.4, '#C9E6F1'], [0.68, '#F3F9FA']]) + sky(6, '#FFFFFF', 60, 700, 20, 0.3) + sky(16, '#5FA6C9', 0, 240, 8, 0.18) + cloud(800, 330, 1.05, '#fff', 0.7) + cloud(130, 440, 0.8, '#fff', 0.6) +
    far(2, D(sm([[X0 - 40, 1130], [-60, 960], [160, 860], [330, 990], [520, 900], [720, 1010], [900, 850], [1120, 980], [X1 + 40, 900], [X1 + 40, 1400], [X0 - 40, 1400]], true, 0.12), '#B4D6E6') + D(sm([[60, 930], [160, 860], [250, 936], [200, 920], [160, 944], [110, 916]], true, 0.12), '#fff', 0.85) + D(sm([[810, 940], [900, 850], [990, 906], [930, 900], [890, 930], [850, 908]], true, 0.12), '#fff', 0.85) +
    Array.from({ length: 15 }, (_, i) => bpine(-250 + i * 112, 1290 + (i % 3) * 12, 300 + ((i * 53) % 110), '#8FBBC8', '#EAF5F9', i + 1)).join('')) +
    far(0, Array.from({ length: 9 }, (_, i) => [-220, -70, 70, 214, 330, 790, 910, 1050, 1200][i]).map((x, i) => bpine(x, 1366 + (i % 2) * 16, 470 + ((i * 71) % 130), '#4F8E8C', '#F1F8FA', i + 5)).join('')) +
    D(sm([[X0 - 40, 1360], [300, 1336], [700, 1350], [X1 + 40, 1330], [X1 + 40, 1600], [X0 - 40, 1600]], true, 0.1), '#E4F0F5') + bpine(-140, 1470, 800, '#245F55', SNOW, 3) + bpine(1220, 1476, 860, '#245F55', SNOW, 4) + bpine(60, 1430, 560, '#2F7365', SNOW, 8) + bpine(1040, 1434, 600, '#2F7365', SNOW, 9) + floor('#E6F1F6', '#F6FBFC', '#A3CCE0', 1380),

  night: () => wash([[0, '#12263F'], [0.35, '#1F4560'], [0.6, '#3F7288'], [0.72, '#8FB9C6']]) + sky(7, '#4C86A0', 260, 640, 16, 0.2) + sky(19, '#0C1A30', 0, 300, 9, 0.3) + specks(41, X0, 20, WW, 860, '#FFF6DC', 130, 1.5, 4.2, 0.95) + [[90, 210], [930, 330], [430, 120], [1180, 180], [-120, 420]].map(([x, y], i) => D(starPath(13, 0.28, 4, x, y), '#FFF1C9') + glow(x, y, 34, 'gw', 0.6 + (i % 2) * 0.3)).join('') +
    glow(880, 560, 300, 'gw', 0.8) + C(880, 560, 88, 88, '#FBE9BE', { sh: 15, hi: 0, dark: '#C99B5C', so: 0.4, in: E(858, 540, 20, 15, '#E9CB93', 0.6) + E(902, 584, 14, 11, '#E9CB93', 0.6) + E(906, 532, 9, 7, '#E9CB93', 0.6) }) +
    far(1, D(sm([[X0 - 40, 1180], [0, 1040], [240, 1130], [520, 1030], [800, 1140], [1080, 1040], [X1 + 40, 1120], [X1 + 40, 1500], [X0 - 40, 1500]], true, 0.13), '#5E8FA3') + Array.from({ length: 13 }, (_, i) => bpine(-230 + i * 128, 1250 + (i % 3) * 14, 210 + ((i * 37) % 90), '#2B5A68', '#A9CBD8', i + 2)).join('')) +
    [[60, 1300, 1, '#A4583F'], [300, 1290, 0.8, '#8C6A55'], [800, 1292, 0.84, '#9A5B45'], [1000, 1304, 1.05, '#7E5A4A'], [-170, 1310, 1.05, '#8C6A55'], [1220, 1310, 0.95, '#A4583F']].map(([x, y, s, c], i) => G(glow(0, -46, 140, 'gw', 0.7) + R(-66, -92, 132, 104, 3, String(c), { sh: 10, hi: 3 }) + R(-42, -62, 34, 38, 2, '#FFDF9A', { sh: 3, hi: 0, dark: '#E08A3B' }) + R(12, -62, 34, 38, 2, '#FFDF9A', { sh: 3, hi: 0, dark: '#E08A3B' }) + L('M-25 -62v38M-42 -43h34M29 -62v38M12 -43h34', '#6A3E2E', 4) + P('M-88 -84L0 -160L88 -84Q0 -98 -88 -84Z', '#EAF3F7', { sh: 9, hi: 0, dark: '#7FA9C0' }) + (i % 2 ? '' : R(28, -164, 22, 46, 2, '#7E5A4A', { sh: 4, hi: 0 }) + snowcap(24, -164, 54, -164, 9, 2) + [[42, -186, 11], [54, -208, 15], [46, -234, 19]].map(([a, b, q]) => O(a, b, q, '#C9DDE6', 0.5)).join('')), at(+x, +y, +s))).join('') +
    floor('#B9D6E2', '#D7E8EF', '#7FAEC6', 1330),

  // Midnight on the Tigris, the last night of the year. The fireworks themselves are painted live by fire.ts.
  eve: () => { const town: [number, number, number][] = [[-270, 78, 1036], [-196, 78, 984], [-118, 84, 1050], [-38, 80, 1012], [40, 92, 1066], [130, 54, 962], [184, 98, 1056], [282, 92, 1018], [372, 150, 1074], [520, 72, 1036], [592, 112, 1078], [702, 82, 1016], [784, 120, 1062], [902, 62, 986], [964, 128, 1052], [1092, 90, 1002], [1182, 170, 1058]]
    // water at night: short level strokes, and a broken column of light under every lamp
    const calm = (seed: number, c: string, n: number, op: number) => { const r = rnd(seed); return `<g fill="${c}" opacity="${op}">${Array.from({ length: n }, () => { const x = X0 + r() * WW, y = 1176 + r() * 270, w = 40 + r() * 150; return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${w.toFixed(0)}" ry="${(1.6 + r() * 2.2).toFixed(1)}"/>` }).join('')}</g>` }
    const glint = (x: number, seed: number, c: string, w: number) => { const r = rnd(seed * 17); let s = ''; for (let y = 1178, i = 0; y < 1440; y += 11 + i * 0.35, i++) { const k = 1 - (y - 1178) / 300, q = w * (0.45 + r() * 0.75) * (0.75 + 0.5 * (1 - k)); s += `<ellipse cx="${(x + (r() - 0.5) * w * 0.7).toFixed(1)}" cy="${y.toFixed(1)}" rx="${q.toFixed(1)}" ry="${(2.6 + r() * 1.6).toFixed(1)}" opacity="${(0.25 + 0.65 * k).toFixed(2)}"/>` } return far(0, `<g fill="${c}">${s}</g>`) }
    const N = '#262C5C', dim = (c: string, k = 0.42) => mix(c, N, k), wall = (c: string) => dim(c, 0.4)
    const clock = (x: number, y: number, s: number) => G(R(-58, -470, 116, 480, 4, wall('#C79468'), { sh: 13, hi: 4, in: L(Array.from({ length: 26 }, (_, i) => `M${-50 + (i % 4) * 26 + (Math.floor(i / 4) % 2) * 12} ${-440 + Math.floor(i / 4) * 62}h15`).join(''), dim('#8A5A3C'), 4, 0.5) }) +
      [-150, -30].map(v => P(`M-19 ${v}V${v - 56}Q-19 ${v - 78} 0 ${v - 80}Q19 ${v - 78} 19 ${v - 56}V${v}Z`, '#FFD88E', { sh: 4, hi: 0, dark: '#D9803B', so: 0.5 }) + L(`M0 ${v}V${v - 80}M-19 ${v - 40}H19`, '#5A3426', 4)).join('') + R(-70, -236, 140, 16, 3, wall('#E0B78C'), { sh: 4, hi: 3 }) + R(-70, -482, 140, 18, 3, wall('#E0B78C'), { sh: 5, hi: 3 }) +
      glow(0, -352, 128, 'gw', 0.95) + C(0, -352, 50, 50, '#FFF3D6', { sh: 5, hi: 0, dark: '#E0A860' }) + L(circ(0, -352, 50), '#6A4330', 7) + L(circ(0, -352, 50), '#E9B75C', 3) + Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return L(`M${(Math.sin(a) * 39).toFixed(1)} ${(-352 - Math.cos(a) * 39).toFixed(1)}L${(Math.sin(a) * 44).toFixed(1)} ${(-352 - Math.cos(a) * 44).toFixed(1)}`, '#6A4330', i % 3 ? 2.4 : 4.6) }).join('') + L('M0 -352V-388', '#3A2420', 5) + L('M0 -352V-378', '#3A2420', 7.5) + O(0, -352, 5, '#C93F42') +
      P('M-62 -482Q-60 -532 -26 -556Q-6 -572 0 -604Q6 -572 26 -556Q60 -532 62 -482Z', wall('#4F8E8C'), { sh: 9, hi: 4 }) + L('M0 -600v-34', '#E9B75C', 4) + O(0, -640, 7, '#FFD88E') + snowcap(-46, -544, 46, -544, 18, 4) + snowcap(-76, -480, 76, -480, 15, 6) + snowcap(-76, -234, 76, -234, 12, 7), at(x, y, s))
    return wash([[0, '#0A1433'], [0.24, '#162352'], [0.4, '#33336F'], [0.52, '#6E4A86'], [0.6, '#B7668A'], [0.67, '#EDA184'], [0.72, '#F7C796']]) + sky(7, '#7A6BB8', 180, 520, 15, 0.2) + sky(19, '#070E26', 0, 280, 9, 0.32) + sky(27, '#F0A0A0', 860, 240, 11, 0.24) + specks(41, X0, 20, WW, 760, '#FFF6DC', 120, 1.4, 3.8, 0.9) +
      [[70, 150], [980, 210], [470, 96], [1210, 330], [-150, 300], [760, 60]].map(([x, y], i) => D(starPath(12, 0.28, 4, x, y), '#FFF1C9') + glow(x, y, 30, 'gw', 0.5 + (i % 2) * 0.3)).join('') +
      far(1, town.map(([x, w, y]) => D(rr(x, y, w, 1165 - y, 2), '#3A3768')).join('')) + far(0, town.map(([x, w, y], n) => { const r = rnd(60 + n); let t = ''; for (let j = y + 16; j < 1132; j += 21) for (let i = x + 10; i < x + w - 12; i += 19) if (r() > 0.42) t += D(rr(i, j, 9, 11, 1), r() > 0.25 ? '#FFD27A' : '#FFB3A0', 0.55 + r() * 0.45); return t + L(`M${x + 2} ${y - 2}h${w - 4}`, '#CFC6E6', 7, 0.9) }).join('')) +
        far(1, [-176, 66, 236, 446, 640, 1030, 1240].map((x, i) => palm(x, 1160, 178 + (i % 3) * 36, { fade: 0.62, lean: i % 2 ? 9 : -9, seed: i + 2, fc: '#3F3C70' })).join('')) + clock(880, 1168, 0.98) +
      D(rr(X0, 1150, WW, 330, 0), '#2C3872') + calm(14, '#7F86C6', 44, 0.34) + calm(15, '#1C2756', 40, 0.5) + [[-35, 0.8], [160, 1], [355, 0.9], [550, 0.9], [745, 1], [880, 1.7], [945, 0.9], [1140, 1]].map(([x, k], i) => glint(x, i + 3, k > 1.5 ? '#FFD694' : i % 3 === 1 ? '#F6A3B4' : '#FFC97E', 30 * k)).join('') +
      (() => { let s = ''; const y = 1150; for (let i = 0; i < 4; i++) { const x = -330 + i * 430; s += L(`M${x} ${y}Q${x + 215} ${y - 236} ${x + 430} ${y}`, '#2A315F', 17) + L(`M${x} ${y - 4}Q${x + 215} ${y - 240} ${x + 430} ${y - 4}`, '#DCDDF2', 6); for (let k = 0; k <= 12; k++) { const u = k / 12, bx = x + 430 * u, by = y - 4 - 4 * u * (1 - u) * 118; s += glow(bx, by, 22, 'gw', 0.8) + O(bx, by, 4.4, '#FFE9B0') } let v = ''; for (let k = 1; k < 9; k++) { const u = k / 9; v += `M${x + 430 * u} ${y}V${y - 4 * u * (1 - u) * 118}` } s += L(v, '#2A315F', 5, 0.85) + R(x - 21, y - 12, 42, 170, 4, '#525C92', { sh: 9, hi: 4 }) + snowcap(x - 34, y + 156, x + 34, y + 156, 18, i + 2) } s += R(X0 - 40, y - 12, WW + 80, 27, 2, '#39437C', { sh: 7, hi: 0 }) + snowcap(X0 - 30, y - 12, X1 + 30, y - 12, 13, 3, 0.4); for (let i = 0; i < 9; i++) { const x = -230 + i * 195; s += L(`M${x} ${y - 16}v-62`, '#1D2450', 5.5) + glow(x, y - 86, 60) + O(x, y - 86, 10, '#FFF0C4') } return s })() +
      house(-240, 1440, 346, 800, wall('#D9A97E'), 9, { wood: dim('#7D4A35', 0.3), door: dim('#8E3B3F', 0.25), lit: '#FFD688' }) + house(988, 1440, 380, 770, wall('#C98A62'), 8, { wood: dim('#8A5136', 0.3), door: dim('#2F6F78', 0.25), lit: '#FFD688' }) +
      floor('#BFC8EA', '#DDE2F6', '#7F8CC8', 1436) + far(4, E(-120, 1640, 300, 70, '#FFC67E', 0.6) + E(1206, 1646, 300, 70, '#FFC67E', 0.6) + E(200, 1540, 300, 44, '#F59DB4', 0.36) + E(890, 1550, 320, 44, '#FFC98A', 0.42) + E(540, 1800, 520, 80, '#A9A6E8', 0.4)) + far(0, G(item('lamp'), at(-120, 1420, 3.1)) + G(item('lamp'), at(1206, 1426, 3.1)) + snowcap(-210, 1610, -30, 1614, 34, 5) + snowcap(1100, 1616, 1300, 1610, 36, 8)) },

  room: () => { const pat: string[] = []; for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) pat.push(D(starPath(9, 0.3, 4, X0 + 50 + i * 114 + (j % 2) * 57, 40 + j * 92), '#D99C74', 0.5))
    return D(rr(X0, 0, WW, 1920, 0), '#F1CBA4') + sky(3, '#FBE3C4', 100, 1100, 20, 0.35) + sky(9, '#DFA57E', 0, 1250, 12, 0.2) + pat.join('') +
    // window on a blue evening
    G(R(-24, -24, 368, 488, 8, '#8A5136', { sh: 11, hi: 5 }) + R(0, 0, 320, 440, 3, '#4F88A8', { sh: 0, hi: 0, in: D('M-10 0H340V230H-10Z', '#2F6285', 0.7) + specks(8, 0, 0, 320, 330, '#fff', 50, 2.4, 6, 0.95) + D(sm([[-20, 340], [80, 300], [200, 330], [340, 290], [340, 460], [-20, 460]], true, 0.15), '#DCECF3') + bpine(70, 350, 190, '#2B5A58', SNOW, 2) + bpine(258, 344, 240, '#2B5A58', SNOW, 4) + bpine(166, 372, 130, '#3A6F6A', SNOW, 6) }) + L('M160 0V440M0 170H320', '#8A5136', 15) + L('M156 0V440M0 166H320', '#B97850', 4, 0.8) + R(-40, 462, 400, 28, 6, '#9A6040', { sh: 7, hi: 4 }) + snowcap(6, 438, 150, 438, 17, 3) + snowcap(172, 438, 316, 438, 19, 5) +
      P('M-70 -46Q-20 -30 26 -44Q30 180 -36 330Q-60 380 -88 512Q-104 200 -70 -46Z', CRAN, { sh: 16, hi: 5, in: L('M-40 -40Q-30 200 -72 420M-10 -40Q0 160 -44 330', dk(CRAN, 0.34), 7, 0.5) }) + P('M390 -46Q340 -30 294 -44Q290 180 356 330Q380 380 408 512Q424 200 390 -46Z', CRAN, { sh: 16, hi: 5, in: L('M360 -40Q350 200 392 420M330 -40Q320 160 364 330', dk(CRAN, 0.34), 7, 0.5) }) + R(-100, -66, 520, 20, 9, GOLD, { sh: 5, hi: 3, dark: '#A9582A' }) + G(item('candle'), at(84, 418, 0.9)) + G(item('candle'), at(232, 424, 0.76)), at(-150, 660, 0.92)) +
    // hearth
    G(R(0, 0, 400, 560, 6, '#B9694A', { sh: 14, hi: 4, in: L(Array.from({ length: 13 }, (_, j) => Array.from({ length: 7 }, (_, i) => `M${i * 66 - (j % 2) * 33} ${j * 44 + 8}h56`).join('')).join(''), '#9A5138', 27, 0.34) }) + R(-30, -34, 460, 46, 8, '#7D4A35', { sh: 9, hi: 5 }) + P('M70 560V260Q70 160 200 156Q330 160 330 260V560Z', '#3A2A2C', { sh: 12, hi: 0 }) + glow(200, 440, 270) + G(item('fire'), at(200, 470, 1.9)) + snowRow(-24, 424, -34) + [40, 128, 272, 360].map((x, i) => G(item('stocking', 0.86, ['cran', 'pine', 'gold', 'frost'][i]), at(x, 70))).join('') + G(item('samovar'), at(60, -92, 1)) + G(item('globe'), at(338, -92, 0.98)) + G(item('istikan'), at(162, -76, 0.7)) + G(item('istikan'), at(232, -76, 0.7)), at(880, 850)) +
    P(`M${X0} 1382H${X1}V1412H${X0}Z`, CREAM, { sh: 7, hi: 0, dark: '#A98262' }) + D(rr(X0, 1410, WW, 520, 0), '#B97A50') + L(Array.from({ length: 9 }, (_, j) => `M${X0} ${1444 + j * 58}H${X1}`).join(''), '#8F5637', 5, 0.6) + L(Array.from({ length: 30 }, (_, i) => { const j = i % 9; return `M${X0 + ((i * 397) % WW)} ${1444 + j * 58}v58` }).join(''), '#8F5637', 5, 0.6) + brush(25, X0, 1420, WW, 480, '#D89A6A', 50, 120, 5, 0.4, 0) +
    P(circ(540, 1590, 620, 170, 3, 0.004), CRAN, { sh: 11, hi: 5, in: L(circ(540, 1590, 570, 146, 3, 0.004), CREAM, 8) + L(circ(540, 1590, 535, 132, 3, 0.004), GOLD, 5) + Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283; return D(starPath(17, 0.44, 5, 540 + Math.cos(a) * 480, 1590 + Math.sin(a) * 112), CREAM) }).join('') + L(circ(540, 1590, 420, 92, 3, 0.004), CREAM, 5) }) +
    bunting([[X0, 120], [0, 196], [270, 214], [540, 176], [810, 214], [1080, 196], [X1, 120]], ['#FFD98A', '#E8504F', '#5FB98B', '#FFD98A', '#6FC0E4']) },

  card: () => { const cx = 540, cy = 1040
    const sprig = (x: number, y: number, r: number, s: number) => G([-52, -26, 0, 26, 52].map((a, i) => G(L('M0 0Q4 -60 0 -128', '#5C7F57', 5) + L(Array.from({ length: 9 }, (_, k) => `M0 ${-16 - k * 12}l-17 -13M0 ${-16 - k * 12}l17 -13`).join(''), i % 2 ? '#2A6B5C' : '#3C8570', 6.5), `rotate(${a}) scale(${1 - Math.abs(i - 2) * 0.09})`)).join('') + G(item('holly', 0.86), at(0, -8)) + G(item('cone', 0.62), at(-52, -30, 1, -50)) + G(item('ball', 0.55, 'gold'), at(54, -34)), at(x, y, s, r))
    return D(rr(X0, 0, WW, 1920, 0), '#F8E9CF') + sky(4, '#FFF7E8', 0, 1900, 34, 0.5) + sky(14, '#EBCFA8', 0, 1900, 20, 0.18) + specks(17, X0, 0, WW, 1920, '#D9B98C', 150, 1.4, 3.4, 0.5) +
    P(circ(cx, cy, 448, 522, 5, 0.006), '#A9D6E8', { sh: 0, hi: 0, in: sky(6, '#FFFFFF', 480, 700, 20, 0.28) + sky(7, '#6FB3D0', 440, 260, 8, 0.3) + specks(33, 60, 470, 960, 760, '#fff', 52, 3, 8, 0.95) + Array.from({ length: 9 }, (_, i) => bpine(60 + i * 122, 1370 + (i % 2) * 14, 270 + ((i * 57) % 130), '#7DB1BE', '#EEF7FA', i + 1)).join('') + D(sm([[-60, 1392], [260, 1350], [600, 1372], [1140, 1346], [1140, 1700], [-60, 1700]], true, 0.12), '#F3F9FB') + brush(5, 40, 1420, 1000, 140, '#A3CCE0', 14, 150, 8, 0.45, 0.03) }) +
    L(circ(cx, cy, 466, 540, 5, 0.006), CRAN, 6) + L(circ(cx, cy, 480, 554, 5, 0.006), GOLD, 3.4) + sprig(176, 1448, -128, 1.12) + sprig(904, 1448, 128, 1.12) + sprig(846, 604, 42, 0.8) + sprig(234, 604, -42, 0.8) + L(rr(34, 34, 1012, 1852, 40), '#C9A06A', 3.4) + L(rr(48, 48, 984, 1824, 32), CRAN, 6) }
}
const snowRow = (x0: number, x1: number, y: number) => L(`M${x0} ${y + 8}Q${(x0 + x1) / 2} ${y + 60} ${x1} ${y + 8}`, PINE, 20) + L(`M${x0} ${y + 6}Q${(x0 + x1) / 2} ${y + 58} ${x1} ${y + 6}`, lt(PINE, 0.3), 5, 0.7, ' stroke-dasharray="8 9"') + [0.1, 0.3, 0.5, 0.7, 0.9].map((u, i) => O(x0 + (x1 - x0) * u, y + 8 + Math.sin(Math.PI * u) * 25, 8, i % 2 ? GOLD : CRAN)).join('')

