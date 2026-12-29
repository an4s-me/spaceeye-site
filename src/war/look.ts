import type { MapId } from '../../shared/land'
/** Numbers shared by the picture on screen and the tool that lights it. */
export type Ground = { x0: number; z0: number; w: number; d: number; px: number; pz: number }
export type Mood = {
  ground: Ground; /** towards the moon, or the low sun */ moon: [number, number, number]
  /** light of the open sky, of the moon or sun, and of every lamp */ sky: RGB; moo: RGB; warm: RGB; /** how strongly lamps show */ on: number
  /** what distance fades into, the top of the sky, and the glow along the horizon */ fog: string; top: RGB; rim: RGB; /** 0 night with stars, 1 morning with a sun and clouds */ day: number; /** green curtains over the mountains */ aurora: number
  /** air colour laid over soft things that have no light of their own: smoke, powder, pigeons */ tone: RGB; /** falling snow, 1 is the city's */ fall: number
}
type RGB = [number, number, number]
const wide = (x0: number, x1: number, y1: number): Ground => { const w = x1 - x0 + 1300, d = y1 + 1150; return { x0: x0 - 650, z0: -300, w, d, px: 2880, pz: Math.round((2880 * d) / w) } }
export const MOODS: Record<MapId, Mood> = {
  /** the first night of snow: blue air, amber windows */
  city: { ground: { x0: -1400, z0: -300, w: 6200, d: 4730, px: 3584, pz: 2734 }, moon: [0.5, 0.74, -0.52], sky: [0.082, 0.146, 0.375], moo: [0.245, 0.37, 0.76], warm: [1, 0.52, 0.185], on: 1, fog: '#1D3268', top: [0.007, 0.017, 0.07], rim: [0.42, 0.21, 0.1], day: 0, aurora: 0.25, tone: [1, 1, 1], fall: 1 },
  /** the morning of the exam: a low gold sun, long lilac shadows */
  school: { ground: wide(60, 3340, 2360), moon: [0.6, 0.6, -0.46], sky: [0.3, 0.37, 0.62], moo: [1.02, 0.66, 0.36], warm: [1, 0.46, 0.14], on: 0.62, fog: '#E2B49A', top: [0.16, 0.34, 0.68], rim: [1.15, 0.6, 0.3], day: 1, aurora: 0, tone: [2.3, 1.65, 1.05], fall: 0.45 },
  /** the eve of Eid: a violet sky and a hundred coloured lights */
  eid: { ground: wide(40, 3360, 2440), moon: [-0.46, 0.7, -0.55], sky: [0.165, 0.1, 0.36], moo: [0.42, 0.25, 0.64], warm: [1, 0.47, 0.24], on: 1.12, fog: '#4A2A68', top: [0.03, 0.012, 0.1], rim: [0.95, 0.3, 0.34], day: 0, aurora: 0, tone: [1.35, 0.85, 1.05], fall: 0.8 },
  /** high in the mountains: green curtains, teal snow, ice that glows */
  snowy: { ground: wide(40, 3360, 2500), moon: [0.42, 0.76, -0.5], sky: [0.06, 0.17, 0.27], moo: [0.28, 0.56, 0.68], warm: [1, 0.5, 0.17], on: 1, fog: '#1C5560', top: [0.004, 0.03, 0.055], rim: [0.1, 0.42, 0.38], day: 0, aurora: 1.9, tone: [0.9, 1.35, 1.05], fall: 1.5 }
}
export const TILT = (54 * Math.PI) / 180
