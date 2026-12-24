import { DYES, type Dye } from '../../shared/ids'
import { P, R, D, L, O, circ, rr, starPath, heartPath, spec, deep, warm, GOLD, CREAM } from './paint'

export type FrameArt = { clip: string; box: [number, number, number, number]; back: string; front: string }
const hook = L('M0 -53q-9 -2 -7 -10q7 -9 14 0q2 8 -7 10', '#C4882F', 3.6) + R(-11, -55, 22, 14, 4, GOLD, { sh: 4, hi: 2.4, dark: '#A9582A' })
/** Frame around a picture. `clip` and `box` are plain geometry so the PNG painter can draw the picture straight onto the canvas. */
export const frameArt = (fr: string, dye?: string): FrameArt => {
  const c = DYES[(dye as Dye) ?? 'cran'] ?? DYES.cran, ring = (d: string, w = 9) => L(d, deep(c), w + 3.5) + L(d, c, w) + `<g transform="translate(-1.2 -1.6)">${L(d, warm(c), w * 0.28, 0.85)}</g>`
  switch (fr) {
    case 'heart': { const d = heartPath(52, 0, 10); return { clip: d, box: [-54, -44, 108, 108], back: '', front: ring(d) + L('M0 -20v-34', deep(c), 3.6) + spec(-28, -14, 14, 8) } }
    case 'star': { const d = starPath(66, 0.6, 5, 0, 8, 0.09); return { clip: d, box: [-62, -58, 124, 124], back: '', front: ring(d) + L('M0 -58v-10', deep(c), 3.6) } }
    case 'flake': return { clip: circ(0, 4, 38, 38, 1, 0.003), box: [-40, -36, 80, 80], back: Array.from({ length: 6 }, (_, i) => `<g transform="translate(0 4) rotate(${i * 60})">${L('M0 -36V-64M0 -48L-11 -58M0 -48L11 -58', deep(c), 11) + L('M0 -36V-64M0 -48L-11 -58M0 -48L11 -58', '#F4FBFF', 7.5)}</g>`).join(''), front: ring(circ(0, 4, 38, 38, 1, 0.003), 7) + spec(-15, -14, 12, 7) }
    case 'instant': return { clip: rr(-40, -50, 80, 80, 2), box: [-40, -50, 80, 80], back: R(-49, -59, 98, 118, 4, '#FFFDF8', { sh: 6, hi: 0, dark: '#A8C6D8', cast: 5 }), front: L(rr(-40, -50, 80, 80, 2), '#1B3355', 1.4, 0.2) + P(heartPath(9, 0, 45), c, { sh: 2, hi: 1 }) + `<g transform="rotate(-5 0 -60)">${R(-20, -69, 40, 17, 2, c, { sh: 2, hi: 1, vol: 0.4 })}</g>` }
    case 'none': return { clip: rr(-60, -60, 120, 120, 0), box: [-60, -60, 120, 120], back: '', front: '' }
    default: { const d = circ(0, 8, 50, 50, 1, 0.004); return { clip: d, box: [-52, -44, 104, 104], back: '', front: `<path d="${d}" fill="url(#gg)"/>` + ring(d, 6) + spec(-20, -14, 20, 11) + O(-32, 12, 2.6, '#fff', 0.8) + hook } }
  }
}
export const photoSvg = (src: string, fr: string, dye?: string) => {
  const f = frameArt(fr, dye), id = 'ph' + (n++).toString(36), [x, y, w, h] = f.box
  return `${f.back}<clipPath id="${id}"><path d="${f.clip}"/></clipPath>${src ? `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>` : D(f.clip, CREAM)}${f.front}`
}
let n = 0
