/**
 * Soft contact shade: how much of the sky each point of him can see. Every piece is looked at from many sides on a small depth grid
 * and the answer is kept on the points themselves, so it costs nothing while he moves. Plain numbers only: it runs in a worker.
 */
export type Bit = { at: number; n: number; from: number; tri: number }
export type Cut = { P: Float32Array; N: Float32Array; I: Uint32Array; bits: Bit[]; top: number; wide: number; sides: number }
const FAR = -1e9
/** Even spread over the sphere; the ones from below are left to the bounce of the snow. */
const around = (n: number) => { const a: [number, number, number][] = []; for (let i = 0; i < n; i++) { const y = 1 - ((i + 0.5) / n) * 2, r = Math.sqrt(1 - y * y), t = i * 2.399963; if (y > -0.72) a.push([Math.cos(t) * r, y, Math.sin(t) * r]) } return a }
export const shade = ({ P, N, I, bits, top, wide, sides }: Cut): Uint8Array => {
  const G = sides > 30 ? 104 : 72, grid = new Float32Array(G * G), n = P.length / 3, sum = new Float32Array(n), full = new Float32Array(n), pu = new Float32Array(n), pv = new Float32Array(n), pd = new Float32Array(n), R = Math.max(wide, top * 0.56) + 12, s = G / (2 * R), cy = top / 2
  // meshes much finer than the grid do not need every triangle
  const strides = bits.map(b => { let e = 0; const S = Math.min(60, b.tri); for (let i = 0; i < S; i++) { const t = b.from + Math.floor((i / S) * b.tri) * 3, x = I[t] * 3, y = I[t + 1] * 3; e += Math.hypot(P[x] - P[y], P[x + 1] - P[y + 1], P[x + 2] - P[y + 2]) } return Math.max(1, Math.min(4, Math.floor(0.7 / ((e / S) * s)))) })
  for (const [dx, dy, dz] of around(sides)) {
    const l = Math.hypot(dz, dx) || 1, ux = dz / l, uz = -dx / l, vx = dy * uz, vy = dz * ux - dx * uz, vz = -dy * ux; grid.fill(FAR)
    for (let i = 0, k = 0; i < n; i++, k += 3) { const x = P[k], y = P[k + 1] - cy, z = P[k + 2]; pu[i] = (x * ux + z * uz) * s + G / 2; pv[i] = (x * vx + y * vy + z * vz) * s + G / 2; pd[i] = x * dx + y * dy + z * dz }
    for (let bi = 0; bi < bits.length; bi++) for (let b = bits[bi], t = b.from, m = b.from + b.tri * 3, st = strides[bi] * 3; t < m; t += st) {
      const i = I[t], j = I[t + 1], q = I[t + 2], ax = pu[i], ay = pv[i], bx = pu[j], by = pv[j], cx = pu[q], c2 = pv[q]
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
      const fx = x - x0, fy = y - y0, z = pd[i] + 5 + 9 * (1 - c), q = y0 * G + x0, h0 = seen(grid[q] - z), h1 = seen(grid[q + 1] - z), h2 = seen(grid[q + G] - z), h3 = seen(grid[q + G + 1] - z)
      sum[i] += c * ((h0 * (1 - fx) + h1 * fx) * (1 - fy) + (h2 * (1 - fx) + h3 * fx) * fy)
    }
  }
  const o = new Float32Array(n), a = new Float32Array(n), w = new Float32Array(n), out = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = full[i] ? sum[i] / full[i] : 0
  for (let pass = 0; pass < 2; pass++) { a.fill(0); w.fill(0); for (let t = 0; t < I.length; t += 3) { const i = I[t], j = I[t + 1], q = I[t + 2], m = o[i] + o[j] + o[q]; a[i] += m; a[j] += m; a[q] += m; w[i] += 3; w[j] += 3; w[q] += 3 } for (let i = 0; i < n; i++) if (w[i]) o[i] = o[i] * 0.35 + (a[i] / w[i]) * 0.65 }
  for (let i = 0; i < n; i++) { const y = P[i * 3 + 1], floor = 0.42 * Math.exp(-Math.max(0, y) / 34) * (0.55 - 0.45 * N[i * 3 + 1]); out[i] = Math.round(255 * Math.min(1, 1 - (1 - Math.min(1, o[i] * 1.18)) * (1 - Math.max(0, floor)))) }
  return out
}
/** How much something `g` in front hides: near things fully, far things less. */
const seen = (g: number) => (g <= 0 ? 0 : (g < 9 ? g / 9 : 1) * (g > 300 ? 0.35 : 1 - g * 0.00217))
