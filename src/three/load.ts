import { useEffect, useState } from 'react'
import { afresh } from '../afresh'
/** The 3D snowman is a separate download that starts at once and never blocks the first paint. */
export type Three = typeof import('./stage3')
let got: Three | null = null, job: Promise<Three> | null = null, lost = false
const ears = new Set<() => void>()
/** A lost connection must not leave him missing for good: try again a few times, then once with a fresh page, then say so. */
const fetchIt = async (left = 3): Promise<Three> => {
  try { got = await import('./stage3'); lost = false; ears.forEach(f => f()); return got } catch (e) {
    if (left) { await new Promise(r => setTimeout(r, 900)); return fetchIt(left - 1) }
    job = null; if (!afresh()) { lost = true; ears.forEach(f => f()) } throw e
  }
}
export const three = () => (job ??= fetchIt())
/** undefined while it is on its way. */
export const useThree = (): Three | undefined => { const [m, set] = useState<Three | null>(got); useEffect(() => { let on = true; const go = () => void three().then(v => on && set(v), () => undefined); go(); addEventListener('online', go); return () => { on = false; removeEventListener('online', go) } }, []); return m ?? undefined }
/** Quiet for the first seconds, then honest: still coming, or it did not come. */
export const useLate = (): '' | 'late' | 'lost' => { const [v, set] = useState<'' | 'late' | 'lost'>(''); useEffect(() => { if (got) return; let slow = false; const f = () => set(got ? '' : lost ? 'lost' : slow ? 'late' : ''), t = setTimeout(() => { slow = true; f() }, 2500); ears.add(f); return () => { clearTimeout(t); ears.delete(f) } }, []); return v }
