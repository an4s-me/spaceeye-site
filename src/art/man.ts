import type { Man } from '../../shared/scene'
import { DYES, type Adj, type Dye } from '../../shared/ids'
import { P, C, R, D, L, O, E, G, at, sm, circ, rr, poly, brush, specks, snowcap, starPath, heartPath, glow, spec, ao, uid, dk, lt, mix, COAL, WOOD, GOLD, CRAN, CREAM, type Pt } from './paint'
import { item, HOLD_AT } from './items'
import { chain, feet, outfit, sleeve } from './outfit'
import { knob, mark, plate, rear, V0, view, type V } from './spin'

type Ball = [number, number, number, number]
export type Body = { balls: Ball[]; head: Ball; tilt: number; neck: { y: number; w: number }; sh: { y: number; w: number }; btn: Pt[]; chest: { x: number; y: number; w: number }; k: number; wear: number[]; hem: number[] }

/** Anchor sheet. Ground is y=0, up is negative. Head parts are drawn in a 112-unit head space and scaled by head width. */
export const BODY: Record<string, Body> = {
  classic: { balls: [[0, -128, 196, 150], [4, -338, 146, 122]], head: [0, -520, 116, 110], tilt: -3, neck: { y: -432, w: 104 }, sh: { y: -372, w: 128 }, btn: [[4, -372], [6, -322], [6, -272], [4, -170]], chest: { x: 4, y: -330, w: 140 }, k: 1.03, wear: [1], hem: [0.8] },
  round: { balls: [[0, -192, 240, 208]], head: [0, -474, 146, 134], tilt: -4, neck: { y: -374, w: 136 }, sh: { y: -278, w: 212 }, btn: [[4, -282], [6, -222], [6, -162]], chest: { x: 0, y: -210, w: 220 }, k: 1.12, wear: [0], hem: [0.56] },
  tiny: { balls: [[0, -108, 152, 118]], head: [0, -312, 170, 154], tilt: 4, neck: { y: -202, w: 126 }, sh: { y: -156, w: 134 }, btn: [[0, -132], [0, -86]], chest: { x: 0, y: -112, w: 138 }, k: 1.3, wear: [0], hem: [0.52] },
  tall: { balls: [[0, -118, 164, 136], [-4, -322, 132, 122], [2, -498, 104, 96]], head: [0, -650, 100, 98], tilt: -3, neck: { y: -574, w: 82 }, sh: { y: -512, w: 88 }, btn: [[2, -520], [0, -474], [-2, -372], [-4, -316], [-2, -264]], chest: { x: 0, y: -494, w: 100 }, k: 1, wear: [1, 2], hem: [0.78, 0.97] }
}

/** The chosen build stretched to the wearer's own width and height. The head keeps its size and rides on the neck. */
/** Any number of balls, any sizes: anchors for clothes, arms, scarf and face are worked out from the pile itself. */
const pile = (sizes: number[], hd: number, tall: number[]): Body => {
  const balls: Ball[] = []; let y = 0
  sizes.forEach((s, i) => { const rx = 190 * s, ry = rx * (sizes.length === 1 ? 0.88 : 0.82) * (tall[i] ?? 1), p = balls[i - 1]; y = p ? p[1] - p[3] * 0.7 - ry * 0.68 : -ry * 0.94; balls.push([i ? (i % 2 ? 3 : -3) : 0, y, rx, ry]) })
  const n = balls.length, T = balls[n - 1], hr = 138 * hd, hy = T[1] - T[3] * 0.72 - hr * 0.92 * 0.74, ny = T[1] - T[3] * 0.8, on = (b: Ball, u: number): Pt => [b[0] + 4, b[1] + b[3] * u]
  const btn = n === 1 ? [on(T, -0.4), on(T, -0.1), on(T, 0.2)] : [on(T, -0.25), on(T, 0.2), ...balls.slice(0, n - 1).reverse().map(b => on(b, -0.2))].slice(0, 5)
  return { balls, head: [0, hy, hr, hr * 0.92], tilt: -3, neck: { y: ny, w: Math.min(hr * 0.93, T[2] * 0.8) }, sh: { y: T[1] - T[3] * 0.32, w: T[2] * 0.9 }, btn, chest: { x: 0, y: T[1], w: T[2] * 0.94 }, k: Math.min(1.35, Math.max(0.5, 690 / (-hy + hr * 0.92))), wear: n === 1 ? [0] : balls.map((_, i) => i).slice(1), hem: n === 1 ? [0.55] : balls.slice(1).map((_, i) => (i ? 0.97 : 0.78)) }
}
/** Sizes of a ready-made build, so opening the ball controls never makes him jump. */
export const ballsOf = (m: Man): number[] => (m.balls.length ? m.balls : (BODY[m.body] ?? BODY.round).balls.map(b => Math.round((b[2] / 190) * 100) / 100))
export const bodyOf = (m: Man): Body => {
  const B = m.balls.length ? pile(m.balls, m.hd, m.tall) : BODY[m.body] ?? BODY.round, w = m.w, h = m.h
  if (w === 1 && h === 1) return B
  const ny = B.neck.y * h
  return { ...B, balls: B.balls.map(([x, y, rx, ry]) => [x * w, y * h, rx * w, ry * h] as Ball), head: [B.head[0], ny + (B.head[1] - B.neck.y), B.head[2], B.head[3]], neck: { y: ny, w: B.neck.w * (0.5 + w / 2) }, sh: { y: B.sh.y * h, w: B.sh.w * w }, btn: B.btn.map(([x, y]) => [x, y * h] as Pt), chest: { x: B.chest.x, y: B.chest.y * h, w: B.chest.w * w } }
}

const ball = ([x, y, rx, ry]: Ball, seed: number) => {
  const d = circ(x, y, rx, ry, seed, 0.007), id = uid()
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#gb)"/><g clip-path="url(#${id})">` +
    spec(x - rx * 0.36, y - ry * 0.44, rx * 0.5, ry * 0.36, -34, 0.9) + ao(x + rx * 0.12, y + ry * 1.02, rx * 0.95, ry * 0.34, 0.75) +
    specks(seed, x - rx * 0.75, y - ry * 0.72, rx * 1.5, ry * 1.4, '#FFFFFF', 34, 0.9, 2.4, 0.95) + specks(seed + 9, x - rx * 0.6, y - ry * 0.5, rx * 1.3, ry * 1.25, '#9CC4DC', 20, 0.9, 2.1, 0.5) + '</g>'
}

