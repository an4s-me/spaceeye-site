import * as T from 'three'
import type { Air } from './shade'

/** Fine powder relief as a tile that repeats without a seam: three octaves of seeded noise turned into slopes. Same on every phone. */
export const grainTile = (): T.DataTexture => {
  const N = 256, H = new Float32Array(N * N), hash = (x: number, y: number, s: number) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
  for (const [f, a, sx] of [[10, 1, 0.55], [22, 0.62, 1], [56, 0.34, 1], [110, 0.2, 1]] as const) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = Math.max(2, Math.round(f * sx)), u = (x / N) * fx, v = (y / N) * f, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, s = p * p * (3 - 2 * p), t = q * q * (3 - 2 * q), h = (m: number, n: number) => hash((i + m) % fx, (j + n) % f, f); H[y * N + x] += a * ((h(0, 0) * (1 - s) + h(1, 0) * s) * (1 - t) + (h(0, 1) * (1 - s) + h(1, 1) * s) * t) }
  const d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const at = (a: number, b: number) => H[((y + b + N) % N) * N + ((x + a + N) % N)], gx = (at(-1, 0) - at(1, 0)) * 3.1, gy = (at(0, -1) - at(0, 1)) * 3.1, i = (y * N + x) * 4; d[i] = Math.max(0, Math.min(255, 127.5 + gx * 127)); d[i + 1] = Math.max(0, Math.min(255, 127.5 + gy * 127)); d[i + 2] = 255; d[i + 3] = 255 }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return t
}

const MAX = 96
/**
 * Snow remembers. One picture of the whole town holds how far it is pressed down (red) and how much loose powder lies on top (green);
 * feet and bursts are stamped into it, and it fills in again slowly. The ground shader turns it into real slopes under the moon and the lamps.
 * It is only a picture: nobody walks slower because of it, and it is never sent to anyone.
 */
export class Tracks {
  rt: T.WebGLRenderTarget; private s = new T.Scene(); private cam: T.OrthographicCamera; private m: T.InstancedMesh; private k: T.InstancedBufferAttribute; private n = 0; private fade: T.Mesh; private wait = 0; private o = new T.Object3D(); private fresh = true
  constructor(w: number, /** the piece of ground it covers */ public box: [x: number, z: number, w: number, d: number]) {
    const [X, Z, W, H] = box; this.cam = new T.OrthographicCamera(X, X + W, Z + H, Z, -10, 10)
    this.rt = new T.WebGLRenderTarget(w, Math.round((w * H) / W), { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }); this.cam.updateProjectionMatrix()
    const g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1); g.index = p.index; g.attributes.position = p.attributes.position; g.attributes.uv = p.attributes.uv; this.k = new T.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); g.setAttribute('aK', this.k)
    this.m = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, vertexShader: 'attribute vec3 aK; varying vec2 u, w; varying vec3 k; void main(){ u = uv*2.-1.; k = aK; w = (instanceMatrix*vec4(position,1.)).xy; gl_Position = projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 u, w; varying vec3 k; float h(float t, float s){ return .09*sin(t*3.+s)+.08*sin(t*7.+s*2.7)+.05*sin(t*13.+s*5.); } void main(){ float r = length(u), t = atan(u.y,u.x); if (k.x > 1.5) { float y = abs(u.y)+.030*sin(w.x*.071+w.y*.043)+.022*sin(w.x*.19-w.y*.23), al = smoothstep(1.,.72,abs(u.x)); gl_FragColor = k.x < 2.5 ? vec4(smoothstep(.78,.50,y)*k.y*al, smoothstep(.70,.84,y)*smoothstep(1.,.88,y)*.55*al, 0., 1.) : vec4(0., (smoothstep(.10,.0,abs(y-.34))+.8*smoothstep(.07,.0,abs(y-.62)))*k.y*al, 0., 1.); } else if (k.x < .5) { float e = .64+h(t,k.z)*.35; float bowl = smoothstep(e,e-.42,r), rim = smoothstep(e-.10,e+.08,r)*smoothstep(1.,e+.12,r); gl_FragColor = vec4(bowl*k.y, rim*.16*k.y, 0., 1.); } else { float e = .60+h(t,k.z); float blob = smoothstep(e+.10,e-.22,r), fleck = step(.90,fract(sin(dot(floor(u*13.+k.z),vec2(12.9,78.2)))*43758.5))*smoothstep(1.,.55,r); gl_FragColor = vec4(0., max(blob*(.72+.28*sin(r*9.+t*3.)), fleck*.7)*k.y, 0., 1.); } }' }), MAX); this.m.frustumCulled = false; this.m.count = 0
    this.fade = new T.Mesh(new T.PlaneGeometry(W, H).translate(X + W / 2, Z + H / 2, 0), new T.MeshBasicMaterial({ color: new T.Color(1.01 / 255, 1.01 / 255, 0), toneMapped: false, transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.ReverseSubtractEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor })); this.fade.renderOrder = -1; this.s.add(this.fade, this.m)
  }
  /** k 0 presses, 1 lays powder, 2 a stretch of groove, 3 scratches on ice; the last two run along `a`. */
  stamp(x: number, y: number, size: number, k: 0 | 1 | 2 | 3, force = 1, a = 0, wide = size) { if (this.n >= MAX) return; const o = this.o; o.position.set(x, y, 0); o.rotation.set(0, 0, -a); o.scale.set(size, k ? wide : size * 0.86, 1); o.updateMatrix(); this.m.setMatrixAt(this.n, o.matrix); this.k.setXYZ(this.n, k, force, Math.random() * 6); this.n++ }
  /** About twenty-five seconds until a print is gone. */
  step(r: T.WebGLRenderer, dt: number) {
    this.wait += dt; const fade = this.wait > 0.1; if (!this.fresh && !fade && !this.n) return; this.m.count = this.n; this.m.instanceMatrix.needsUpdate = this.k.needsUpdate = this.n > 0; this.m.visible = this.n > 0; this.fade.visible = fade; if (fade) this.wait = 0
    const was = r.getRenderTarget(), auto = r.autoClear; r.setRenderTarget(this.rt); r.autoClear = false; if (this.fresh) { const c = r.getClearColor(new T.Color()), a = r.getClearAlpha(); r.setClearColor(0, 1); r.clear(); r.setClearColor(c, a); this.fresh = false } r.render(this.s, this.cam); r.setRenderTarget(was); r.autoClear = auto; this.n = 0
  }
  free() { this.rt.dispose(); this.m.geometry.dispose(); (this.m.material as T.Material).dispose(); this.m.dispose(); this.fade.geometry.dispose(); (this.fade.material as T.Material).dispose() }
}

