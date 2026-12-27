import { useEffect, useState } from 'react'
/** The 3D snowman is a separate download that starts at once and never blocks the first paint. */
export type Three = typeof import('./stage3')
let got: Three | null = null, job: Promise<Three> | null = null
/** A lost connection must not leave him missing for good: try again a few times before giving up. */
const fetchIt = async (left = 3): Promise<Three> => { try { return (got = await import('./stage3')) } catch (e) { if (!left) { job = null; throw e } await new Promise(r => setTimeout(r, 900)); return fetchIt(left - 1) } }
export const three = () => (job ??= fetchIt())
/** undefined while it is on its way. */
export const useThree = (): Three | undefined => { const [m, set] = useState<Three | null>(got); useEffect(() => { let on = true; const go = () => void three().then(v => on && set(v), () => undefined); go(); addEventListener('online', go); return () => { on = false; removeEventListener('online', go) } }, []); return m ?? undefined }