// ---------- face (112-unit head space) ----------
const eye = {
  dot: (x: number) => ao(x + 2, 4, 18, 18, 0.5) + C(x, 0, 12, 13.5, COAL, { sh: 3, hi: 1.6, light: '#8FB4CB' }) + spec(x - 3.5, -5, 6, 4.4) + O(x - 4, -5, 2.6, '#fff'),
  spark: (x: number) => ao(x + 2, 5, 25, 27, 0.45) + C(x, 0, 18, 21.5, '#1E2A36', { sh: 0, hi: 0, in: E(x + 1, 13, 15, 12, '#3F6A86', 0.95) + E(x + 1, 16, 9, 6.5, '#8CC3DD', 0.9) + E(x, -14, 17, 9, '#0E1620', 0.5) }) + O(x - 5.5, -8, 6.8, '#fff') + O(x + 6.5, 4.5, 3.2, '#fff', 0.95) + O(x - 7, 9, 1.8, '#fff', 0.7),
  arc: (x: number) => L(`M${x - 16} 6Q${x} -19 ${x + 16} 6`, COAL, 7.5),
  sleep: (x: number) => L(`M${x - 16} -3Q${x} 15 ${x + 16} -3`, COAL, 7) + L(`M${x - 13} 5l-5 7M${x} 9v8M${x + 13} 5l5 7`, COAL, 4),
  heart: (x: number) => P(heartPath(19, x, 0), CRAN, { sh: 4, hi: 2 }) + O(x - 8, -7, 3.6, '#fff', 0.9),
  star: (x: number) => P(starPath(23, 0.5, 5, x, 1), GOLD, { sh: 4, hi: 2, dark: '#B8662E' }),
  side: (x: number) => C(x, 0, 19, 20, '#fff', { sh: 3, hi: 0, dark: '#9CC4DA' }) + L(circ(x, 0, 19, 20), COAL, 4) + O(x + 7, 2, 9, COAL) + O(x + 4, -2, 3, '#fff'),
  cool: (x: number) => P(`M${x - 18} -4L${x + 18} -4Q${x + 17} 17 ${x} 17Q${x - 17} 17 ${x - 18} -4Z`, COAL, { sh: 2, hi: 0 }) + O(x - 5, 3, 3.4, '#fff', 0.9) + L(`M${x - 21} -5H${x + 21}`, COAL, 6.5),
  button: (x: number) => C(x, 0, 18, 18, '#3E6E8E', { sh: 4, hi: 2.5, in: '' }) + L(circ(x, 0, 12.5), '#2A4F6B', 2.4) + L(`M${x - 5} -5L${x + 5} 5M${x + 5} -5L${x - 5} 5`, CREAM, 3)
}
const eyes = (k: string, v: V = V0) => {
  const X = 39
  const pair = (l: (x: number) => string, r = l) => G(`<g class="blk">${mark(v, l(-X), -X, 112)}${mark(v, r(X), X, 112)}</g>`, at(0, -14))
  switch (k) {
    case 'spark': return pair(eye.spark)
    case 'happy': return pair(eye.arc)
    case 'sleepy': return pair(eye.sleep)
    case 'wink': return pair(eye.spark, eye.arc)
    case 'star': return pair(eye.star)
    case 'heart': return pair(eye.heart)
    case 'side': return pair(eye.side)
    case 'cool': return pair(eye.cool)
    case 'button': return pair(eye.button)
    default: return pair(eye.dot)
  }
}
const mouth = (k: string) => {
  const y = 44
  switch (k) {
    case 'coal': return [[-36, -9], [-20, 3], [0, 8], [20, 3], [36, -9]].map(([x, d], i) => ao(x + 1, y + d + 2, 11, 10, 0.45) + C(x, y + d, 7, 6.4, COAL, { sh: 2, hi: 1, seed: i + 3, light: '#8FB4CB' }) + O(x - 1.8, y + d - 2, 1.6, '#fff', 0.7)).join('')
    case 'grin': {
      const d = `M-33 ${y - 10}Q0 ${y - 1} 33 ${y - 10}Q30 ${y + 27} 0 ${y + 27}Q-30 ${y + 27} -33 ${y - 10}Z`
      return P(d, '#7A2633', { sh: 3, hi: 0, in: E(0, y + 25, 19, 12, '#EE8C86') + D(rr(-22, y - 12, 44, 12, 4), '#fff') })
    }
    case 'smirk': return L(`M-20 ${y + 3}Q8 ${y + 13} 27 ${y - 9}`, COAL, 7) + L(`M22 ${y - 14}q8 1 9 9`, COAL, 5)
    case 'oh': return C(0, y + 4, 11, 13, '#7A2633', { sh: 3, hi: 0 })
    case 'cat': return L(`M-26 ${y - 3}Q-23 ${y + 13} -9 ${y + 10}Q0 ${y + 7} 0 ${y - 3}Q0 ${y + 7} 9 ${y + 10}Q23 ${y + 13} 26 ${y - 3}`, COAL, 6)
    case 'tongue': return P(`M2 ${y + 6}h23q3 27 -11 27q-14 0 -12 -27Z`, '#EE7F7F', { sh: 3, hi: 2, in: L(`M14 ${y + 8}v13`, '#C95560', 2.6) }) + L(`M-28 ${y - 6}Q0 ${y + 17} 30 ${y - 6}`, COAL, 7)
    case 'flat': return L(`M-18 ${y + 4}Q2 ${y + 1} 20 ${y + 4}`, COAL, 7)
    default: return L(`M-29 ${y - 7}Q0 ${y + 21} 29 ${y - 7}`, COAL, 7)
  }
}
const CAR = '#EE7F32'
const nose = (k: string) => ao(k === 'long' ? 50 : k === 'stub' || k === 'cherry' ? 12 : 34, 30, k === 'long' ? 72 : k === 'stub' || k === 'cherry' ? 26 : 48, 14, 0.6, 12) + noseArt(k)
const noseArt = (k: string) => {
  const ring = (d: string) => L(d, '#B9521F', 2.8, 0.6)
  const o = { sh: 8, hi: 3.4, dark: '#B23F1C', light: '#FFC98A' }
  switch (k) {
    case 'stub': return P(sm([[-13, 2], [2, -7], [28, 6], [34, 14], [22, 21], [-4, 22], [-14, 14]]), CAR, o) + ring('M8 1q4 6 1 12')
    case 'long': return P(`M-13 14Q-15 -1 4 -4Q60 0 132 27Q60 32 2 27Q-11 24 -13 14Z`, CAR, o) + ring('M22 0q5 8 2 15M50 4q4 7 2 12M80 25q3 -4 2 -8')
    case 'bent': return P(`M-13 13Q-14 -2 4 -5Q44 -6 60 8Q70 18 92 6Q84 34 58 33Q30 30 4 28Q-11 25 -13 13Z`, CAR, o) + ring('M18 -3q5 8 2 16M42 29q4 -6 2 -12')
    case 'baby': return L('M-12 5q-6 -4 -7 -12M-13 7q-10 0 -14 -6M-10 4q0 -8 5 -12', '#4F8A4B', 5) + P(sm([[-14, 6], [-2, -5], [18, 0], [42, 17], [20, 23], [-4, 24], [-14, 16]]), CAR, o) + ring('M8 0q4 6 1 13')
    case 'cherry': return C(4, 11, 16, 15, CRAN, { sh: 5, hi: 0 }) + O(-2, 5, 4.4, '#fff', 0.85)
    default: return P(`M-13 14Q-15 -2 4 -5Q44 0 86 24Q44 33 2 28Q-11 25 -13 14Z`, CAR, o) + ring('M17 -2q5 8 2 16M40 5q4 7 2 12M58 28q3 -4 2 -7')
  }
}
const cheeks = (k: string, v: V = V0) => { const [l, r] = cheekArt(k); return mark(v, l, -68, 116) + mark(v, r, 69, 116) }
const cheekArt = (k: string): [string, string] => k === 'rosy' ? [ E(-67, 26, 23, 15, '#F28F8B', 0.3) + E(-67, 26, 17, 11, '#F28F8B', 0.45) + spec(-72, 21, 7, 4, -20, 0.8), E(69, 26, 21, 15, '#F28F8B', 0.3) + E(69, 26, 15, 11, '#F28F8B', 0.45) + spec(65, 21, 6, 4, -20, 0.8)]
  : k === 'freckle' ? [E(-68, 24, 20, 13, '#F0918C', 0.35) + [[-76, 18], [-64, 22], [-72, 30]].map(([x, y]) => O(x, y, 2.8, '#B5644B', 0.85)).join(''), E(70, 24, 18, 13, '#F0918C', 0.35) + [[64, 18], [76, 22], [68, 30]].map(([x, y]) => O(x, y, 2.8, '#B5644B', 0.85)).join('')] : ['', '']

const glasses = (k: string, c: string, v: V = V0) => {
  const fr = dk(c, 0.15), X = 40, y = -13
  // temples run from the frame back to the ears; only the near one shows from the side
  const arms = [-1, 1].map(q => (-q * v.s > -0.2 && (v.c > -0.1 || Math.abs(v.s) > 0.3) ? L(`M${q * 106 * v.c} -22L${q * (X + 30) * v.c + 100 * v.s} ${y - 4}`, fr, 6) : '')).join('')
  const F = (a: string) => plate(v, a, 100)
  const shine = (x: number) => L(`M${x - 13} ${y - 2}l9 -13M${x - 3} ${y + 2}l7 -10`, '#fff', 4, 0.7)
  switch (k) {
    case 'round': return arms + F([-X, X].map(x => O(x, y, 31, '#E6F6FC', 0.35) + L(circ(x, y, 31), fr, 7) + shine(x - 6)).join('') + L(`M-9 ${y - 4}Q0 ${y - 12} 9 ${y - 4}`, fr, 6))
    case 'square': return arms + F([-X, X].map(x => D(rr(x - 32, y - 24, 64, 46, 13), '#E6F6FC', 0.35) + L(rr(x - 32, y - 24, 64, 46, 13), fr, 8) + shine(x - 6)).join('') + L(`M-9 ${y - 8}Q0 ${y - 14} 9 ${y - 8}`, fr, 7))
    case 'heart': return arms + F([-X, X].map(x => P(heartPath(36, x, y + 2), mix(c, '#ffffff', 0.12), { sh: 6, hi: 4 }) + shine(x - 8)).join('') + L(`M-7 ${y - 8}Q0 ${y - 13} 7 ${y - 8}`, fr, 6))
    case 'starry': return arms + F([-X, X].map(x => P(starPath(41, 0.58, 5, x, y + 2, 0.1), mix(c, '#ffffff', 0.1), { sh: 6, hi: 4 }) + shine(x - 6)).join('') + L(`M-8 ${y - 6}Q0 ${y - 11} 8 ${y - 6}`, fr, 6))
    case 'shades': return arms + F([-1, 1].map(q => P(`M${q * 8} ${y - 19}Q${q * 44} ${y - 28} ${q * 78} ${y - 19}Q${q * 78} ${y + 23} ${q * 45} ${y + 24}Q${q * 12} ${y + 22} ${q * 8} ${y - 19}Z`, '#2A3440', { sh: 5, hi: 0, in: D(poly([[q * 45 - 26, y + 26], [q * 45 - 2, y - 28], [q * 45 + 10, y - 28], [q * 45 - 14, y + 26]]), '#6FA6C2', 0.5) })).join('') + L(`M-10 ${y - 17}H10`, '#2A3440', 8))
    case 'ski': return L(`M-111 -20Q0 -52 111 -20`, dk(c, 0.3), 21) + F(P(rr(-83, y - 33, 166, 66, 32), c, { sh: 5, hi: 3 }) + P(rr(-71, y - 23, 142, 46, 23), '#F4A94E', { sh: 7, hi: 0, dark: '#7C3F63', so: 0.7, in: D(poly([[-44, y + 30], [-14, y - 30], [6, y - 30], [-24, y + 30]]), '#fff', 0.45) + D(poly([[2, y + 30], [32, y - 30], [38, y - 30], [8, y + 30]]), '#fff', 0.35) }))
    case 'y2k': return arms + F([-1, 1].map(q => P(`M${q * 9} ${y - 9}Q${q * 40} ${y - 22} ${q * 86} ${y - 15}Q${q * 84} ${y + 12} ${q * 44} ${y + 13}Q${q * 14} ${y + 12} ${q * 9} ${y - 9}Z`, mix(c, '#F2B8DA', 0.25), { sh: 6, hi: 4, in: D(poly([[q * 45 - 20, y + 16], [q * 45, y - 22], [q * 45 + 10, y - 22], [q * 45 - 10, y + 16]]), '#fff', 0.5) }) + L(`M${q * 9} ${y - 9}Q${q * 40} ${y - 22} ${q * 86} ${y - 15}`, '#DCE7EE', 5)).join('') + L(`M-10 ${y - 9}Q0 ${y - 14} 10 ${y - 9}`, '#DCE7EE', 5))
    case 'pixel': { const u = 11.5, on = ['111111111111111', '.111111.111111.', '..1111...1111..']; return arms + F(G(on.map((r, j) => [...r].map((v, i) => (v === '1' ? `<rect x="${(i - 7.5) * u}" y="${y - 20 + j * u}" width="${u + 0.6}" height="${u + 0.6}" fill="#1E2A36"/>` : '')).join('')).join('') + [[-5.5, 0.9], [-4.5, 1.9], [2.5, 0.9], [3.5, 1.9]].map(([a, b]) => `<rect x="${a * u}" y="${y - 20 + b * u - 10}" width="${u}" height="${u}" fill="#fff"/>`).join(''), 'rotate(-2)')) }
    case 'mono': return F(O(X, y, 33, '#E6F6FC', 0.4) + L(circ(X, y, 33), GOLD, 7.5) + L(circ(X, y, 36), dk(GOLD, 0.3), 2) + L(`M${X + 30} ${y + 15}Q${X + 52} ${y + 48} ${X + 34} ${y + 92}`, GOLD, 3.6) + shine(X - 6))
    default: return ''
  }
}

