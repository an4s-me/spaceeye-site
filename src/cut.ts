import { asset } from './export'

/** Background removal that never leaves the device: a flood fill for plain backdrops, a small bundled model for people. */
export type Way = 'plain' | 'person'
export type Px = { w: number; h: number; d: Uint8ClampedArray }

const far = (d: Uint8ClampedArray, i: number, r: number, g: number, b: number) => { const m = (d[i] + r) / 2, R = d[i] - r, G = d[i + 1] - g, B = d[i + 2] - b; return Math.sqrt((2 + m / 256) * R * R + 4 * G * G + (2 + (255 - m) / 256) * B * B) }
/** The main colour along the top and the sides, and how much of that edge shares it. */
export const backdrop = ({ w, h, d }: Px): { c: [number, number, number]; share: number } => {
  const e: number[] = []; for (let x = 0; x < w; x += 2) e.push(x); for (let y = 0; y < h; y += 2) e.push(y * w, y * w + w - 1)
  const bins = new Map<number, number[]>(); e.forEach(q => { const i = q * 4, k = ((d[i] >> 5) << 10) | ((d[i + 1] >> 5) << 5) | (d[i + 2] >> 5), a = bins.get(k); if (a) a.push(i); else bins.set(k, [i]) })
  const top = [...bins.values()].sort((a, b) => b.length - a.length)[0], mean = (n: number) => top.reduce((s, i) => s + d[i + n], 0) / top.length, c: [number, number, number] = [mean(0), mean(1), mean(2)]
  return { c, share: e.filter(q => far(d, q * 4, ...c) < 90).length / e.length }
}
/** Everything reachable from the seeds without a jump in colour. Follows slow shading, stops at edges. */
export const flood = ({ w, h, d }: Px, seeds: number[], ref: [number, number, number], tol = 1): Uint8Array => {
  const out = new Uint8Array(w * h), q = new Int32Array(w * h); let n = 0
  for (const s of seeds) if (!out[s] && far(d, s * 4, ...ref) < 96 * tol) { out[s] = 1; q[n++] = s }
  for (let k = 0; k < n; k++) {
    const p = q[k], x = p % w, i = p * 4, r = d[i], g = d[i + 1], b = d[i + 2]
    for (const o of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (o >= 0 && o < out.length && !out[o] && far(d, o * 4, r, g, b) < 22 * tol && far(d, o * 4, ...ref) < 150 * tol) { out[o] = 1; q[n++] = o }
  }
  return out
}
const rim = (w: number, h: number) => { const s: number[] = []; for (let x = 0; x < w; x++) s.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) s.push(y * w, y * w + w - 1); return s }
/** Drop specks and fill pinholes, then soften the edge by a pixel and pull it slightly in so no halo of the old backdrop is left. */
export const tidy = (bg: Uint8Array, w: number, h: number): Uint8ClampedArray => {
  const seen = new Uint8Array(w * h), q = new Int32Array(w * h), least = w * h * 0.0012
  for (let s = 0; s < seen.length; s++) { if (seen[s]) continue; const v = bg[s]; let n = 0; q[n++] = s; seen[s] = 1
    for (let k = 0; k < n; k++) { const p = q[k], x = p % w; for (const o of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (o >= 0 && o < seen.length && !seen[o] && bg[o] === v) { seen[o] = 1; q[n++] = o } }
    if (n < least) for (let k = 0; k < n; k++) bg[q[k]] = v ? 0 : 1 }
  const f = new Float32Array(w * h); for (let i = 0; i < f.length; i++) f[i] = bg[i] ? 0 : 255
  const soft = box(f, w, h, 1), out = new Uint8ClampedArray(w * h); for (let i = 0; i < f.length; i++) out[i] = Math.max(0, (soft[i] - 110) * 1.76)
  return out
}
export const box = (a: Float32Array, w: number, h: number, r: number): Float32Array => {
  const t = new Float32Array(a.length), o = new Float32Array(a.length)
  for (let y = 0; y < h; y++) { let s = 0; const at = (x: number) => a[y * w + Math.min(w - 1, Math.max(0, x))]; for (let x = -r; x <= r; x++) s += at(x); for (let x = 0; x < w; x++) { t[y * w + x] = s / (2 * r + 1); s += at(x + r + 1) - at(x - r) } }
  for (let x = 0; x < w; x++) { let s = 0; const at = (y: number) => t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = -r; y <= r; y++) s += at(y); for (let y = 0; y < h; y++) { o[y * w + x] = s / (2 * r + 1); s += at(y + r + 1) - at(y - r) } }
  return o
}
/** Snap a soft low-resolution mask to the edges in the photo (guided filter on brightness). */
export const guide = ({ w, h, d }: Px, m: Float32Array, r: number, eps = 0.0012): Uint8ClampedArray => {
  const N = w * h, I = new Float32Array(N), II = new Float32Array(N), Ip = new Float32Array(N); for (let i = 0; i < N; i++) { const v = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255; I[i] = v; II[i] = v * v; Ip[i] = v * m[i] }
  const mi = box(I, w, h, r), mp = box(m, w, h, r), mii = box(II, w, h, r), mip = box(Ip, w, h, r), A = new Float32Array(N), B = new Float32Array(N)
  for (let i = 0; i < N; i++) { A[i] = (mip[i] - mi[i] * mp[i]) / (mii[i] - mi[i] * mi[i] + eps); B[i] = mp[i] - A[i] * mi[i] }
  const a = box(A, w, h, r), b = box(B, w, h, r), o = new Uint8ClampedArray(N); for (let i = 0; i < N; i++) o[i] = ((a[i] * I[i] + b[i]) - 0.32) * 255 * 2.3
  return o
}
const share = (a: Uint8ClampedArray) => { let n = 0; for (const v of a) if (v > 127) n++; return n / a.length }

