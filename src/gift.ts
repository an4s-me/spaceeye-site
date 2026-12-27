import { pack, type Gift } from '../shared/pack'
import { HOME } from './export'
import { ls } from './store'

/** Everything after # stays in the browser: neither the design nor the names in it are ever sent to a server. */
export const linkFor = (g: Gift) => `${HOME}#g-${pack(g)}`
/** Whom the next design is an answer to. Kept for three days, so putting the phone down does not lose it. */
const KEY = 'thaljati:reply', DAYS = 3 * 864e5
export const replyTo = (): string | undefined => { try { const o = JSON.parse(ls.get(KEY) ?? 'null') as { n?: unknown; t?: unknown } | null; return o && typeof o.n === 'string' && typeof o.t === 'number' && Date.now() - o.t < DAYS ? o.n : undefined } catch { return undefined } }
export const setReply = (n: string | null) => { if (n === null) ls.del(KEY); else ls.set(KEY, JSON.stringify({ n, t: Date.now() })) }
