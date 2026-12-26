import { useEffect, useState } from 'react'
/** The 3D snowman is a separate download that starts at once and never blocks the first paint. */
export type Three = typeof import('./stage3')
let got: Three | null = null, job: Promise<Three> | null = null
export const three = () => (job ??= import('./stage3').then(m => (got = m)))
/** undefined while loading, null when this device has no WebGL (the flat drawing is used instead). */
export const useThree = (): Three | null | undefined => { const [m, set] = useState<Three | null>(got); useEffect(() => { let on = true; void three().then(v => on && set(v)); return () => { on = false } }, []); return m ? (m.can3d() ? m : null) : undefined }