// ---------- hats (head space) ----------
const pom = (x: number, y: number, r: number, c = '#FBF4E6') => C(x, y, r, r, c, { sh: r * 0.32, hi: 0, dark: '#7FA3BA', in: brush(8, x - r, y - r, r * 2, r * 2, '#C9DCE6', 14, 9, 3, 0.55, 0.9) + brush(5, x - r, y - r, r * 2, r * 2, '#fff', 14, 11, 3, 0.9, 0.6) })
const fluff = (x0: number, x1: number, y: number, h: number, bow = 10, seed = 3, c = '#FBF4E6') => {
  const top: Pt[] = [], bot: Pt[] = [], N = 9
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = x0 + (x1 - x0) * t, b = Math.sin(Math.PI * t) * bow, w = i % 2 ? 3 : -2
    top.push([x, y - h / 2 - b + w]); bot.unshift([x, y + h / 2 - b * 0.9 - w])
  }
  return P(sm([...top, ...bot], true, 0.18), c, { sh: h * 0.17, hi: 0, dark: '#8FB4CB', in: brush(seed, x0, y - h, x1 - x0, h * 1.7, '#fff', 26, 15, 4, 0.8, 0.5) })
}
const hat = (k: string, c: string, a: string) => { const [b, f] = hats(k, c, a); return b + f }
/** A hat in two layers: what hides behind the head, and what sits on it. */
const hats = (k: string, c: string, a: string, v: V = V0): [string, string] => {
  const one = (s: string): [string, string] => ['', s], two = (o: { near: boolean; art: string }, s: string): [string, string] => (o.near ? ['', s + o.art] : [o.art, s]), sq = (x: number) => Math.sign(x || 1) * Math.max(0.3, Math.abs(x))
  switch (k) {
    case 'top': return one(G(
      P('M-104 -64Q0 -92 104 -64Q112 -50 96 -47Q0 -70 -96 -47Q-112 -50 -104 -64Z', dk(c, 0.42), { sh: 5, hi: 3 }) +
      P('M-68 -70Q-62 -130 -74 -196Q0 -216 74 -196Q62 -130 68 -70Q0 -88 -68 -70Z', dk(c, 0.42), { sh: 13, hi: 4, in: D('M-72 -72Q0 -96 72 -72L68 -108Q0 -130 -68 -108Z', a) + brush(4, -60, -190, 110, 70, lt(c, 0.4), 12, 26, 3, 0.25, 1.4) }) +
      E(0, -200, 66, 9, lt(dk(c, 0.42), 0.2), 0.55) + mark(v, G(item('holly', 0.5), at(44, -96)), 44, 78), 'rotate(5)'))
    case 'beanie': return one(P('M-96 -56Q-100 -168 0 -172Q100 -168 96 -56Q0 -88 -96 -56Z', c, { sh: 13, hi: 5, in: L('M-62 -58Q-66 -130 -22 -172M-30 -64Q-34 -130 -8 -172M4 -68Q4 -130 2 -172M36 -64Q40 -130 14 -172M66 -58Q70 -130 26 -172', dk(c, 0.3), 4.5, 0.5) + D('M-100 -108Q0 -146 100 -108L100 -126Q0 -164 -100 -126Z', a, 0.95) }) +
      P('M-103 -46Q-108 -80 -94 -84Q0 -112 94 -84Q108 -80 103 -46Q0 -78 -103 -46Z', lt(c, 0.12), { sh: 6, hi: 4, in: L(Array.from({ length: 15 }, (_, i) => `M${-98 + i * 14} -108l${(i - 7) * 0.8} 66`).join(''), dk(c, 0.32), 4, 0.45) }) + pom(0, -184, 31))
    case 'santa': {
      const p = 72 + v.a, tx = 132 * Math.sin((p * Math.PI) / 180), z = Math.cos((p * Math.PI) / 180), ty = -66 + 14 * Math.max(0, z), mid = tx * 0.62, tail = P(sm([[-44, -146], [-20, z < -0.25 ? -160 : -174], [18, z < -0.25 ? -166 : -186], [mid + 6, z < -0.25 ? -154 : -168], [tx + 10 * Math.sign(tx || 1), ty - 34], [tx + 4, ty + 6], [tx - 26 * Math.sign(tx || 1), ty - 4], [mid - 14 * Math.sign(tx || 1), -118], [6, -128]], true, 0.17), c, { sh: 11, hi: 5, in: L(`M10 -160Q${mid * 0.8} -146 ${tx * 0.86} ${ty - 26}`, dk(c, 0.36), 6, 0.4) }) + pom(tx, ty + 10, 25)
      const dome = P('M-92 -58Q-88 -150 -20 -170Q10 -178 40 -164Q92 -140 92 -58Q0 -90 -92 -58Z', c, { sh: 13, hi: 5 }) + fluff(-108, 108, -57, 40, 24)
      return z < -0.25 ? [tail, dome] : ['', dome + tail]
    }
    case 'beret': return one(P('M-100 -70Q-128 -124 -44 -150Q52 -172 110 -122Q134 -96 98 -72Q0 -104 -100 -70Z', c, { sh: 14, hi: 5, in: L('M-90 -104Q-20 -138 90 -118', dk(c, 0.3), 5, 0.35) }) + L('M22 -154q3 -13 12 -18', dk(c, 0.3), 9) + P('M-96 -56Q-98 -74 -92 -78Q0 -106 92 -78Q98 -74 96 -56Q0 -86 -96 -56Z', dk(c, 0.22), { sh: 4, hi: 2 }) + mark(v, G(item('star', 0.32), at(-52, -112, 1, -14)), -52, 112))
    case 'flaps': { const F = [-1, 1].map(q => knob(v, q * 90, 104, P(`M${q * 82} -70Q${q * 126} -50 ${q * 124} 14Q${q * 118} 46 ${q * 98} 40Q${q * 84} 26 ${q * 88} -30Z`, '#E9D6B8', { sh: 6, hi: 0, dark: '#9A7657', in: brush(9 + q, q > 0 ? 80 : -126, -70, 46, 110, '#FFF6E2', 22, 13, 3.5, 0.8, 1.2) }) + L(`M${q * 104} 40Q${q * 106} 62 ${q * 100} 78`, WOOD, 4.5) + O(q * 100, 82, 7, a), q * 104))
      return [F.filter(f => !f.near).map(f => f.art).join(''), F.filter(f => f.near).map(f => f.art).join('') + P('M-94 -60Q-98 -164 0 -168Q98 -164 94 -60Q0 -92 -94 -60Z', c, { sh: 13, hi: 5, in: L('M0 -168V-90', dk(c, 0.35), 4, 0.6) }) +
      P('M-104 -44Q-116 -104 -88 -118Q0 -140 88 -118Q116 -104 104 -44Q0 -80 -104 -44Z', '#E9D6B8', { sh: 7, hi: 0, dark: '#9A7657', in: brush(12, -108, -132, 210, 88, '#FFF6E2', 54, 15, 4, 0.75, 1.3) })] }
    case 'grad': { const b = (q: number, r = 142): Pt => [r * Math.sin((q + v.a) * Math.PI / 180), -124 + 0.34 * r * Math.cos((q + v.a) * Math.PI / 180)], [tx, ty] = b(48, 112), z = Math.cos((48 + v.a) * Math.PI / 180), tas = L(`M0 -126Q${tx * 0.7} ${ty - 14} ${tx} ${ty}Q${tx + 8} ${ty + 18} ${tx + 6} ${ty + 34}`, GOLD, 5) + P(`M${tx - 4} ${ty + 32}h20l5 40q-15 6 -30 0Z`, GOLD, { sh: 4, hi: 2, in: L(`M${tx + 1} ${ty + 38}v34M${tx + 7} ${ty + 38}v36M${tx + 13} ${ty + 38}v34`, dk(GOLD, 0.35), 2.4, 0.7) })
      return [z < -0.1 ? tas : '', P('M-90 -56Q-94 -108 -84 -116L84 -116Q94 -108 90 -56Q0 -88 -90 -56Z', dk(c, 0.45), { sh: 9, hi: 3 }) + P(poly([b(0), b(90), b(180), b(270)]), dk(c, 0.38), { sh: 6, hi: 4 }) + O(0, -126, 7, GOLD) + (z < -0.1 ? '' : tas)] }
    case 'bucket': return one(P('M-72 -84Q-76 -148 -58 -164Q0 -182 58 -164Q76 -148 72 -84Q0 -104 -72 -84Z', c, { sh: 11, hi: 5, in: L('M-74 -104Q0 -126 74 -104', a, 9, 0.95) }) + P('M-74 -96Q0 -120 74 -96Q112 -72 126 -34Q0 -84 -126 -34Q-112 -72 -74 -96Z', c, { sh: 8, hi: 5, in: L('M-100 -62Q0 -106 100 -62M-112 -48Q0 -94 112 -48', dk(c, 0.3), 3, 0.5, ' stroke-dasharray="9 8"') }))
    case 'sidara': return one(G(P('M-98 -56Q-116 -92 -84 -128Q-52 -176 -6 -186Q34 -178 74 -132Q112 -92 98 -56Q0 -92 -98 -56Z', '#2B3340', { sh: 13, hi: 4, light: '#7E93A6', in: P('M-104 -52Q-66 -124 -6 -150Q58 -124 108 -52L108 -40L-104 -40Z', '#343E4D', { sh: 5, hi: 4, light: '#8FA5B8' }) + brush(8, -90, -176, 180, 110, '#8FA5B8', 22, 22, 3, 0.2, 0.9) }) + mark(v, L('M-6 -186Q-2 -168 -6 -150', '#1C232D', 4.5, 0.8), -6, 26), `rotate(${-5 * v.c})`))
    case 'charawiya': {
      const net = (x: number, y: number, w: number, h: number) => { let d = ''; for (let i = -h; i < w + h; i += 17) d += `M${x + i} ${y}l${h} ${h}M${x + i} ${y + h}l${h} ${-h}`; return L(d, c, 3.6, 0.85) }
      const T = knob(v, 78, 108, P('M84 -86Q132 -76 132 -20Q134 18 116 46Q106 20 96 24Q100 -30 78 -62Z', CREAM, { sh: 7, hi: 0, dark: '#A58C86', in: net(60, -90, 90, 140) }), 106), K = knob(v, 50, 114, P(sm([[74, -108], [104, -110], [112, -84], [92, -66], [70, -80]]), CREAM, { sh: 5, hi: 0, dark: '#A58C86', in: net(60, -120, 70, 70) }), 90)
      return [(T.near ? '' : T.art) + (K.near ? '' : K.art), (T.near ? T.art : '') + P('M-88 -86Q-70 -152 0 -154Q70 -152 88 -86Q0 -112 -88 -86Z', CREAM, { sh: 9, hi: 0, dark: '#A58C86', in: net(-100, -160, 210, 90) }) +
        P('M-104 -44Q-118 -92 -78 -112Q0 -146 84 -108Q116 -88 104 -44Q0 -78 -104 -44Z', CREAM, { sh: 8, hi: 0, dark: '#A58C86', in: net(-120, -150, 250, 120) + L('M-108 -62Q-20 -104 100 -96M-100 -90Q0 -112 106 -66', '#8E5F62', 5, 0.55) }) + (K.near ? K.art : '')]
    }
    case 'crown': return one(P('M-82 -58L-98 -142L-52 -108L-30 -168L0 -116L30 -168L52 -108L98 -142L82 -58Q0 -84 -82 -58Z', GOLD, { sh: 9, hi: 5, dark: '#A9582A', in: D('M-90 -58Q0 -88 90 -58L88 -80Q0 -108 -88 -80Z', '#D98F2F', 0.8) }) + [[-98, -146], [-30, -174], [30, -174], [98, -146]].map(([x, y]) => C(x, y, 10, 10, c, { sh: 3, hi: 0 }) + O(x - 3, y - 3, 2.6, '#fff', 0.8)).join('') + [[-52, -82], [0, -90], [52, -82]].map(([x, y], i) => P(poly([[x, y - 12], [x + 11, y], [x, y + 12], [x - 11, y]]), i === 1 ? c : '#7FC1DB', { sh: 3, hi: 2 })).join(''))
    case 'chef': return one(P(sm([[-72, -84], [-108, -122], [-92, -176], [-44, -184], [0, -210], [50, -186], [98, -172], [108, -120], [72, -84], [0, -96]], true, 0.2), '#FFFDF8', { sh: 14, hi: 0, dark: '#A8C6D8', in: L('M-40 -100Q-50 -140 -44 -170M4 -104Q2 -150 4 -186M44 -100Q56 -140 50 -170', '#B9D0DE', 5, 0.8) }) + P('M-88 -54Q-92 -98 -84 -104Q0 -128 84 -104Q92 -98 88 -54Q0 -86 -88 -54Z', '#FFFDF8', { sh: 7, hi: 0, dark: '#A8C6D8' }))
    case 'party': return one(G(P('M-62 -74Q-30 -140 4 -222Q36 -140 66 -72Q0 -96 -62 -74Z', c, { sh: 10, hi: 5, in: [[-22, -104], [22, -112], [0, -146], [-8, -182], [34, -86], [16, -160], [-40, -86]].map(([x, y], i) => mark(v, O(x, y, 8, i % 2 ? a : CREAM), x, (y + 232) * 0.46)).join('') }) + pom(4, -224, 17, a) + fluff(-74, 78, -76, 17, 18, 2, CREAM), `rotate(${9 * v.c})`))
    case 'bow': return one(G(G(P('M0 0Q-40 -58 -82 -46Q-100 0 -80 42Q-40 50 0 0Z', c, { sh: 9, hi: 5, in: L('M-10 0Q-44 -18 -66 -16M-10 2Q-44 14 -62 20', dk(c, 0.34), 4.5, 0.6) }) + P('M0 0Q40 -58 82 -46Q100 0 80 42Q40 50 0 0Z', c, { sh: 9, hi: 5, in: L('M10 0Q44 -18 66 -16M10 2Q44 14 62 20', dk(c, 0.34), 4.5, 0.6) }) + R(-17, -21, 34, 42, 13, lt(c, 0.12), { sh: 5, hi: 3 }), `scale(${sq(v.c)} 1)`), at(-34 * v.c + 20 * v.s, -112, 0.98, -10 * v.c)))
    case 'pot': { const N = knob(v, -90, 100, L('M-84 -112Q-126 -96 -108 -34', '#5E7C92', 5.5), -100); return [N.near ? '' : N.art, G(P('M-86 -62L-66 -176Q0 -194 66 -176L86 -62Q0 -88 -86 -62Z', '#9FB4C1', { sh: 15, hi: 6, dark: '#46647C', in: L('M-82 -92Q0 -116 82 -92M-74 -138Q0 -160 74 -138', '#5E7C92', 4.5, 0.6) + brush(7, -60, -172, 40, 90, '#E8F2F7', 9, 40, 6, 0.5, 1.45) }) + P('M-94 -52Q-96 -70 -86 -72Q0 -98 86 -72Q96 -70 94 -52Q0 -80 -94 -52Z', '#B9CAD4', { sh: 4, hi: 3, dark: '#46647C' }) + (N.near ? N.art : '') + snowcap(-62, -178, 58, -180, 24, 4), 'rotate(-6)')] }
    case 'cap': {
      // the peak is a half disc in plan, so it swings round like a real one
      const f = 34 + v.a, r = (b: number, d: number, up = 0): Pt => [d * Math.sin(((b + f) * Math.PI) / 180), -64 - up + 0.27 * d * Math.cos(((b + f) * Math.PI) / 180)], B = [-78, -52, -26, 0, 26, 52, 78], z = Math.cos((f * Math.PI) / 180)
      const peak = P(sm([...B.map(b => r(b, 100 + 62 * Math.cos((b * Math.PI) / 180) ** 0.6)), ...[70, 35, 0, -35, -70].map(b => r(b, 66, 16))], true, 0.17), lt(c, 0.08), { sh: 7, hi: 4, in: L(sm(B.map(b => r(b, 92 + 56 * Math.cos((b * Math.PI) / 180) ** 0.6)), false), CREAM, 2.6, 0.6, ' stroke-dasharray="7 6"') })
      const dome = P('M-92 -56Q-98 -160 0 -166Q98 -160 92 -56Q0 -88 -92 -56Z', c, { sh: 13, hi: 5, in: L('M0 -166Q-6 -120 -2 -72M-10 -164Q-62 -130 -66 -62M10 -164Q62 -130 66 -62', dk(c, 0.35), 4, 0.5) + L('M-6 -164Q-16 -120 -12 -74', CREAM, 2.4, 0.5, ' stroke-dasharray="6 5"') }) + C(0, -167, 9, 6, dk(c, 0.2), { sh: 2, hi: 1 }) + mark(v, P(starPath(24, 0.42, 6, 4, -112), a, { sh: 4, hi: 3 }), 4, 94)
      return z < -0.12 ? [peak, dome] : ['', peak + dome]
    }
    case 'bunny': return one([-1, 1].map(q => G(P('M-20 0Q-32 -60 -16 -104Q0 -128 16 -104Q32 -60 20 0Z', c, { sh: 8, hi: 5, in: v.c < 0 ? '' : P('M-9 -8Q-16 -56 -7 -88Q0 -102 7 -88Q16 -56 9 -8Z', '#F6B8B3', { sh: 4, hi: 2 }) }), `translate(${q * 48 * v.c} -146) rotate(${q * 15 * v.c}) scale(${Math.max(0.6, Math.abs(v.c))} 1)`)).join('') + P('M-98 -52Q-102 -166 0 -170Q102 -166 98 -52Q0 -86 -98 -52Z', c, { sh: 13, hi: 6, in: brush(5, -90, -160, 170, 100, lt(c, 0.5), 30, 13, 3.4, 0.4, 1.1) }) + fluff(-106, 106, -58, 32, 25, 5, lt(c, 0.6)))
    case 'frog': return one(P('M-100 -48Q-110 -152 0 -156Q110 -152 100 -48Q0 -84 -100 -48Z', '#7FB45C', { sh: 13, hi: 6 }) + [-1, 1].sort((p, q) => q * v.s - p * v.s).map(q => G(C(q * 54, -150, 32, 32, '#7FB45C', { sh: 8, hi: 5 }) + plate(v, C(q * 54, -152, 20, 20, '#FDFCF8', { sh: 4, hi: 0, dark: '#8FB4CB' }) + C(q * 52, -150, 11, 12, COAL, { sh: 2, hi: 0 }) + O(q * 52 - 4, -155, 4, '#fff'), 0), v.a ? `translate(${q * 54 * (v.c - 1)} 0)` : 'translate(0 0)')).join('') + mark(v, L('M-34 -98Q0 -80 34 -98', '#3E6B34', 6), 0, 98) + mark(v, E(-62, -98, 13, 8, '#F28F8B', 0.7), -62, 100) + mark(v, E(62, -98, 13, 8, '#F28F8B', 0.7), 62, 100))
    case 'cowboy': return one(P('M-66 -62Q-70 -160 -46 -176Q-20 -160 0 -176Q20 -160 46 -176Q70 -160 66 -62Q0 -82 -66 -62Z', c, { sh: 12, hi: 5, in: D('M-70 -84Q0 -112 70 -84L68 -108Q0 -134 -68 -108Z', dk(c, 0.5)) + mark(v, P(starPath(11, 0.5, 5, 0, -110), GOLD, { sh: 2, hi: 0 }), 0, 66) }) + P('M-150 -96Q-128 -60 -92 -62Q0 -100 92 -62Q128 -60 150 -96Q158 -44 100 -40Q0 -72 -100 -40Q-158 -44 -150 -96Z', c, { sh: 9, hi: 5, in: L('M-138 -72Q-100 -46 -88 -50Q0 -84 88 -50Q100 -46 138 -72', CREAM, 2.8, 0.6, ' stroke-dasharray="8 6"') }))
    default: return ['', '']
  }
}
const ears = (k: string, c: string, hatK: string) => earParts(k, c, hatK).join('')
const earParts = (k: string, c: string, hatK: string, v: V = V0): [string, string] => {
  const top = hatK === 'none' || hatK === 'bow' ? -122 : -108, bandK = v.a ? Math.max(0.08, Math.abs(v.c)) : 1, band = (s: string) => (v.a ? G(s, `scale(${bandK.toFixed(3)} 1)`) : s)
  const cups = (f: (q: number) => string, x = 112, b = ''): [string, string] => { const F = [-1, 1].map(q => knob(v, q * 90, x, f(q), q * x)); return [F.filter(o => !o.near).map(o => o.art).join(''), b + F.filter(o => o.near).map(o => o.art).join('')] }
  if (k === 'phones') return cups(q => R(q * 112 - 21, -40, 42, 68, 19, c, { sh: 7, hi: 4 }) + R(q * 112 + (q > 0 ? -24 : 10), -31, 14, 50, 7, COAL, { sh: 2, hi: 0 }), 112, band(L(`M-112 -8Q-122 ${top} 0 ${top}Q122 ${top} 112 -8`, dk(c, 0.35), 15) + L(`M-108 -30Q-108 ${top + 3} 0 ${top - 3}`, lt(c, 0.35), 4, 0.6)))
  if (k === 'muffs') return cups(q => C(q * 112, 0, 33, 34, lt(c, 0.28), { sh: 7, hi: 0, in: brush(4 + q, q * 112 - 34, -36, 68, 70, '#FFF6E2', 28, 13, 3.4, 0.55, 0.9) }), 112, band(L(`M-110 -8Q-122 ${top} 0 ${top}Q122 ${top} 110 -8`, dk(c, 0.3), 10)))
  if (k === 'buds') return cups(q => R(q * 108 - 8, 4, 16, 34, 8, '#FDFCF8', { sh: 4, hi: 0, dark: '#8FB4CB' }) + C(q * 107, 2, 14, 13, '#FDFCF8', { sh: 4, hi: 0, dark: '#8FB4CB' }) + O(q * 110, 2, 4, COAL), 108)
  return ['', '']
}