/** The shadow the moon throws of the players, drawn fresh each frame around the camera's subject. Only the high setting pays for it. */
export class MoonCast {
  rt: T.WebGLRenderTarget; private cam = new T.OrthographicCamera(-900, 900, 900, -900, 10, 3010); private flat = new T.MeshBasicMaterial({ color: 0, side: T.DoubleSide }); private B = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); private d: T.Vector3
  constructor(private air: Air) { this.d = (air.MOONV.value as T.Vector3).clone(); this.rt = new T.WebGLRenderTarget(1024, 1024, { depthTexture: new T.DepthTexture(1024, 1024, T.UnsignedIntType), minFilter: T.NearestFilter, magFilter: T.NearestFilter }); air.uSh.value = this.rt.depthTexture; air.uShOn.value = 1; this.cam.layers.set(1) }
  /** Steps in whole texels, so edges do not crawl while the camera glides. */
  draw(r: T.WebGLRenderer, s: T.Scene, at: T.Vector3) {
    const c = this.cam, q = 1800 / 1024; c.position.copy(at).addScaledVector(this.d, 1500); c.up.set(0, 1, 0); c.lookAt(at); c.updateMatrixWorld(); const v = new T.Vector3().setFromMatrixPosition(c.matrixWorld).applyMatrix4(new T.Matrix4().extractRotation(c.matrixWorld).invert()); const sx = Math.round(v.x / q) * q - v.x, sy = Math.round(v.y / q) * q - v.y; c.translateX(sx); c.translateY(sy); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert()
    const was = r.getRenderTarget(), over = s.overrideMaterial; s.overrideMaterial = this.flat; r.setRenderTarget(this.rt); r.clear(); r.render(s, c); r.setRenderTarget(was); s.overrideMaterial = over; (this.air.uShM.value as T.Matrix4).multiplyMatrices(this.B, new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse))
  }
  free() { this.rt.depthTexture?.dispose(); this.rt.dispose(); this.flat.dispose() }
}

/**
 * The town's own light, all round, with its true brightness: one look in six directions from beside the tree, kept in half floats and blurred by its mipmaps.
 * Ice, brass and wet brick mirror it and the players are filled by it. It is captured from this scene, so there is no outside HDRI file.
 */
export const lookAround = (r: T.WebGLRenderer, s: T.Scene, air: Air, size: number): T.WebGLCubeRenderTarget | null => {
  if (!r.extensions.has('EXT_color_buffer_float') && !r.extensions.has('EXT_color_buffer_half_float')) return null
  const rt = new T.WebGLCubeRenderTarget(size, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }), c = new T.CubeCamera(20, 7000, rt), keepV = [air.uWave.value, air.uNear.value, air.uFar.value, (air.uHole.value as T.Vector3).z]; c.position.set(1700, 190, 1640); air.uWave.value = 9000; air.uNear.value = 2600; air.uFar.value = 7000; (air.uHole.value as T.Vector3).z = 0
  c.update(r, s); [air.uWave.value, air.uNear.value, air.uFar.value] = keepV; (air.uHole.value as T.Vector3).z = keepV[3] as number; air.uEnv.value = rt.texture; air.uEnvOn.value = 1; return rt
}