type Seg = { setOptions: (o: { modelSelection: number }) => void; onResults: (f: (r: { segmentationMask: CanvasImageSource }) => void) => void; send: (i: { image: HTMLCanvasElement }) => Promise<void>; initialize: () => Promise<void> }
let seg: Promise<Seg> | null = null
const model = () => (seg ??= new Promise<Seg>((ok, no) => {
  const s = document.createElement('script'); s.src = asset('seg/selfie_segmentation.js'); s.onerror = () => no(new Error('model'))
  s.onload = () => { const M = new (window as unknown as { SelfieSegmentation: new (o: object) => Seg }).SelfieSegmentation({ locateFile: (f: string) => asset('seg/' + f) }); M.setOptions({ modelSelection: 0 }); M.initialize().then(() => ok(M), no) }
  document.head.append(s)
}).catch(e => { seg = null; throw e }))
const person = async (c: HTMLCanvasElement, px: Px): Promise<Uint8ClampedArray> => {
  const M = await model()
  const mask = await new Promise<Float32Array>((ok, no) => {
    M.onResults(r => { const k = document.createElement('canvas'); k.width = px.w; k.height = px.h; const x = k.getContext('2d', { willReadFrequently: true })!; x.drawImage(r.segmentationMask, 0, 0, px.w, px.h); const q = x.getImageData(0, 0, px.w, px.h).data, o = new Float32Array(px.w * px.h); for (let i = 0; i < o.length; i++) o[i] = q[i * 4 + 3] / 255; ok(o) })
    M.send({ image: c }).catch(no)
  })
  return guide(px, mask, Math.max(3, Math.round(Math.max(px.w, px.h) / 130)))
}
/** Returns the opacity of every pixel, or null when there is nothing sensible to keep. */
export const cutOut = async (c: HTMLCanvasElement, px: Px, way?: Way): Promise<{ a: Uint8ClampedArray; way: Way } | null> => {
  const b = backdrop(px), good = (a: Uint8ClampedArray) => { const s = share(a); return s > 0.03 && s < 0.96 }
  const plain = () => tidy(flood(px, rim(px.w, px.h), b.c), px.w, px.h)
  if (way === 'plain' || (!way && b.share > 0.8)) { const a = plain(); if (way || (good(a) && share(a) < 0.9)) return good(a) ? { a, way: 'plain' } : null }
  const a = await person(c, px); if (good(a)) return { a, way: 'person' }
  if (way) return null
  const p = plain(); return good(p) ? { a: p, way: 'plain' } : null
}
