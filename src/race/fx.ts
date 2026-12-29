import * as T from 'three'
import type { Air } from '../war/shade'
/** Snow in the air, and the lines runners leave. Fixed numbers of each, made once and used again. */
type Bit = { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; T: number; a: number; b: number; r: number; g: number; l: number; k: number; w: number; fall: number }
export class Spray {
  mesh: T.InstancedMesh; private l: Bit[] = []; private A: T.InstancedBufferAttribute; private B: T.InstancedBufferAttribute
  constructor(private cap: number, air: Air) {
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; this.A = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); this.B = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); this.A.setUsage(T.DynamicDrawUsage); this.B.setUsage(T.DynamicDrawUsage); g.setAttribute('aA', this.A); g.setAttribute('aB', this.B)
    this.mesh = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: { uFog: air.uFog, uNear: air.uNear, uFar: air.uFar }, transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aA, aB; varying vec4 c; varying vec2 u; void main(){ c = aB; u = uv; vec4 q = viewMatrix*vec4(aA.xyz,1.); q.xy += position.xy*aA.w; gl_Position = projectionMatrix*q; }', fragmentShader: 'varying vec4 c; varying vec2 u; void main(){ float r = length(u-.5)*2., a = smoothstep(1.,.1,r)*abs(c.a); a *= a > 0. ? 1. : 0.; gl_FragColor = vec4(c.rgb*a, c.a > 0. ? a : 0.); }' }), cap); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 8
  }
  /** `glow` adds light instead of covering what is behind it */
  add(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, a: number, b: number, c: [number, number, number], alpha = 0.8, glow = false, fall = 0) { if (this.l.length >= this.cap) this.l.shift(); this.l.push({ x, y, z, vx, vy, vz, t: 0, T: life, a, b, r: c[0], g: c[1], l: c[2], k: alpha, w: glow ? -1 : 1, fall }) }
  step(dt: number) { let n = 0; this.l = this.l.filter(q => (q.t += dt) < q.T); for (const q of this.l) { const u = q.t / q.T, d = Math.exp(-dt * 2.2); q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= d; q.vz *= d; q.vy = q.vy * d - q.fall * dt; this.A.setXYZW(n, q.x, q.y, q.z, q.a + (q.b - q.a) * Math.sqrt(u)); this.B.setXYZW(n++, q.r, q.g, q.l, q.w * q.k * (u < 0.08 ? u / 0.08 : (1 - (u - 0.08) / 0.92) ** 1.3)) } this.mesh.count = n; this.A.needsUpdate = this.B.needsUpdate = true }
  free() { this.mesh.geometry.dispose(); (this.mesh.material as T.Material).dispose(); this.mesh.dispose() }
}
const SEG = 54
/** Two lines behind every kart, fading with age. */
export class Lines {
  mesh: T.Mesh; private pos: Float32Array; private al: Float32Array; private last: ([number, number, number] | null)[]; private dir: ([number, number] | null)[] = []; private g = new T.BufferGeometry(); private life: Float32Array
  constructor(n: number) {
    const V = n * 2 * SEG * 2; this.pos = new Float32Array(V * 3); this.al = new Float32Array(V); this.life = new Float32Array(n * 2 * SEG); this.last = Array(n * 2).fill(null); const I: number[] = []; for (let t = 0; t < n * 2; t++) for (let i = 0; i < SEG - 1; i++) { const a = (t * SEG + i) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
    this.g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage)); this.g.setAttribute('aA', new T.BufferAttribute(this.al, 1).setUsage(T.DynamicDrawUsage)); this.g.setIndex(I)
    this.mesh = new T.Mesh(this.g, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -200, side: T.DoubleSide, vertexShader: 'attribute float aA; varying float a; void main(){ a = aA; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }', fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(.16,.24,.46, a); }' })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1
  }
  /** one line's newest point; `w` its width, `k` how dark, 0 lifts the runner */
  put(i: number, side: 0 | 1, x: number, y: number, z: number, w: number, k: number) {
    const t = i * 2 + side, l = this.last[t]; if (l && Math.hypot(l[0] - x, l[2] - z) < 46) return; const o = t * SEG
    // the strip moves up by one: old points slide towards the tail
    for (let q = SEG - 1; q > 0; q--) { const a = (o + q) * 6, b = (o + q - 1) * 6; for (let j = 0; j < 6; j++) this.pos[a + j] = this.pos[b + j]; this.life[o + q] = this.life[o + q - 1] }
    const jump = !l || Math.hypot(l[0] - x, l[2] - z) > 420, dx = l && !jump ? x - l[0] : 1, dz = l && !jump ? z - l[2] : 0, d = Math.hypot(dx, dz) || 1, nx = (-dz / d) * w, nz = (dx / d) * w, a = o * 6; this.pos.set([x - nx, y + 1.5, z - nz, x + nx, y + 1.5, z + nz], a); this.life[o] = k; if (!jump) { const p = this.dir[t], mx = p ? (nx / w + p[0]) / 2 : nx / w, mz = p ? (nz / w + p[1]) / 2 : nz / w, m = Math.hypot(mx, mz) || 1, b = (o + 1) * 6, cx = (this.pos[b] + this.pos[b + 3]) / 2, cz = (this.pos[b + 2] + this.pos[b + 5]) / 2, hw = Math.hypot(this.pos[b + 3] - this.pos[b], this.pos[b + 5] - this.pos[b + 2]) / 2; this.pos[b] = cx - (mx / m) * hw; this.pos[b + 2] = cz - (mz / m) * hw; this.pos[b + 3] = cx + (mx / m) * hw; this.pos[b + 5] = cz + (mz / m) * hw; this.dir[t] = [nx / w, nz / w] } else this.dir[t] = null; if (jump) for (let q = 1; q < SEG; q++) { this.life[o + q] = 0; this.pos.set(this.pos.subarray(a, a + 6), (o + q) * 6) } this.last[t] = [x, y, z]
  }
  step(dt: number) { for (let i = 0; i < this.life.length; i++) { const s = i % SEG; this.life[i] = Math.max(0, this.life[i] - dt * 0.09); const v = this.life[i] * Math.min(1, (SEG - 1 - s) / 14); this.al[i * 2] = this.al[i * 2 + 1] = v } this.g.attributes.position.needsUpdate = this.g.attributes.aA.needsUpdate = true }
  free() { this.g.dispose(); (this.mesh.material as T.Material).dispose() }
}
