import * as T from 'three'
import { parcel } from './frost'
import { ARM, BABY, TOYS, type Arm } from '../../shared/war'
import { bodyOf } from '../art/body'
import type { Man } from '../../shared/scene'
import type { Rig } from '../three/man3'
import { dyed, figMat } from './fig'
import type { Air } from './shade'
import type { Fx as FxSet } from './quality'
import { ARMS_STAMP } from './arms-stamp'

/** The toys of the war, modelled in Blender (tools/arms) and packed as plain numbers: one mesh each, colour and soft shadow in the points. */
export type Toy = 'pistol' | 'bazooka' | 'nursery' | 'torch' | 'tank' | 'rocket' | 'baby' | 'heart' | 'tears' | 'papers' | 'tea' | 'alarm' | 'second' | 'sharbat' | 'umbrella' | 'bundle' | 'cup' | 'pupil'
export type Toys = Record<Toy, T.BufferGeometry>
/** By the number each thing travels under: the toys, then the heart. */
export const TOY = ['', 'pistol', 'bazooka', 'nursery', 'torch', 'tears', 'papers', 'tea', 'alarm', 'second', 'sharbat', 'umbrella', 'heart'] as const
/** The colour each thing glows in while it waits in the snow. */
export const GLOW = ['#3FB4FF', '#FF6A5E', '#5BE0A0', '#FFA3D2', '#FF8A2B', '#57C8FF', '#FFE9A8', '#E8A23A', '#FF5A66', '#FFC53A', '#D8509A', '#FF7F88', '#FF4058', '#7FD8FF']
export const icon = (k: number) => `${import.meta.env.BASE_URL}town/a-${TOY[k as 1]}.webp?${ARMS_STAMP}`

