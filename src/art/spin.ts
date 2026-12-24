import { G } from './paint'

/** Turntable maths. Angles are degrees round the vertical axis: 0 faces the viewer, positive turns to the viewer's right. */
const D = Math.PI / 180
export const wrapDeg = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180
/** Where a point at angle `a` lands across the width (-1..1). `k` = 1 is a true cylinder; less keeps the rim from crowding. */
export const reach = (a: number, k = 1) => { const w = wrapDeg(a), b = Math.abs(w), f = b > 90 ? 180 - b : b; return Math.sign(w) * (k * Math.sin(f * D) + ((1 - k) * f) / 90) }
/** Inverse of `reach` on the near side. */
export const angleAt = (q: number, k = 1) => { const t = Math.min(1, Math.abs(q)); let lo = 0, hi = 90; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (reach(m, k) < t) lo = m; else hi = m } return Math.sign(q) * ((lo + hi) / 2) }
export const depthOf = (a: number) => Math.cos(a * D)

export type V = { a: number; c: number; s: number }
export const view = (a = 0): V => ({ a, c: Math.cos(a * D), s: Math.sin(a * D) })
export const V0 = view(0)
const n = (x: number) => Math.round(x * 1000) / 1000
/** Something painted on a round surface of radius R at front-view position x: it slides, narrows and goes round the back. */
export const mark = (v: V, art: string, x: number, R: number) => { if (!v.a) return art; const p = Math.asin(Math.max(-0.98, Math.min(0.98, x / R))), q = p + v.a * D, k = Math.cos(q) / Math.cos(p); return k < 0.07 ? '' : G(art, `translate(${n(R * Math.sin(q))} 0) scale(${n(Math.min(k, 1.3))} 1) translate(${n(-x)} 0)`) }
/** A flat panel standing d in front of the axis. */
export const plate = (v: V, art: string, d: number) => (!v.a ? art : v.c < 0.05 ? '' : G(art, `matrix(${n(v.c)} 0 0 1 ${n(d * v.s)} 0)`))
/** The matching panel on the back, readable from behind. */
export const rear = (v: V, art: string, d: number) => (v.c > -0.05 ? '' : G(art, `matrix(${n(-v.c)} 0 0 1 ${n(-d * v.s)} 0)`))
/** A piece with its own bulk fixed at angle p on radius R: it moves round but keeps its size. */
export const knob = (v: V, p: number, R: number, art: string, x: number, min = 1) => { const q = p + v.a, k = min === 1 ? 1 : Math.max(min, Math.min(1, Math.cos(q * D) / Math.max(0.3, Math.cos(p * D)))); return { near: Math.cos(q * D) > -0.08, art: v.a ? G(art, `translate(${n(R * Math.sin(q * D))} 0) scale(${n(k)} 1) translate(${n(-x)} 0)`) : art } }
