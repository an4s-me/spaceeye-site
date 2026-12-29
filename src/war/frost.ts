import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { POWER } from '../../shared/war'
import { paint } from '../three/kit'
import { dyed } from './fig'
/** How the frost powers look: the flying carpet, the ice bubble, the crystals of a leap, the block of ice round a frozen one. Pictures only. */
export const TINT = ['', '#D9E8FF', '#FF7A59', '#8FE9FF', '#FFD34D', '#6FD0FF', '#BFEFFF'] as const
/** The surprise box: a parcel of blue ice in a red ribbon. */
export const parcel = () => {
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: string, e = 0) => dyed(new T.BoxGeometry(w, h, d).toNonIndexed().translate(x, y, z), c, e), g: T.BufferGeometry[] = [box(46, 40, 46, 0, 0, 0, '#58BEFF', 0.45), box(50, 12, 50, 0, 24, 0, '#8AD8FF', 0.5), box(11, 41, 47.5, 0, 0.4, 0, '#E8364C', 0.3), box(47.5, 41, 11, 0, 0.4, 0, '#E8364C', 0.3), box(11, 13, 51.5, 0, 24.4, 0, '#FF5064', 0.35), box(51.5, 13, 11, 0, 24.4, 0, '#FF5064', 0.35)]
  for (const s of [-1, 1]) { const q = new T.TorusGeometry(9.5, 3.6, 6, 14).toNonIndexed(); q.scale(1.25, 0.9, 1); q.rotateZ(s * 0.5); q.translate(s * 11.5, 37, 0); g.push(dyed(q, '#FF5064', 0.35)) } g.push(dyed(new T.SphereGeometry(5.5, 8, 6).toNonIndexed().translate(0, 33.5, 0), '#FFD34D', 0.5)); g.forEach(q => { for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'aCol') q.deleteAttribute(k) }); return mergeGeometries(g)!
}
const rug = () => paint('rug', 128, 176, c => {
  c.fillStyle = '#8E1F2F'; c.fillRect(0, 0, 128, 176); c.fillStyle = '#F2D9A6'; c.fillRect(6, 10, 116, 156); c.fillStyle = '#B32B3A'; c.fillRect(11, 15, 106, 146); c.strokeStyle = '#1F3F74'; c.lineWidth = 5; c.strokeRect(17, 21, 94, 134)
  const dia = (x: number, y: number, w: number, h: number, f: string) => { c.fillStyle = f; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + w, y); c.lineTo(x, y + h); c.lineTo(x - w, y); c.fill() }
  for (const [y, k] of [[56, 1], [88, 1.25], [120, 1]] as const) { dia(64, y, 30 * k, 21 * k, '#1F3F74'); dia(64, y, 23 * k, 16 * k, '#F2D9A6'); dia(64, y, 15 * k, 10 * k, '#D9822B'); dia(64, y, 7 * k, 5 * k, '#8E1F2F') } for (let i = 0; i < 8; i++) { dia(24, 32 + i * 16, 5, 6, i % 2 ? '#D9822B' : '#F2D9A6'); dia(104, 32 + i * 16, 5, 6, i % 2 ? '#D9822B' : '#F2D9A6') } c.fillStyle = '#F7E9C9'; for (let i = 0; i < 26; i++) { c.fillRect(1 + i * 5, 0, 2.5, 9); c.fillRect(1 + i * 5, 167, 2.5, 9) }
})
type One = { rug?: T.Mesh; shell?: T.Mesh; block?: T.Mesh; k: number; lift: number; hit: number; ice: number }
export class Frost {
  private all = new Map<string, One>(); private time = { value: 0 }; private rugG = new T.PlaneGeometry(150, 196, 10, 12).rotateX(-Math.PI / 2); private rugM: T.Material; private shellG = new T.IcosahedronGeometry(1, 4); private blockG: T.BufferGeometry; private gems: T.InstancedMesh; private o = new T.Object3D(); private list: { x: number; y: number; at: number; life: number; r: number; n: number; up: boolean }[] = []; private clock = 0
  constructor(private s: T.Scene) {
    this.rugM = new T.ShaderMaterial({ uniforms: { uTime: this.time, map: { value: rug() } }, side: T.DoubleSide, vertexShader: 'uniform float uTime; varying vec2 u; varying float h; void main(){ u = uv; vec3 p = position; float w = sin(p.z*.045 - uTime*9.)*6.5*(.35+abs(p.z)/98.) + sin(p.x*.06 + uTime*5.)*2.5; h = w; p.y += w; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'uniform sampler2D map; varying vec2 u; varying float h; void main(){ vec3 c = texture2D(map,u).rgb; gl_FragColor = vec4(c*(1.05+h*.035),1.); }', toneMapped: false })
    { const g = new T.IcosahedronGeometry(1, 1).toNonIndexed(), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, Math.max(-0.72, Math.min(0.72, P.getX(i) * 1.05)) * 80, (Math.max(-0.8, Math.min(0.86, P.getY(i) * 1.05)) + 0.8) * 112, Math.max(-0.72, Math.min(0.72, P.getZ(i) * 1.05)) * 80); g.computeVertexNormals(); this.blockG = g }
    const gem = dyed(new T.ConeGeometry(12, 74, 5).toNonIndexed().translate(0, 30, 0), '#8FE9FF', 1); gem.computeVertexNormals(); this.gems = new T.InstancedMesh(gem, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, vertexShader: 'varying float f; varying float y; void main(){ vec4 w = modelMatrix*instanceMatrix*vec4(position,1.); vec3 n = normalize(mat3(modelMatrix*instanceMatrix)*normal), v = normalize(cameraPosition-w.xyz); f = .35+.65*pow(1.-abs(dot(n,v)),1.5); y = position.y/70.; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: 'varying float f, y; void main(){ gl_FragColor = vec4(mix(vec3(.35,.85,1.25), vec3(1.2,1.35,1.5), f*y), .35+.6*f); }' }), 72); this.gems.count = 0; this.gems.frustumCulled = false; this.gems.renderOrder = 5; s.add(this.gems)
  }
  private ice(op: number, wide: number) { return new T.ShaderMaterial({ uniforms: { uTime: this.time, uA: { value: 0 }, uHit: { value: 0 } }, transparent: true, depthWrite: false, toneMapped: false, blending: T.NormalBlending, vertexShader: 'varying vec3 n, v, p; void main(){ vec4 w = modelMatrix*vec4(position,1.); n = normalize(mat3(modelMatrix)*normal); v = normalize(cameraPosition-w.xyz); p = position; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: `uniform float uTime, uA, uHit; varying vec3 n, v, p; void main(){ float f = pow(1.-abs(dot(normalize(n),v)), ${wide.toFixed(1)}), g = .5+.5*sin(p.y*${op > 0.4 ? '.09' : '9.'}+p.x*${op > 0.4 ? '.07' : '7.'}+uTime*2.2); vec3 c = mix(vec3(.30,.72,1.15), vec3(1.25,1.4,1.5), clamp(f+uHit*.7,0.,1.)); gl_FragColor = vec4(c, uA*clamp(${op.toFixed(2)}+f*.8+g*.05+uHit*.4,0.,.95)); }` }) }
  private one(id: string) { let q = this.all.get(id); if (!q) this.all.set(id, (q = { k: 0, lift: 0, hit: 0, ice: 0 })); return q }
  block(id: string) { this.one(id).hit = 1 }
  /** A ring of crystals grows out of the snow. */ ring(x: number, y: number, r: number, n: number, life: number, up = false) { this.list.push({ x, y, at: this.clock, life, r, n, up }) }
  /** For every snowman every frame. Returns how high he is lifted. */
  step(id: string, dt: number, pw: number, iced: boolean, x: number, y: number, h: number, face: number, seen: boolean, calm: boolean) {
    const q = this.one(id), fly = pw === 2 && seen; q.lift += ((fly ? 1 : 0) - q.lift) * Math.min(1, dt * (fly ? 6 : 9)); q.k += ((pw === 5 && seen ? 1 : 0) - q.k) * Math.min(1, dt * 12); q.ice += ((iced && seen ? 1 : 0) - q.ice) * Math.min(1, dt * 16); q.hit = Math.max(0, q.hit - dt * 3.2)
    const lift = q.lift * (66 + (calm ? 0 : Math.sin(this.clock * 3.4) * 7))
    if (q.lift > 0.02) { if (!q.rug) { q.rug = new T.Mesh(this.rugG, this.rugM); q.rug.frustumCulled = false; this.s.add(q.rug) } q.rug.visible = true; q.rug.position.set(x, h + lift - 7, y); q.rug.rotation.set(0, Math.PI / 2 - (face * Math.PI) / 180, 0); q.rug.scale.setScalar(0.35 + 0.65 * q.lift) } else if (q.rug) q.rug.visible = false
    if (q.k > 0.02) { if (!q.shell) { q.shell = new T.Mesh(this.shellG, this.ice(0.1, 2.2)); q.shell.renderOrder = 7; this.s.add(q.shell) } q.shell.visible = true; const r = 112 * (0.6 + 0.4 * q.k) * (1 + q.hit * 0.08); q.shell.position.set(x, h + lift + 84, y); q.shell.scale.set(r, r * 1.08, r); const U = (q.shell.material as T.ShaderMaterial).uniforms; U.uA.value = q.k; U.uHit.value = q.hit } else if (q.shell) q.shell.visible = false
    if (q.ice > 0.02) { if (!q.block) { q.block = new T.Mesh(this.blockG, this.ice(0.42, 1.4)); q.block.renderOrder = 7; this.s.add(q.block) } q.block.visible = true; q.block.position.set(x + (calm ? 0 : Math.sin(this.clock * 46) * 2.2 * q.ice), h - 4, y); q.block.scale.setScalar(0.7 + 0.3 * q.ice); (q.block.material as T.ShaderMaterial).uniforms.uA.value = q.ice } else if (q.block) q.block.visible = false
    return lift
  }
  tick(dt: number) {
    this.clock += dt; this.time.value = this.clock; let n = 0; this.list = this.list.filter(q => this.clock - q.at < q.life + 0.35)
    for (const q of this.list) { const t = this.clock - q.at, k = Math.min(1, t / 0.16) * (t > q.life ? Math.max(0, 1 - (t - q.life) / 0.35) : 1); for (let i = 0; i < q.n && n < 72; i++) { const a = (i / q.n) * 6.283 + q.at, s = k * (0.75 + ((i * 7) % 5) * 0.16), out = q.up ? 1 + t * 1.6 : 1; this.o.position.set(q.x + Math.cos(a) * q.r * out, -6, q.y + Math.sin(a) * q.r * out); this.o.rotation.set(Math.sin(a) * 0.34, a, -Math.cos(a) * 0.34); this.o.scale.set(s, s * 1.25, s); this.o.updateMatrix(); this.gems.setMatrixAt(n++, this.o.matrix) } }
    this.gems.count = n; this.gems.instanceMatrix.needsUpdate = true
  }
  free() { for (const q of this.all.values()) { (q.shell?.material as T.Material)?.dispose(); (q.block?.material as T.Material)?.dispose() } this.rugG.dispose(); this.rugM.dispose(); this.shellG.dispose(); this.blockG.dispose(); this.gems.geometry.dispose(); (this.gems.material as T.Material).dispose() }
}
export { POWER }
