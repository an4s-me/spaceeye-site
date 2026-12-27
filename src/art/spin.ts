/** Turntable maths. Angles are degrees round the vertical axis: 0 faces the viewer, positive turns to the viewer's right. */
const D = Math.PI / 180
export const wrapDeg = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180
/** Where a point at angle `a` lands across the width (-1..1). `k` = 1 is a true cylinder; less keeps the rim from crowding. */
export const reach = (a: number, k = 1) => { const w = wrapDeg(a), b = Math.abs(w), f = b > 90 ? 180 - b : b; return Math.sign(w) * (k * Math.sin(f * D) + ((1 - k) * f) / 90) }
/** Inverse of `reach` on the near side. */
export const angleAt = (q: number, k = 1) => { const t = Math.min(1, Math.abs(q)); let lo = 0, hi = 90; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (reach(m, k) < t) lo = m; else hi = m } return Math.sign(q) * ((lo + hi) / 2) }
export const depthOf = (a: number) => Math.cos(a * D)
