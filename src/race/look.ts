import type { TrackId } from '../../shared/track'
import type { MapId } from '../../shared/land'
import type { Mood } from '../war/look'
const ground = { x0: 0, z0: 0, w: 1, d: 1, px: 1, pz: 1 }
/** The air of each track: the hour of the day, its light, and what distance fades into. */
export const AIR: Record<TrackId, Mood & { /** how far one sees */ near: number; far: number; expo: number; sheet: MapId; /** colour of the snow in shadow */ hills: string }> = {
  /** the hour after sunset on the river: a burnt horizon, blue snow, every lamp lit */
  baghdad: { ground, moon: [-0.5, 0.56, -0.62], sky: [0.16, 0.2, 0.46], moo: [0.62, 0.42, 0.56], warm: [1, 0.5, 0.17], on: 1.05, fog: '#6B5690', top: [0.018, 0.035, 0.15], rim: [1.5, 0.62, 0.3], day: 0, aurora: 0, tone: [1, 1, 1], fall: 0.9, near: 3600, far: 13000, expo: 1, sheet: 'city', hills: '#8FA0D8' },
  /** a bright winter morning before the exam */
  sixth: { ground, moon: [0.56, 0.62, -0.42], sky: [0.3, 0.41, 0.72], moo: [1.12, 0.84, 0.5], warm: [1, 0.52, 0.2], on: 0.5, fog: '#C4D3EE', top: [0.12, 0.33, 0.74], rim: [1.1, 0.75, 0.45], day: 1, aurora: 0, tone: [2, 1.8, 1.5], fall: 0.4, near: 4200, far: 14000, expo: 0.82, sheet: 'school', hills: '#C9D6F2' },
  /** first sun on the peaks: pink light above, blue valleys below */
  peak: { ground, moon: [0.62, 0.5, -0.46], sky: [0.21, 0.33, 0.7], moo: [1.12, 0.66, 0.5], warm: [1, 0.5, 0.18], on: 0.85, fog: '#A9B4E6', top: [0.07, 0.17, 0.48], rim: [1.35, 0.66, 0.56], day: 1, aurora: 0, tone: [1.8, 1.5, 1.6], fall: 0.7, near: 4000, far: 15000, expo: 0.86, sheet: 'snowy', hills: '#AFC0EE' },
  fair: { ground, moon: [-0.46, 0.7, -0.55], sky: [0.165, 0.1, 0.36], moo: [0.42, 0.25, 0.64], warm: [1, 0.47, 0.24], on: 1.12, fog: '#4A2A68', top: [0.03, 0.012, 0.1], rim: [0.95, 0.3, 0.34], day: 0, aurora: 0, tone: [1.35, 0.85, 1.05], fall: 0.8, near: 3600, far: 13000, expo: 1, sheet: 'eid', hills: '#8E7BC8' }
}
