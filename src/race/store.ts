import { ls } from '../store'
import { TRACKS, type TrackId } from '../../shared/track'
import type { Ghost } from './Race'
/** Best times and the ghost of the best lap, kept on this device only. */
type Best = { lap: number; total: number }
const KEY = 'thaljati:laps', G = (t: TrackId) => `thaljati:ghost:${t}`, ok = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 5 && n < 3600
export const bests = (): Partial<Record<TrackId, Best>> => { const out: Partial<Record<TrackId, Best>> = {}; try { const q = JSON.parse(ls.get(KEY) ?? '{}') as Record<string, Best>; for (const t of TRACKS) if (q[t]) out[t] = { lap: ok(q[t].lap) ? q[t].lap : 0, total: ok(q[t].total) ? q[t].total : 0 } } catch { /* none yet */ } return out }
/** true when it is a record */
export const keepBest = (t: TrackId, k: keyof Best, v: number) => { const b = bests(), o = b[t] ?? { lap: 0, total: 0 }; if (!ok(v) || (o[k] && o[k] <= v)) return false; ls.set(KEY, JSON.stringify({ ...b, [t]: { ...o, [k]: v } })); return true }
export const ghostOf = (t: TrackId): Ghost | null => { try { const q = JSON.parse(ls.get(G(t)) ?? 'null') as { v: number; lap: number; p: number[] } | null; return q && q.v === 1 && ok(q.lap) && Array.isArray(q.p) && q.p.length % 4 === 0 && q.p.length > 40 && q.p.length < 10000 && q.p.every(n => Number.isFinite(n)) ? { lap: q.lap, p: q.p } : null } catch { return null } }
export const keepGhost = (t: TrackId, g: Ghost) => ls.set(G(t), JSON.stringify({ v: 1, lap: g.lap, p: g.p }))
const PICK = 'thaljati:race'
export type Pick = { track: TrackId; ride: number; kind: 'bots' | 'time'; level: 0 | 1 | 2 }
export const picked = (): Pick => { const f: Pick = { track: 'baghdad', ride: 0, kind: 'bots', level: 0 }; try { const q = JSON.parse(ls.get(PICK) ?? '{}') as Partial<Pick>; return { track: TRACKS.includes(q.track!) ? q.track! : f.track, ride: [0, 1, 2, 3].includes(q.ride!) ? q.ride! : 0, kind: q.kind === 'time' ? 'time' : 'bots', level: [0, 1, 2].includes(q.level!) ? q.level! : 0 } } catch { return f } }
export const keepPick = (p: Pick) => ls.set(PICK, JSON.stringify(p))
