import * as T from 'three'
import { shade, type Bit, type Cut } from './shade'

/** Everything solid on him, laid out for shade.ts, and the pieces the answer belongs to. */
type Laid = { cut: Cut; gs: T.BufferGeometry[] }
const lay = (root: T.Object3D, top: number, wide: number, sides: number): Laid => {
  root.updateMatrixWorld(true); const l: T.Mesh[] = [], bits: Bit[] = []; let n = 0, k = 0
  root.traverse(o => { const q = o as T.Mesh; if (!q.isMesh || !(q.material as T.Material).userData?.kind || !q.geometry.index) return; const c = q.geometry.attributes.position.count, t = q.geometry.index.count; bits.push({ at: n, n: c, from: k, tri: t / 3 }); l.push(q); n += c; k += t })
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), I = new Uint32Array(k), nm = new T.Matrix3()
  l.forEach((q, b) => {
    const { at, n: c, from } = bits[b], p = q.geometry.attributes.position.array, u = q.geometry.attributes.normal.array, x = q.geometry.index!.array, e = q.matrixWorld.elements, m = nm.getNormalMatrix(q.matrixWorld).elements
    for (let i = 0, k = at * 3, j = 0; i < c; i++, k += 3, j += 3) {
      const X = p[j], Y = p[j + 1], Z = p[j + 2], a = u[j], b = u[j + 1], d = u[j + 2]; P[k] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; P[k + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; P[k + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14]
      const nx = m[0] * a + m[3] * b + m[6] * d, ny = m[1] * a + m[4] * b + m[7] * d, nz = m[2] * a + m[5] * b + m[8] * d, s = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); N[k] = nx * s; N[k + 1] = ny * s; N[k + 2] = nz * s
    }
    for (let i = 0; i < x.length; i++) I[from + i] = x[i] + at
  })
  return { cut: { P, N, I, bits, top, wide, sides }, gs: l.map(q => q.geometry) }
}
const occOf = (g: T.BufferGeometry) => { let a = g.getAttribute('occ') as T.BufferAttribute | undefined; if (!a || a.count !== g.attributes.position.count) { a = new T.BufferAttribute(new Uint8Array(g.attributes.position.count), 1, true); g.setAttribute('occ', a) } return a }
/** Shade him now, on this thread: for still pictures. */
export const shadeNow = (root: T.Object3D, top: number, wide: number, sides = 44) => { const { cut, gs } = lay(root, top, wide, sides), u = shade(cut); gs.forEach((g, i) => { const b = cut.bits[i], a = occOf(g); (a.array as Uint8Array).set(u.subarray(b.at, b.at + b.n)); a.needsUpdate = true }) }

let w: Worker | null | undefined, id = 0; const wait = new Map<number, (u: Uint8Array | null) => void>()
const crew = () => { if (w === undefined) try { w = new Worker(new URL('./shade.worker.ts', import.meta.url), { type: 'module' }); w.onmessage = (e: MessageEvent<{ id: number; u: Uint8Array }>) => { wait.get(e.data.id)?.(e.data.u); wait.delete(e.data.id) }; w.onerror = () => { w = null; for (const f of wait.values()) f(null); wait.clear() } } catch { w = null } return w }
/** Shade him beside the page while he keeps moving. The answer eases in, so nothing pops. Returns what to call each frame; it says when it is done. */
export const shadeSoon = (root: T.Object3D, top: number, wide: number): { step: (dt: number) => boolean; stop: () => void } => {
  const L = lay(root, top, wide, 44), bits = L.cut.bits, a = crew(), me = ++id; let to: Uint8Array | null = null, from: Uint8Array[] | null = null, k = 0, off = false
  const got = (u: Uint8Array | null) => { if (!off) to = u ?? shade(L.cut) }
  if (a) { wait.set(me, got); a.postMessage({ id: me, cut: L.cut }) } else setTimeout(() => got(null), 0)
  return {
    stop: () => { off = true; wait.delete(me) },
    step: dt => {
      if (off) return true; if (!to) return false; from ??= L.gs.map(g => (occOf(g).array as Uint8Array).slice()); k = Math.min(1, k + dt * 5)
      L.gs.forEach((g, i) => { const o = occOf(g), v = o.array as Uint8Array, f = from![i], b = bits[i].at; for (let n = 0; n < v.length; n++) v[n] = f[n] + (to![b + n] - f[n]) * k; o.needsUpdate = true })
      return k >= 1
    }
  }
}
