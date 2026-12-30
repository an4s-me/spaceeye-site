import { ls } from '../store'
/** How one person drives. Kept on his own device. */
export type Drive = { /** the helper: a little steering before a wall, never the whole way */ aid: boolean; /** he only steers, the sledge pushes by itself */ gas: boolean; steer: 'pad' | 'btns'; hand: 'right' | 'left'; size: 's' | 'm' | 'l'; sens: number; shake: boolean; buzz: boolean; far: 'near' | 'mid' | 'far'; meter: boolean }
const KEY = 'thaljati:drive', FIRST: Drive = { aid: true, gas: true, steer: 'pad', hand: 'right', size: 'm', sens: 1, shake: true, buzz: true, far: 'mid', meter: false }
const ONE: { [K in keyof Drive]?: readonly Drive[K][] } = { steer: ['pad', 'btns'], hand: ['right', 'left'], size: ['s', 'm', 'l'], far: ['near', 'mid', 'far'] }
export const loadDrive = (): Drive => { const p = { ...FIRST, gas: matchMedia('(pointer: coarse)').matches }; try { const q = JSON.parse(ls.get(KEY) ?? '{}') as Record<string, unknown>; for (const k of Object.keys(FIRST) as (keyof Drive)[]) { const v = q[k], l = ONE[k] as readonly unknown[] | undefined; if (l ? l.includes(v) : typeof v === typeof FIRST[k]) (p as Record<string, unknown>)[k] = v } } catch { /* a fresh start */ } p.sens = Number.isFinite(p.sens) ? Math.min(1.6, Math.max(0.6, p.sens)) : 1; return p }
export const saveDrive = (p: Drive) => ls.set(KEY, JSON.stringify(p))
export const FAR: Record<Drive['far'], number> = { near: 0.84, mid: 1, far: 1.24 }, SIZE: Record<Drive['size'], number> = { s: 0.84, m: 1, l: 1.2 }