// ---------- cloth ----------
const pattern = (k: string, c: string, a: string, x: number, y: number, w: number, h: number) => {
  let d = ''
  switch (k) {
    case 'knit': for (let i = 0; i < w; i += 11) d += `M${x + i} ${y}l5 ${h}`; return L(d, dk(c, 0.3), 3, 0.45)
    case 'stripe': { let s = ''; for (let i = 0; i < w; i += 46) s += D(poly([[x + i, y], [x + i + 22, y], [x + i + 26, y + h], [x + i + 4, y + h]]), CREAM); return s }
    case 'plaid': { let s = ''; for (let i = 4; i < w; i += 40) s += D(rr(x + i, y, 15, h, 0), dk(c, 0.45), 0.5) + L(`M${x + i + 27} ${y}v${h}`, a, 3.4, 0.9); for (let j = 6; j < h; j += 30) s += D(rr(x, y + j, w, 10, 0), dk(c, 0.45), 0.42) + L(`M${x} ${y + j + 18}h${w}`, a, 2.6, 0.75); return s }
    case 'dots': { let s = ''; for (let j = 0, q = 0; j < h; j += 20, q++) for (let i = 0; i < w; i += 26) s += O(x + i + (q % 2) * 13, y + j + 8, 5, CREAM); return s }
    case 'shemagh': for (let i = -h; i < w + h; i += 15) d += `M${x + i} ${y}l${h} ${h}M${x + i} ${y + h}l${h} ${-h}`; return L(d, c, 3.4, 0.9)
    case 'nordic': { let s = ''; for (let j = 8; j < h; j += 40) { let z = `M${x} ${y + j}`; for (let i = 0; i < w; i += 11) z += `l5.5 ${(i / 11) % 2 ? -7 : 7}l5.5 0`; s += L(z, CREAM, 3.4); for (let i = 6; i < w; i += 24) s += L(`M${x + i} ${y + j + 20}h9M${x + i + 4.5} ${y + j + 15.5}v9`, a, 3.4) } return s }
    case 'star': { let s = ''; for (let j = 10, q = 0; j < h; j += 28, q++) for (let i = 8; i < w; i += 36) s += D(starPath(8.5, 0.48, 5, x + i + (q % 2) * 18, y + j), a); return s }
  }
  return ''
}
const scarf = (k: string, c: string, a: string, w: number, y: number) => scarfs(k, c, a, w, y).join('')
const PITCH: Record<string, number> = { knit: 11, stripe: 46, plaid: 40, dots: 26, shemagh: 15, nordic: 24, star: 36 }
const scarfs = (k: string, c: string, a: string, w: number, y: number, v: V = V0): [string, string] => {
  if (k === 'none') return ['', '']
  if (k === 'tie') return ['', (v.a ? L(`M${-w * 0.96} ${y - 4}Q0 ${y + 40} ${w * 0.96} ${y - 4}`, dk(c, 0.12), 13) : '') + plate(v, G(P('M0 0Q-34 -40 -66 -32Q-76 0 -64 32Q-32 38 0 0Z', c, { sh: 7, hi: 4 }) + P('M0 0Q34 -40 66 -32Q76 0 64 32Q32 38 0 0Z', c, { sh: 7, hi: 4 }) + [[-46, -8], [-36, 14], [46, -8], [38, 14]].map(([p, q]) => O(p, q, 5, CREAM)).join('') + R(-14, -17, 28, 34, 10, dk(c, 0.15), { sh: 4, hi: 3 }), at(4, y + 14, Math.max(0.8, w / 118))), w * 0.98)]
  const base = k === 'shemagh' ? CREAM : c
  const t = 27 + w * 0.17, W0 = w + 12
  const tail = (x: number, yy: number, len: number, r: number, seed: number) => {
    const tw = 26 + w * 0.2
    let fr = ''
    for (let i = 0; i < 6; i++) fr += `M${-tw / 2 + 4 + i * ((tw - 8) / 5)} ${len - 3}l${(i % 3) - 1} 17`
    return G(L(fr, dk(base, 0.18), 5) + P(sm([[-tw / 2, -8], [tw / 2, -8], [tw / 2 + 3, len * 0.5], [tw / 2, len], [-tw / 2, len], [-tw / 2 - 2, len * 0.5]], true, 0.08), base, { sh: 6, hi: 3, in: k === 'stripe' ? G(pattern(k, c, a, 0, -tw, len + 20, tw * 2), 'rotate(90)') : pattern(k, c, a, -tw / 2 - 2, -8, tw + 6, len + 10) }), at(x, yy, 1, r), 'class="swg"')
  }
  const wrap = `M${-W0} ${y - 14}Q0 ${y + 34} ${W0} ${y - 14}Q${W0 + 9} ${y + t * 0.3} ${W0 - 8} ${y + t * 0.75}Q0 ${y + t + 40} ${-W0 + 8} ${y + t * 0.75}Q${-W0 - 9} ${y + t * 0.3} ${-W0} ${y - 14}Z`
  // the weave slides round with the neck
  const pit = PITCH[k] ?? 1, slip = v.a ? ((((v.a / 360) * Math.round((W0 * 4) / pit) * pit) % pit) + pit) % pit - pit : 0
  const kx = -w * 0.42, knot = P(sm([[kx - 23, y + t * 0.32], [kx + 14, y + t * 0.3], [kx + 28, y + t * 0.85], [kx + 8, y + t * 1.25], [kx - 25, y + t * 1.1], [kx - 32, y + t * 0.7]]), base, { sh: 6, hi: 4, in: pattern(k, c, a, kx - 36, y, 74, t * 1.6) })
  const T = knob(v, -24, W0 * 0.98, tail(kx - 6, y + t * 0.95, 78 + w * 0.36, 10, 1) + tail(kx + 22, y + t * 0.98, 58 + w * 0.32, -9, 2), kx, 0.7), N = knob(v, -24, W0 * 0.98, knot, kx, 0.7)
  return [T.near ? '' : T.art, (T.near ? T.art : '') + P(wrap, base, { sh: 9, hi: 5, in: pattern(k, c, a, -W0 - 10 + slip, y - 20, W0 * 2 + 20 - slip, t + 62) + L(`M${-W0} ${y + t * 0.32}Q0 ${y + t * 0.4 + 40} ${W0} ${y + t * 0.32}`, dk(base, 0.4), 3.4, 0.3) }) + (N.near ? N.art : '')]
}

