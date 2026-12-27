import * as T from 'three'

/**
 * Soft contact shade: how much of the sky each point of him can see. Every piece is looked at from many sides on a small depth grid,
 * and the answer is kept on the points themselves, so it costs nothing while he moves. Works the same with or without a graphics card.
 */
const G = 104, grid = new Float32Array(G * G), FAR = -1e9
/** Even spread over the sphere; the ones from below are left to the bounce of the snow. */
const DIRS = (() => { const n = 44, a: [number, number, number][] = []; for (let i = 0; i < n; i++) { const y = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - y * y), t = i * 2.399963; if (y > -0.72) a.push([Math.cos(t) * r, y, Math.sin(t) * r]) } return a })()
type Bit = { g: T.BufferGeometry; n: number; at: number; idx: ArrayLike<number>; tri: number; stride: number }
export type Job = { step: (dirs: number) => boolean }
export const occlusion = (root: T.Object3D, top: number, wide: number): Job => {
  root.updateMatrixWorld(true); const bits: Bit[] = []; let n = 0
  root.traverse(o => { const q = o as T.Mesh, m = q.material as T.MeshStandardMaterial; if (!q.isMesh || !m.userData?.kind || !q.geometry.index) return; const c = q.geometry.attributes.position.count; bits.push({ g: q.geometry, n: c, at: n, idx: q.geometry.index.array, tri: q.geometry.index.count / 3, stride: 1 }); (bits[bits.length - 1] as Bit & { m?: T.Matrix4 }).m = q.matrixWorld.clone(); n += c })
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), sum = new Float32Array(n), full = new Float32Array(n), pu = new Float32Array(n), pv = new Float32Array(n), pd = new Float32Array(n), v = new T.Vector3(), nm = new T.Matrix3(), R = Math.max(wide, top * 0.56) + 12, s = G / (2 * R), cy = top / 2
  for (const b of bits as (Bit & { m: T.Matrix4 })[]) {
    const p = b.g.attributes.position, q = b.g.attributes.normal; nm.getNormalMatrix(b.m)
    for (let i = 0; i < b.n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(b.m); const k = (b.at + i) * 3; P[k] = v.x; P[k + 1] = v.y; P[k + 2] = v.z; v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); N[k] = v.x; N[k + 1] = v.y; N[k + 2] = v.z }
    // meshes much finer than the grid do not need every triangle
    let e = 0; const S = Math.min(60, b.tri); for (let i = 0; i < S; i++) { const t = Math.floor((i / S) * b.tri) * 3, x = (b.at + b.idx[t]) * 3, y = (b.at + b.idx[t + 1]) * 3; e += Math.hypot(P[x] - P[y], P[x + 1] - P[y + 1], P[x + 2] - P[y + 2]) } b.stride = Math.max(1, Math.min(4, Math.floor(0.7 / ((e / S) * s))))
  }
  let d = 0
  const one = () => {
    const [dx, dy, dz] = DIRS[d++], l = Math.hypot(dz, dx) || 1, ux = dz / l, uz = -dx / l, vx = dy * uz, vy = dz * ux - dx * uz, vz = -dy * ux; grid.fill(FAR)
    for (let i = 0, k = 0; i < n; i++, k += 3) { const x = P[k], y = P[k + 1] - cy, z = P[k + 2]; pu[i] = (x * ux + z * uz) * s + G / 2; pv[i] = (x * vx + y * vy + z * vz) * s + G / 2; pd[i] = x * dx + y * dy + z * dz }
    for (const b of bits) for (let t = 0, m = b.tri * 3, st = b.stride * 3; t < m; t += st) {
      const i = b.at + b.idx[t], j = b.at + b.idx[t + 1], q = b.at + b.idx[t + 2], ax = pu[i], ay = pv[i], bx = pu[j], by = pv[j], cx = pu[q], c2 = pv[q]
      let x0 = Math.floor(Math.min(ax, bx, cx)), x1 = Math.floor(Math.max(ax, bx, cx)), y0 = Math.floor(Math.min(ay, by, c2)), y1 = Math.floor(Math.max(ay, by, c2)); if (x1 < 0 || y1 < 0 || x0 >= G || y0 >= G) continue; x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(G - 1, x1); y1 = Math.min(G - 1, y1)
      const da = pd[i], db = pd[j], dc = pd[q]
      if (x1 - x0 < 2 && y1 - y0 < 2) { const z = (da + db + dc) / 3; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (grid[y * G + x] < z) grid[y * G + x] = z; continue }
      const area = (bx - ax) * (c2 - ay) - (cx - ax) * (by - ay); if (Math.abs(area) < 1e-6) continue
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, w1 = ((X - ax) * (c2 - ay) - (cx - ax) * (Y - ay)) / area, w2 = ((bx - ax) * (Y - ay) - (X - ax) * (by - ay)) / area, w0 = 1 - w1 - w2; if (w0 < -0.02 || w1 < -0.02 || w2 < -0.02) continue; const z = da * w0 + db * w1 + dc * w2; if (grid[y * G + x] < z) grid[y * G + x] = z }
    }
    for (let i = 0, k = 0; i < n; i++, k += 3) {
      const c = N[k] * dx + N[k + 1] * dy + N[k + 2] * dz; if (c <= 0.02) continue; full[i] += c
      // step a little off the surface along its own normal, then compare with the four cells around
      const x = pu[i] + (N[k] * ux + N[k + 2] * uz) * 1.1 - 0.5, y = pv[i] + (N[k] * vx + N[k + 1] * vy + N[k + 2] * vz) * 1.1 - 0.5, x0 = Math.floor(x), y0 = Math.floor(y); if (x0 < 0 || y0 < 0 || x0 >= G - 1 || y0 >= G - 1) continue
      const fx = x - x0, fy = y - y0, z = pd[i] + 5 + 9 * (1 - c), q = y0 * G + x0, H = (h: number) => { const g = h - z; return g <= 0 ? 0 : (g < 9 ? g / 9 : 1) * (g > 300 ? 0.35 : 1 - g * 0.00217) }
      sum[i] += c * ((H(grid[q]) * (1 - fx) + H(grid[q + 1]) * fx) * (1 - fy) + (H(grid[q + G]) * (1 - fx) + H(grid[q + G + 1]) * fx) * fy)
    }
  }
  const finish = () => {
    const o = new Float32Array(n), a = new Float32Array(n), w = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = full[i] ? sum[i] / full[i] : 0
    for (let pass = 0; pass < 2; pass++) { a.fill(0); w.fill(0); for (const b of bits) for (let t = 0; t < b.tri * 3; t += 3) { const i = b.at + b.idx[t], j = b.at + b.idx[t + 1], q = b.at + b.idx[t + 2], m = o[i] + o[j] + o[q]; a[i] += m; a[j] += m; a[q] += m; w[i] += 3; w[j] += 3; w[q] += 3 } for (let i = 0; i < n; i++) if (w[i]) o[i] = o[i] * 0.35 + (a[i] / w[i]) * 0.65 }
    for (const b of bits) { const u = new Uint8Array(b.n); for (let i = 0; i < b.n; i++) { const k = b.at + i, y = P[k * 3 + 1], floor = 0.42 * Math.exp(-Math.max(0, y) / 34) * (0.55 - 0.45 * N[k * 3 + 1]); u[i] = Math.round(255 * Math.min(1, 1 - (1 - Math.min(1, o[k] * 1.18)) * (1 - Math.max(0, floor)))) } const at = b.g.getAttribute('occ') as T.BufferAttribute | undefined; if (at && at.count === b.n) { (at.array as Uint8Array).set(u); at.needsUpdate = true } else b.g.setAttribute('occ', new T.BufferAttribute(u, 1, true)) }
  }
  return { step: k => { while (k-- > 0 && d < DIRS.length) one(); if (d < DIRS.length) return false; finish(); return true } }
}
