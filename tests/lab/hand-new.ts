import { B, TICK, type Input, type Kart, type Race } from '@shared/race'
import { Aid, follow, keyed, Slide, thumb } from '../../src/race/feel'
export const hand = (aided = true) => { let s = 0; const d = new Slide(), a = new Aid(); return (R: Race, k: Kart, i: { key: number | null; thumb: number; right: boolean }): Input => { const ms = TICK * 1000; s = i.key !== null ? keyed(s, i.key, ms) : follow(s, thumb(i.thumb), ms); const q = { s: Math.round(s * 100) / 100, b: B.gas | (d.read(i.right, s, ms) ? B.drift : 0), u: 0, h: 0 }; return aided ? a.read(R.T, k, q, R.t, ms) : q } }