const buttons = (k: string, pts: Pt[], s: number, a: string, v: V = V0, R0: (y: number) => number = () => 200) => pts.map(([x, y], i) => {
  const c = ['#C93F42', '#F0B94A', '#2A6B5C', '#7FC1DB', '#7C3F63'][i % 5]
  let g = ''
  switch (k) {
    case 'coal': g = C(0, 0, 13, 12, COAL, { sh: 3, hi: 1.5, seed: i + 2, light: '#8FA5B8' }); break
    case 'color': g = C(0, 0, 14.5, 14.5, c, { sh: 4, hi: 2.4 }) + L(circ(0, 0, 9.5), dk(c, 0.35), 2, 0.7) + O(-3.2, 0, 2.2, dk(c, 0.6)) + O(3.2, 0, 2.2, dk(c, 0.6)); break
    case 'heart': g = P(heartPath(15), a, { sh: 4, hi: 2.4 }); break
    case 'star': g = P(starPath(18, 0.52), a, { sh: 4, hi: 2.4 }); break
    case 'wood': g = C(0, 0, 15, 15, '#B98255', { sh: 4, hi: 2.4, in: L(circ(0, 0, 9), '#7C4E31', 2, 0.6) }) + L('M-4 -4L4 4M4 -4L-4 4', CREAM, 2.8); break
    case 'bell': g = C(0, 0, 14.5, 14.5, GOLD, { sh: 4, hi: 2.4, dark: '#A9582A' }) + L('M-8 3H8', '#7C4A22', 3) + O(0, 6, 3, '#7C4A22'); break
  }
  return mark(v, G(g, at(x, y, s)), x, R0(y))
}).join('')

