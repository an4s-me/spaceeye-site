import type { Man } from '../../shared/scene'

/**
 * His measurements: where every ball, the neck, the hands and the pieces sit. The figure itself is built from these in three/man3.ts,
 * and the stage uses them to aim the camera, stand people side by side and find room for pins.
 */
export type Pt = [number, number]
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
export const elbow = (x0: number, y0: number, x1: number, y1: number, bend: number): Pt => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; return [(x0 + x1) / 2 - (dy / l) * bend, (y0 + y1) / 2 + (dx / l) * bend] }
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
/** Half-width of the body at a height, following whichever ball is widest there. */
export const girth = (B: Body, y: number) => { let r = 0, x = 0; for (const b of [...B.balls, B.head]) { const t = (y - b[1]) / b[3]; if (Math.abs(t) < 1) { const w = b[2] * Math.sqrt(1 - t * t); if (w > r) { r = w; x = b[0] } } } return { r, x } }
/** Good places to pin something on the side of him we can see, nicest first (scene pixels from his feet). */
export const bodySpots = (m: Man): Pt[] => { const B = bodyOf(m), k = B.k * m.s, out: Pt[] = []; for (const b of [...B.balls].reverse()) for (const [u, w] of [[0.42, -0.1], [-0.42, 0.12], [0.02, 0.46], [0.62, 0.3], [-0.62, -0.28], [-0.2, -0.38], [0.3, 0.2], [-0.72, 0.4]] as Pt[]) out.push([(b[0] + b[2] * u) * k, (b[1] + b[3] * w) * k]); return out }

/** How far a hat rises over the middle of the head, in half heads. Measured on the figure; everyday hats share one value so trying them on does not move the camera. */
const RISE: Record<string, number> = { top: 2.5, beanie: 2.5, santa: 2.5, chef: 2.5, pot: 2.5, grad: 2.5, frog: 2.5, cowboy: 2.5, party: 2.9, bunny: 3.2, h2027: 2.3 }
/** Bounding facts used by the camera and hit-testing (local units after the body scale). */
export const manBox = (m: Man) => {
  const B = bodyOf(m), w = B.sh.w + 150, a = m.off.includes('hat') ? undefined : m.adj.hat, up = Math.max(1.7, 0.9 + ((RISE[m.off.includes('hat') ? 'none' : m.hat] ?? 2.15) - 0.9) * (a?.[2] ?? 1) - (a?.[1] ?? 0) / 112)
  return { top: (B.head[1] - B.head[2] * up) * B.k, bare: (B.head[1] - B.head[2] * 1.7) * B.k, headY: B.head[1] * B.k, headR: B.head[2] * B.k, w: w * B.k, neckY: B.neck.y * B.k, chestY: B.chest.y * B.k, baseY: B.balls[0][1] * B.k }
}
