import { ls } from '../store'
/** How one person likes to play. Kept on his own device, never sent anywhere. */
export type Prefs = {
  /** auto: a tap finds the nearest and a drag is helped a little. hand: every throw goes exactly where it is pointed. */ aim: 'auto' | 'hand'
  /** float: the stick appears under the thumb. fixed: it stays in its corner. */ stick: 'float' | 'fixed'
  /** which thumb throws */ hand: 'right' | 'left'
  size: 's' | 'm' | 'l'; /** 0.6 calm to 1.6 quick */ sens: number
  /** keep throwing while the button is down */ hold: boolean; /** the picture shakes near a burst */ shake: boolean; /** the phone buzzes at a throw or a hit */ buzz: boolean
  zoom: 'near' | 'mid' | 'far'; /** frames, delay and line on the screen */ meter: boolean
}
const KEY = 'thaljati:play', FIRST: Prefs = { aim: 'auto', stick: 'float', hand: 'right', size: 'm', sens: 1, hold: true, shake: true, buzz: true, zoom: 'mid', meter: false }
const ONE: { [K in keyof Prefs]?: readonly Prefs[K][] } = { aim: ['auto', 'hand'], stick: ['float', 'fixed'], hand: ['right', 'left'], size: ['s', 'm', 'l'], zoom: ['near', 'mid', 'far'] }
export const loadPrefs = (): Prefs => {
  const p = { ...FIRST }; try { const q = JSON.parse(ls.get(KEY) ?? '{}') as Record<string, unknown>; for (const k of Object.keys(FIRST) as (keyof Prefs)[]) { const v = q[k], l = ONE[k] as readonly unknown[] | undefined; if (l ? l.includes(v) : typeof v === typeof FIRST[k]) (p as Record<string, unknown>)[k] = v } } catch { /* a fresh start */ }
  p.sens = Number.isFinite(p.sens) ? Math.min(1.6, Math.max(0.6, p.sens)) : 1; return p
}
export const savePrefs = (p: Prefs) => { ls.set(KEY, JSON.stringify(p)) }
export const ZOOM: Record<Prefs['zoom'], number> = { near: 0.86, mid: 1, far: 1.2 }, SIZE: Record<Prefs['size'], number> = { s: 0.84, m: 1, l: 1.2 }