export const elbow = (x0: number, y0: number, x1: number, y1: number, bend: number): Pt => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; return [(x0 + x1) / 2 - (dy / l) * bend, (y0 + y1) / 2 + (dx / l) * bend] }
const twig = (x0: number, y0: number, x1: number, y1: number, bend: number) => {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, [cx, cy] = elbow(x0, y0, x1, y1, bend)
  const a = Math.atan2(y1 - cy, x1 - cx), fx = (q: number, r: number) => `M${x1.toFixed(1)} ${y1.toFixed(1)}l${(Math.cos(a + q) * r).toFixed(1)} ${(Math.sin(a + q) * r).toFixed(1)}`
  const d = `M${x0} ${y0}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`
  const fg = fx(-0.75, 40) + fx(0.02, 46) + fx(0.75, 36)
  const kx = x0 + (x1 - x0) * 0.62 - (dy / l) * bend * 0.45, ky = y0 + (y1 - y0) * 0.62 + (dx / l) * bend * 0.45
  const side = `M${kx.toFixed(1)} ${ky.toFixed(1)}l${(Math.cos(a - 0.95) * 30).toFixed(1)} ${(Math.sin(a - 0.95) * 30).toFixed(1)}`
  return L(d, '#5C3A2B', 16) + L(fg + side, '#5C3A2B', 9) + G(L(d, '#9A6A4B', 6, 0.9) + L(fg, '#9A6A4B', 3, 0.8), 'translate(-2.4 -3)')
}
const mitten = (x: number, y: number, ang: number, c: string, flip: boolean) => G(
  P(sm([[-20, 2], [-24, -30], [-12, -56], [12, -58], [25, -32], [20, 2]]), c, { sh: 6, hi: 4, in: D(starPath(11, 0.45, 6, 0, -30), CREAM, 0.95) }) +
  P(sm([[16, -8], [34, -30], [44, -22], [34, 0], [18, 8]]), c, { sh: 4, hi: 3 }) + fluff(-26, 26, 6, 19, 0, 2), `${at(x, y, 1.12, ang)}${flip ? ' scale(-1 1)' : ''}`)

export type Hand = { p: Pt; bend: number; ang: number; front?: boolean }
export const handsOf = (m: Man, B: Body): [Hand, Hand] => {
  const sw = B.sh.w, sy = B.sh.y
  const up = (q: number): Hand => ({ p: [q * (sw + 92), sy - 128], bend: q * 26, ang: q * 24 }), down = (q: number): Hand => ({ p: [q * (sw + 86), sy + 46], bend: q * -22, ang: q * 108 }), shrug = (q: number): Hand => ({ p: [q * (sw + 104), sy - 34], bend: q * -40, ang: q * 52 })
  switch (m.arms) {
    case 'hug': return [{ p: [-58, sy + 82], bend: 34, ang: 78, front: true }, { p: [58, sy + 82], bend: -34, ang: -78, front: true }]
    case 'cheer': return [up(-1), up(1)]
    case 'shrug': return [shrug(-1), shrug(1)]
    case 'wave': return [down(-1), up(1)]
    default: return [down(-1), down(1)]
  }
}
/** Pivot and grab circle of each adjustable piece, in head space (112 units = half a head). */
type Face2 = 'eyes' | 'mouth' | 'nose' | 'glasses' | 'hat'
export const HEADP: Record<Face2, { px: number; py: number; cx: number; cy: number; r: number }> = { eyes: { px: 0, py: -14, cx: 0, cy: -14, r: 66 }, mouth: { px: 0, py: 46, cx: 0, cy: 46, r: 46 }, nose: { px: 6, py: 12, cx: 30, cy: 14, r: 52 }, glasses: { px: 0, py: -13, cx: 0, cy: -13, r: 92 }, hat: { px: 0, py: -62, cx: 0, cy: -118, r: 104 } }
const adjusted = (m: Man, part: Adj, art: string, px: number, py: number, v: V = V0) => { const a = m.adj[part]; return a ? G(art, `translate(${px + (part === 'hold' ? a[0] : part === 'hat' ? a[0] * 0.9 : 104 * Math.sin((a[0] * Math.PI) / 180)) * v.c} ${py + a[1]}) rotate(${a[3]}) scale(${a[2]}) translate(${-px} ${-py})`) : art }
/** Arms spread sideways at rest; a little reach forward keeps them readable in profile. */
const swing = (h: Hand, x0: number, v: V): Hand => (v.a ? { ...h, p: [h.p[0] * v.c + (h.front ? Math.abs(x0) * 1.02 : 46) * v.s, h.p[1]], bend: h.bend * v.c, ang: h.ang * (0.35 * Math.sign(v.c || 1) + 0.65 * v.c) } : h)
export const holdSpot = (m: Man, B: Body, v = view(m.a)): Pt => (m.arms === 'hug' ? [B.sh.w * 1.02 * v.s, B.sh.y + 78] : swing(handsOf(m, B)[0], B.sh.w, v).p)
/** Half-width of the body at a height, following whichever ball is widest there. */
export const girth = (B: Body, y: number) => { let r = 0, x = 0; for (const b of [...B.balls, B.head]) { const t = (y - b[1]) / b[3]; if (Math.abs(t) < 1) { const w = b[2] * Math.sqrt(1 - t * t); if (w > r) { r = w; x = b[0] } } } return { r, x } }
/** Where an adjustable piece sits in the scene, and how scene pixels map back to its own units. */
export const partFrame = (m: Man, part0: Adj, W: number, H: number) => {
  const part = (part0 === 'hold' || part0 in HEADP ? part0 : 'eyes') as Face2 | 'hold', B = bodyOf(m), a = m.adj[part] ?? [0, 0, 1, 0, 0], S = B.k * m.s, ox = m.x * W, oy = m.y * H
  if (part === 'hold') { const [x, y] = holdSpot(m, B); return { x: ox + (x + a[0]) * S, y: oy + (y + a[1] - 10) * S, r: 78 * a[2] * S, unit: S, tilt: 0, a } }
  const V1 = view(m.a), q = { ...HEADP[part], px: HEADP[part].px * V1.c + (part === 'hat' ? 0 : 100 * V1.s), cx: HEADP[part].cx * V1.c + (part === 'hat' ? 0 : 100 * V1.s) }, u = B.head[2] / 112, t = (B.tilt * V1.c * Math.PI) / 180, rot = (a[3] * Math.PI) / 180, vx = (q.cx - q.px) * a[2], vy = (q.cy - q.py) * a[2], lx = q.px + a[0] + vx * Math.cos(rot) - vy * Math.sin(rot), ly = q.py + a[1] + vx * Math.sin(rot) + vy * Math.cos(rot)
  return { x: ox + (B.head[0] + (lx * Math.cos(t) - ly * Math.sin(t)) * u) * S, y: oy + (B.head[1] + (lx * Math.sin(t) + ly * Math.cos(t)) * u) * S, r: q.r * a[2] * u * S, unit: u * S, tilt: B.tilt * V1.c, a }
}

