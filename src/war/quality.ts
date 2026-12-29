import { ls } from '../store'
/**
 * How much of the picture a phone is asked to draw. The match is the same on every setting: only light, relief and powder change.
 * `?fx=-shadow,-relief` or `?fx=+env` switches single effects, for looking at one thing at a time.
 */
export type Quality = 'auto' | 'low' | 'medium' | 'high'
export type Fx = Record<'relief' | 'grain' | 'gloss' | 'tracks' | 'env' | 'shadow' | 'thin' | 'powder' | 'haze' | 'streak' | 'aces', boolean>
export type Tier = 0 | 1 | 2
export const QUALITIES: Quality[] = ['auto', 'low', 'medium', 'high']
const KEY = 'thaljati:quality'
export const savedQuality = (): Quality => { const q = ls.get(KEY) as Quality | null; return q && QUALITIES.includes(q) ? q : 'auto' }
export const saveQuality = (q: Quality) => ls.set(KEY, q)
const query = (k: string) => new RegExp(`[?&]${k}=([^&]*)`).exec(location.search)?.[1]
/** What Auto starts with: few cores or little memory → low, a phone → medium, a computer → high. It steps down by itself later if frames come late. */
export const tierFor = (q: Quality): Tier => {
  const t = query('tier'); if (t && '012'.includes(t)) return +t as Tier
  if (q !== 'auto') return q === 'low' ? 0 : q === 'medium' ? 1 : 2
  const n = navigator as Navigator & { deviceMemory?: number }, c = n.hardwareConcurrency ?? 4, m = n.deviceMemory ?? 4; return c <= 2 || m <= 2 ? 0 : matchMedia('(pointer: coarse)').matches ? 1 : 2
}
export const fxFor = (tier: Tier): Fx => {
  const on = tier > 0, fx: Fx = { relief: on, grain: on, gloss: on, tracks: on, env: on, shadow: tier === 2, thin: true, powder: true, haze: true, streak: on, aces: true }
  for (const w of (query('fx') ?? '').split(',')) { const k = w.slice(1) as keyof Fx; if (k in fx) fx[k] = w[0] !== '-' } return fx
}