const plain = (): Toys => { const b = (w: number, h: number, d: number, c: string) => dyed(new T.BoxGeometry(w, h, d), c, 0.2); return { pistol: b(18, 22, 70, '#D2303C'), bazooka: b(38, 38, 180, '#D2303C'), nursery: b(56, 56, 110, '#8FDCC8'), torch: b(28, 28, 80, '#F0642B'), tank: b(44, 62, 44, '#F0642B'), rocket: dyed(new T.IcosahedronGeometry(17, 1), '#F6F9FF', 0.1), baby: dyed(new T.IcosahedronGeometry(24, 1), '#8CC4F5', 0.1), heart: dyed(new T.OctahedronGeometry(30), '#F0283F', 0.3), tears: b(46, 46, 90, '#4FBFF5'), papers: b(46, 40, 74, '#9A5F38'), tea: b(46, 46, 80, '#E9A93F'), alarm: dyed(new T.IcosahedronGeometry(28, 1), '#E1303F', 0.1), second: b(50, 54, 90, '#28508F'), sharbat: b(32, 60, 32, '#B8285E'), umbrella: dyed(new T.ConeGeometry(62, 28, 8).translate(0, 32, 0), '#E03A45', 0.1), bundle: b(36, 30, 40, '#FFFCF0'), cup: b(26, 42, 26, '#C9500F'), pupil: dyed(new T.IcosahedronGeometry(27, 1), '#F6F9FF', 0.1) } }
/** A phone that cannot fetch them still plays: simple shapes in the same colours take their place. */
export const loadToys = async (): Promise<Toys> => {
  for (let k = 1; k <= TOYS; k++) new Image().src = icon(k)
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}town/arms.bin?${ARMS_STAMP}`); if (!r.ok) return plain(); const buf = await r.arrayBuffer(), d = new DataView(buf), n = d.getUint32(0, true), out = {} as Toys, C = new T.Color(); let at = 4 + n * 24
    for (let i = 0; i < n; i++) {
      const h = 4 + i * 24, name = String.fromCharCode(...new Uint8Array(buf, h, 12)).replace(/\0/g, '') as Toy, V = d.getUint32(h + 12, true), I = d.getUint32(h + 16, true), s = d.getFloat32(h + 20, true), up = (x: number) => (x + 3) & ~3
      const p0 = new Int16Array(buf, at, V * 3); at += up(V * 6); const nn = new Int8Array(buf, at, V * 4); at += V * 4; const c0 = new Uint8Array(buf, at, V * 4); at += V * 4; const ix = new Uint16Array(buf, at, I); at += up(I * 2)
      const p = Float32Array.from(p0, v => v * s), c = new Float32Array(V * 4); for (let q = 0; q < V; q++) { C.setRGB(c0[q * 4] / 255, c0[q * 4 + 1] / 255, c0[q * 4 + 2] / 255, T.SRGBColorSpace); c.set([C.r, C.g, C.b, c0[q * 4 + 3] / 255], q * 4) }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nn, 4, true)); g.setAttribute('aCol', new T.BufferAttribute(c, 4)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeBoundingSphere(); out[name] = g
    }
    return out.heart && out.bazooka ? out : plain()
  } catch { return plain() }
}

/** What a snowman carries. It hangs on his body, so it hops and leans with him; sizes are the town's, whatever his own proportions are. */
export type Grip = { arm: Arm; group: T.Group; list: (T.Object3D | null)[]; k: number; sy: number; sw: number; R: number; kick: number; /** where a shot leaves, in his own frame */ tip: [number, number, number]; /** 0 resting on the shoulder, 1 held out in front */ shade: number; cup: T.Mesh }
type Spot = (g: Grip) => [x: number, y: number, z: number, s: number]
const PLACE: (Spot | null)[] = [null,
  g => [-g.sw * 0.62, g.sy * 0.86, g.R + 26, 1.3], g => [-(g.sw + 20), g.sy + 26, 6, 0.98], g => [-g.sw * 0.4, g.sy * 0.74, g.R + 32, 0.98], g => [-g.sw * 0.55, g.sy * 0.76, g.R + 30, 1.22],
  g => [-g.sw * 0.5, g.sy * 0.8, g.R + 28, 1.08], g => [-g.sw * 0.2, g.sy * 0.82, g.R + 34, 1], g => [-g.sw * 0.5, g.sy * 0.8, g.R + 28, 1.05], g => [-g.sw * 0.5, g.sy * 0.98, g.R + 20, 0.98], g => [-g.sw * 0.45, g.sy * 0.84, g.R + 34, 1], g => [-g.sw * 0.62, g.sy * 0.98, g.R + 18, 0.98], g => [-(g.sw + 6), g.sy + 66, g.R * 0.3, 1.15]
]
const TIP = [[0, 0], [58, 4], [96, 0], [74, 0], [72, 0], [62, 6], [0, 60], [54, 0], [0, 0], [58, 4], [0, 0], [0, 0]]
export const grip = (m: Man, rig: Rig, k: number, toys: Toys, mat: T.Material): Grip => {
  const B = bodyOf(m), q = B.k * k, group = new T.Group(), g: Grip = { arm: 0, group, list: [null], k: 1 / (k * rig.k), sy: Math.min(118, Math.max(62, -B.sh.y * q)), sw: Math.min(64, Math.max(30, B.sh.w * q)), R: 0, kick: 0, tip: [0, 78, 50], shade: 0, cup: new T.Mesh(toys.cup, mat) }
  g.R = Math.min(70, Math.max(...B.balls.slice(0, 2).map(b => b[2])) * q * 0.86); group.scale.setScalar(g.k); rig.body.add(group)
  for (let a = 1; a <= TOYS; a++) { const [x, y, z, s] = PLACE[a]!(g), o = new T.Group(), w = new T.Mesh(toys[TOY[a as 1]], mat); o.position.set(x, y, z); w.scale.setScalar(s); o.add(w); o.visible = false; if (a === 4) { const t = new T.Mesh(toys.tank, mat); t.position.set(-x, g.sy * 0.74 - y, -g.R - 24 - z); t.scale.setScalar(1.02); o.add(t) } group.add(o); g.list.push(o) }
  // the glass he is made to drink on his break
  g.cup.position.set(-g.sw * 0.1, g.sy * 0.86, g.R + 26); g.cup.scale.setScalar(1.25); g.cup.visible = false; group.add(g.cup)
  return g
}
export const wield = (g: Grip, a: Arm, dt: number, aim: number) => {
  if (g.arm !== a) { g.list.forEach((o, i) => { if (o) o.visible = i === a }); g.arm = a } g.kick = Math.max(0, g.kick - dt * 5); if (!a) { g.tip = [0, 78, 50]; return }
  if (a === 11) { const o = g.list[11]!, u = g.shade * g.shade * (3 - 2 * g.shade); o.position.set(-(g.sw + 6) * (1 - u * 0.75), g.sy + 66 - u * 58, g.R * 0.3 + u * (g.R * 0.7 + 46)); o.rotation.set(0.12 + u * 1.32, 0, 0.16 * (1 - u)); g.tip = [0, 78, 50]; return }
  const o = g.list[a]!, w = o.children[0], k = g.kick * g.kick; w.position.z = -k * (a === 2 ? 34 : a === 3 || a === 9 ? 26 : a === 7 ? 20 : a === 5 ? 5 : 12); w.rotation.x = -k * (a === 4 || a === 5 ? 0.04 : a === 6 ? -0.7 : 0.24) + (a === 2 ? 0 : 0.03); void aim; const s = w.scale.x; g.tip = [o.position.x, o.position.y + TIP[a][1] * s, o.position.z + TIP[a][0] * s]
}

/** Light, smoke and rings: flat pictures that always face the camera, since the camera never turns. */
type Puff = { p: T.Vector3; v: T.Vector3; t: number; T: number; s0: number; s1: number; c0: T.Color; c1: T.Color; b: number }
export class Fx {
  root = new T.Group(); private l: Puff[] = []; private m: T.InstancedMesh; private rings: { m: T.Mesh; t: number; r: number }[] = []; private o = new T.Object3D(); private c = new T.Color(); private A: T.InstancedBufferAttribute; private B: T.InstancedBufferAttribute
  constructor(tex: T.Texture, private tilt: number, private cap: number) {
    const g = new T.PlaneGeometry(1, 1); this.A = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4); this.B = new T.InstancedBufferAttribute(new Float32Array(cap), 1); g.setAttribute('aC', this.A); g.setAttribute('aB', this.B)
    // aB 0 adds light only; towards 1 the puff also covers what is behind it, so fire stays orange on white snow
    this.m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: { map: { value: tex } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 aC; attribute float aB; varying vec4 c; varying float b; varying vec2 u; void main(){ c = aC; b = aB; u = uv; gl_Position = projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D map; varying vec4 c; varying float b; varying vec2 u; void main(){ float r = length(u-.5)*2., soft = smoothstep(1.,.15,r), a = mix(texture2D(map,u).a, soft, b)*c.a; gl_FragColor = vec4(c.rgb*a, a*b); }' }), cap); this.m.count = 0; this.m.frustumCulled = false; this.m.renderOrder = 8; this.root.add(this.m)
    for (let i = 0; i < 4; i++) { const r = new T.Mesh(new T.RingGeometry(0.8, 1, 56).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#CFE9FF', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); r.visible = false; r.renderOrder = 4; this.rings.push({ m: r, t: 9, r: 1 }); this.root.add(r) }
  }
  add(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, s0: number, s1: number, c0: string, c1: string, b = 0.1) { if (this.l.length >= this.cap) this.l.shift(); this.l.push({ p: new T.Vector3(x, y, z), v: new T.Vector3(vx, vy, vz), t: 0, T: life, s0, s1, c0: new T.Color(c0), c1: new T.Color(c1), b }) }
  ring(x: number, y: number, z: number, r: number, c: string) { const q = this.rings.reduce((a, b) => (b.t > a.t ? b : a)); q.t = 0; q.r = r; q.m.position.set(x, y, z); (q.m.material as T.MeshBasicMaterial).color.set(c); q.m.visible = true }
  step(dt: number) {
    this.l = this.l.filter(q => (q.t += dt) < q.T); this.l.forEach((q, i) => { const u = q.t / q.T; q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(Math.exp(-dt * 2.6)); this.o.position.copy(q.p); this.o.rotation.set(-this.tilt, 0, 0); this.o.scale.setScalar(q.s0 + (q.s1 - q.s0) * Math.sqrt(u)); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); this.c.copy(q.c0).lerp(q.c1, Math.min(1, u * 1.4)).convertLinearToSRGB(); const v = u < 0.1 ? 0.5 + u * 5 : (1 - (u - 0.1) / 0.9) ** 0.8; this.A.setXYZW(i, this.c.r, this.c.g, this.c.b, v); this.B.setX(i, q.b) }); this.A.needsUpdate = this.B.needsUpdate = true; this.m.count = this.l.length; this.m.instanceMatrix.needsUpdate = true
    for (const q of this.rings) { if (!q.m.visible) continue; q.t += dt; const u = q.t / 0.42; if (u >= 1) { q.m.visible = false; continue } q.m.scale.setScalar(q.r * (1 - (1 - u) ** 3)); (q.m.material as T.MeshBasicMaterial).opacity = (1 - u) * 0.9 }
  }
  free() { this.root.traverse(o => { const m = o as T.Mesh; m.geometry?.dispose(); (m.material as T.Material | undefined)?.dispose() }); this.m.dispose() }
}

/** Things thrown and things waiting, a handful of each, drawn in one go per kind. */
export const crowd = (toys: Toys, air: Air, fx: FxSet) => { const mat = figMat(air, false, fx); mat.uniforms.uWarm.value = 0.45; const make = (k: Toy, n: number) => { const q = new T.InstancedMesh(toys[k], mat, n); q.count = 0; q.frustumCulled = false; return q }, fly = { rocket: make('rocket', 12), baby: make('baby', 16), bundle: make('bundle', 10), cup: make('cup', 10), alarm: make('alarm', 10), pupil: make('pupil', 12) }; const box = new T.InstancedMesh(parcel(), mat, 6); box.count = 0; box.frustumCulled = false; return { mat, fly, loot: [...TOY.map(k => (k ? make(k, 6) : null)), box] as (T.InstancedMesh | null)[] } }
export type Crowd = ReturnType<typeof crowd>
export { ARM, BABY }