/** Layer order: back arm → balls → shoes → outfit → extras → buttons → head (ears, face, glasses, hat) → scarf → front arm / held item. */
/** The carrot points out of the face, a touch to the viewer's right even head-on, so turning it is a real swing. */
const noseAt = (k: string, v: V) => {
  if (!v.a) return nose(k)
  if (v.c < -0.62) return ''
  const bx = 104 * v.s
  if (k === 'cherry') return mark(v, nose(k), 4, 112)
  const q = Math.sin(((v.a + 50) * Math.PI) / 180) / Math.sin((50 * Math.PI) / 180), f = Math.abs(q)
  return (f < 0.8 ? C(bx + 2, 12, 15.5, 16, CAR, { sh: 4, hi: 2, dark: '#B23F1C', light: '#FFC98A' }) : '') + G(noseArt(k), `translate(${bx.toFixed(1)} 0) scale(${(Math.sign(q || 1) * Math.max(0.12, f)).toFixed(3)} 1)`) + (f < 0.35 ? C(bx + q * 60, 16, 7, 7, lt(CAR, 0.25), { sh: 2, hi: 0 }) : '')
}
export const man = (m: Man, o: { anim?: boolean } = {}) => {
  const B = bodyOf(m), c = DYES[m.hatC as Dye], sc = DYES[m.scarfC as Dye], a = DYES[m.accent as Dye], oc = DYES[m.outfitC as Dye]
  const v = view(m.a), [hx, hy, hrx] = B.head, u = hrx / 112, sw = B.sh.w, sy = B.sh.y, mc = sc, [l, r] = handsOf(m, B).map(h => swing(h, B.sh.w, v))
  const cls = (n: string) => (o.anim ? `class="${n}"` : '')
  const wear = outfit(m.outfit, oc, a, { balls: B.wear.map(i => B.balls[i]), hem: B.hem, neck: B.neck }, v)
  const arm = (h: Hand, q: number) => {
    const x0 = q * sw * (h.front ? 0.93 : 0.8) * v.c + (h.front ? sw * 0.35 : 0) * v.s, y0 = sy + (h.front ? 14 : 10), w = m.body === 'tiny' ? 46 : m.body === 'round' ? 58 : 46
    return twig(x0, y0, h.p[0], h.p[1], h.bend) + sleeve(m.outfit, oc, a, [x0, y0], elbow(x0, y0, h.p[0], h.p[1], h.bend), h.p, w)
  }
  const mit = (h: Hand, q: number) => (m.hands === 'mitten' ? mitten(h.p[0], h.p[1] + (h.front ? 0 : 4), h.ang, mc, q > 0 ? !h.front : !!h.front) : '')
  const held = m.hold !== 'none', holdAt = holdSpot(m, B), H0 = HOLD_AT[m.hold] ?? { x: 0, y: 0, s: 1 }
  const heldArt = held ? adjusted(m, 'hold', G(item(m.hold, 1), `translate(${holdAt[0]} ${holdAt[1]}) scale(${H0.s * (m.arms === 'hug' ? 1.12 : 1)}) translate(${-H0.x} ${-H0.y})`), holdAt[0], holdAt[1]) : ''

  // Which side is each arm on? Beyond the shoulder line it goes behind the body, nearer it comes in front.
  const side = (q: number, h: Hand) => (h.front ? (v.c > -0.15 ? 1 : -1) : -q * v.s > 0.3 ? 1 : -1), G1 = (y: number) => girth(B, y).r * 0.98
  const armL = arm(l, -1), armR = arm(r, 1), wavy = m.arms === 'wave' || m.arms === 'cheer'
  const right = r.front ? armR + mit(r, 1) : `<g ${cls(wavy ? 'wav' : '')} style="transform-origin:${sw * 0.8 * v.c}px ${sy + 10}px">${armR}${mit(r, 1)}</g>`
  const grip = !held ? '' : m.hands === 'mitten' ? mitten(l.p[0] - 2, l.p[1] + 34, l.ang * 0.2, mc, true) + heldArt : heldArt + L(`M${l.p[0] + 26} ${l.p[1] + 8}q-22 -12 -42 -4M${l.p[0] + 24} ${l.p[1] + 14}q-20 0 -38 8`, '#5C3A2B', 9)
  const left = l.front ? heldArt + armL + mit(l, -1) : armL + (held ? '' : mit(l, -1)), sl = side(-1, l), sr = side(1, r)
  const shoes = feet(m.feet, a, oc, B.balls[0], v), shoesBack = v.c < -0.2
  const [scB, scF] = scarfs(m.scarf, sc, a, B.neck.w, B.neck.y, v)
  let s = `<ellipse cx="0" cy="2" rx="${B.balls[0][2] * 1.25}" ry="34" fill="url(#gs)"/>` + scB
  s += (sl < 0 ? left + (l.front ? '' : v.a && v.s < -0.3 ? grip : '') : '') + (sr < 0 ? right : '') + (shoesBack ? shoes : '')
  B.balls.forEach((b, i) => { s += ball(b, i * 3 + 2) })
  const [, , bw] = B.balls[0]
  s += spec(-bw * 0.72, 5, bw * 0.42, 17, 0, 0.6) + spec(bw * 0.74, 7, bw * 0.44, 19, 0, 0.6) + ao(0, 2, bw * 0.62, 11, 0.5)
  s += wear.back + (shoesBack ? '' : shoes) + wear.front

  // extras
  const ch = B.chest
  const cr = G1(ch.y)
  if (m.extra === 'bag') {
    const bow = (sgn: number) => `M${ch.w * 0.62 * v.c} ${ch.y - ch.w * 0.52}Q${ch.w * 0.1 * v.c + sgn * cr * 1.3 * v.s} ${ch.y + 10} ${-ch.w * 0.62 * v.c} ${ch.y + ch.w * 0.5}`, d = bow(v.c >= 0 ? 1 : -1)
    const K = knob(v, -58, ch.w * 0.74, G(R(-46, -8, 92, 74, 14, '#A7683F', { sh: 8, hi: 4 }) + P('M-48 -10H48V22Q0 48 -48 22Z', '#C07F4E', { sh: 5, hi: 3 }) + R(-10, 20, 20, 22, 5, GOLD, { sh: 3, hi: 2 }), at(-ch.w * 0.62, ch.y + ch.w * 0.5, 0.9, 8)), -ch.w * 0.62, 0.7)
    s = (K.near ? '' : K.art) + s + L(d, dk('#A7683F', 0.12), 15) + L(d, '#C98B5A', 5, 0.8) + (K.near ? K.art : '')
  }
  if (m.extra === 'medal') s += mark(v, G(P('M-34 -78L-12 -78L10 0L-10 8Z', CRAN, { sh: 4, hi: 0 }) + P('M34 -78L12 -78L-10 0L10 8Z', '#2B4A6F', { sh: 4, hi: 0 }) + C(0, 26, 33, 33, GOLD, { sh: 8, hi: 4, dark: '#A9582A', in: L(circ(0, 26, 24), '#B8762E', 3, 0.7) }) + P(starPath(17, 0.5, 5, 0, 27), CREAM, { sh: 3, hi: 0 }), at(ch.x + 34, ch.y + 4)), ch.x + 34, cr)
  if (m.extra === 'lights') for (let j = 0; j < 2; j++) {
    const y = (q: number) => ch.y + (j ? 44 : -36) + (j ? 48 : 60) * Math.cos(q) + 10 * Math.sin(2 * (q - (v.a * Math.PI) / 180) + j), R1 = Math.max(ch.w * 0.98, cr), col = ['#F0B94A', '#C93F42', '#7FC1DB', '#EE9C96', '#8DA653']
    s += L(sm(Array.from({ length: 9 }, (_, i) => { const q = ((i - 4) / 4) * 1.5; return [R1 * Math.sin(q), y(q)] as Pt }), false), '#2D5148', 5)
    for (let i = 0; i < 11; i++) { const q = ((i * 360) / 11 + j * 16 + v.a) * (Math.PI / 180); if (Math.cos(q) < 0.12) continue; const x = R1 * Math.sin(q), yy = y(q) + 12; s += `<g ${cls('twk')} style="animation-delay:${(i * 0.31 + j * 0.2).toFixed(2)}s">${glow(x, yy + 6, 32)}</g>` + P(sm([[x - 5, yy - 6], [x + 5, yy - 6], [x + 9, yy + 6], [x, yy + 18], [x - 9, yy + 6]]), col[(i + j * 2) % 5], { sh: 2.5, hi: 2 }) }
  }
  if (m.extra === 'apron') s += plate(v, P(`M${-ch.w * 0.42} ${ch.y - ch.w * 0.36}Q0 ${ch.y - ch.w * 0.24} ${ch.w * 0.42} ${ch.y - ch.w * 0.36}L${ch.w * 0.52} ${ch.y + ch.w * 0.1}Q${ch.w * 0.7} ${ch.y + ch.w * 0.4} ${ch.w * 0.6} ${ch.y + ch.w * 0.68}Q0 ${ch.y + ch.w * 0.86} ${-ch.w * 0.6} ${ch.y + ch.w * 0.68}Q${-ch.w * 0.7} ${ch.y + ch.w * 0.4} ${-ch.w * 0.52} ${ch.y + ch.w * 0.1}Z`, a, { sh: 8, hi: 4, in: pattern('dots', a, a, -ch.w, ch.y - ch.w * 0.4, ch.w * 2, ch.w * 1.3) }) + R(-ch.w * 0.28, ch.y + ch.w * 0.22, ch.w * 0.56, ch.w * 0.3, 14, lt(a, 0.15), { sh: 5, hi: 3 }), cr * 0.86) + rear(v, L(`M${-ch.w * 0.76} ${ch.y - 2}Q0 ${ch.y + 40} ${ch.w * 0.76} ${ch.y - 2}M${-ch.w * 0.5} ${ch.y - ch.w * 0.5}L${ch.w * 0.12} ${ch.y + 10}M${ch.w * 0.5} ${ch.y - ch.w * 0.5}L${-ch.w * 0.12} ${ch.y + 10}`, dk(a, 0.12), 15) + G(item('bowtie', 0.9), at(0, ch.y + 26)), cr * 0.86)
  if (m.outfit === 'none') s += buttons(m.buttons, m.extra === 'chain' ? B.btn.slice(1) : B.btn, B.k > 1.2 ? 0.92 : m.body === 'round' ? 1.15 : 0.95, a, v, G1)
  if (m.extra === 'chain') s += plate(v, chain(B.neck.w, B.neck.y + 18), B.neck.w * 0.9) + rear(v, L(`M${-B.neck.w * 0.9} ${B.neck.y + 6}Q0 ${B.neck.y + 58} ${B.neck.w * 0.9} ${B.neck.y + 6}`, GOLD, 11, 1, ' stroke-dasharray="1 12.500"'), B.neck.w * 0.3)
  // head casts a soft shadow on the ball below
  s += ao(4, B.neck.y + 20, B.neck.w * 1.25, 46, 0.95)
  const [erB, erF] = earParts(m.ears, a, m.hat, v), [htB, htF] = hats(m.hat, c, a, v), hp = (k: Face2, art: string) => (art ? adjusted(m, k, art, HEADP[k].px * v.c + (k === 'hat' ? 0 : 100 * v.s), HEADP[k].py, v) : '')
  const hr = 112 * (B.head[3] / hrx), fid = uid(), flat = (art: string) => (v.a && art ? `<clipPath id="${fid}"><path d="${circ(0, 0, 112, hr, 11, 0.007)}"/></clipPath><g clip-path="url(#${fid})">${art}</g>` : art), bare = m.hat === 'none' || m.hat === 'bow'
  // glasses go under the carrot so big noses sit over the bridge
  const nos = noseAt(m.nose, v), face = flat(cheeks(m.cheeks, v) + hp('eyes', eyes(m.eyes, v)) + hp('mouth', plate(v, mouth(m.mouth), 100)))
  const head = (v.c < -0.02 ? hp('nose', nos) : '') + erB + hp('hat', htB) + ball([0, 0, 112, hr], 11) + (bare ? '' : ao(0, -50, 104, 30, 0.6)) + face + (m.glasses === 'none' ? '' : plate(v, ao(0, -4, 88, 34, 0.35), 60) + hp('glasses', glasses(m.glasses, a, v))) + (v.c < -0.02 ? '' : hp('nose', nos)), hatArt = hp('hat', htF)
  const headG = `<g ${cls('hed')} style="transform-origin:0px ${B.neck.y}px">` + G(head + (bare ? erF + hatArt : hatArt + erF), `translate(${hx} ${hy}) rotate(${(B.tilt * v.c).toFixed(2)}) scale(${u.toFixed(3)})`) + `</g>`
  s += (v.c < -0.05 ? headG + wear.over : wear.over + headG) + scF
  // front layer
  if (l.front) s += sl > 0 ? left + right : ''
  else s += (sr > 0 ? right : '') + (sl > 0 ? left : '') + (sl < 0 && v.a && v.s < -0.3 ? '' : grip)
  return G(s, `scale(${B.k})`)
}

/** Good places to pin something on the side of him we can see, nicest first (scene pixels from his feet). */
export const bodySpots = (m: Man): Pt[] => { const B = bodyOf(m), k = B.k * m.s, out: Pt[] = []; for (const b of [...B.balls].reverse()) for (const [u, w] of [[0.42, -0.1], [-0.42, 0.12], [0.02, 0.46], [0.62, 0.3], [-0.62, -0.28], [-0.2, -0.38], [0.3, 0.2], [-0.72, 0.4]] as Pt[]) out.push([(b[0] + b[2] * u) * k, (b[1] + b[3] * w) * k]); return out }

/** Bounding facts used by the camera and hit-testing (local units after the body scale). */
export const manBox = (m: Man) => {
  const B = bodyOf(m), w = B.sh.w + 150
  return { top: (B.head[1] - B.head[3] - 110) * B.k, headY: B.head[1] * B.k, headR: B.head[2] * B.k, w: w * B.k, neckY: B.neck.y * B.k, chestY: B.chest.y * B.k, baseY: B.balls[0][1] * B.k }
}

/** Swatch art for the wardrobe: [svg, viewBox]. Parts are shown on snow so they look exactly as they will be worn. */
export const partThumb = (part: string, id: string, m: Man): [string, string] => {
  const c = DYES[m.hatC as Dye], sc = DYES[m.scarfC as Dye], a = DYES[m.accent as Dye]
  const head = ball([0, 0, 112, 104], 11), B = BODY[id] ?? BODY.round
  const plain: Man = { ...m, a: 0, adj: {}, w: 1, h: 1, outfit: 'none', feet: 'none', hat: 'none', ears: 'none', scarf: 'none', glasses: 'none', extra: 'none', hold: 'none', buttons: 'none', hands: 'twig', cheeks: 'none' }
  switch (part) {
    case 'body': return [man({ ...plain, body: id, eyes: 'dot', mouth: 'curve', nose: 'carrot', arms: 'relax', buttons: 'coal' }), `-330 ${-720} 660 750`]
    case 'eyes': return [head + eyes(id), '-86 -88 172 150']
    case 'mouth': return [head + mouth(id), '-66 -18 132 126']
    case 'nose': return [head + nose(id), '-66 -58 206 150']
    case 'cheeks': return [head + (id === 'none' ? '' : cheeks(id)) + eyes('dot') + mouth('curve'), '-118 -112 236 224']
    case 'hat': return [head + eyes('dot') + hat(id, c, a), '-160 -262 320 330']
    case 'ears': return [head + eyes('dot') + ears(id, a, 'none'), '-160 -150 320 270']
    case 'glasses': return [head + eyes('dot') + glasses(id, a), '-122 -112 244 224']
    case 'scarf': return [ball([0, 78, 170, 150], 2) + scarf(id, sc, a, 116, -58), '-150 -96 300 270']
    case 'buttons': return [ball([0, 0, 112, 112], 2) + buttons(id, [[0, -48], [0, 0], [0, 48]], 1.6, a), '-90 -90 180 180']
    case 'arms': return [man({ ...plain, body: 'round', arms: id, eyes: 'dot', hands: m.hands }), '-420 -700 840 730']
    case 'hands': return [id === 'mitten' ? mitten(0, 26, 0, sc, false) : twig(-40, 60, 6, -8, 8), '-62 -64 128 128']
    case 'outfit': return [man({ ...plain, body: 'round', outfit: id, arms: 'relax', eyes: 'dot', mouth: 'curve', nose: 'stub' }), '-330 -480 660 490']
    case 'feet': return [id === 'none' ? '' : G(feet(id, a, c, [0, -60, 150, 60]), ''), '-140 -80 280 120']
    case 'extra': return [man({ ...plain, body: 'round', extra: id, arms: 'relax', eyes: 'dot', scarf: 'none' }), '-300 -430 600 440']
    default: return ['', `0 0 ${B.neck.w} 1`]
  }
}
