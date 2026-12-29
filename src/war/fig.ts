import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Man } from '../../shared/scene'
import { bodyOf } from '../art/body'
import type { Rig } from '../three/man3'
import { shadeNow } from '../three/occ'
import type { Fx } from './quality'
import { COMMON, defs, OUT, type Air } from './shade'

/** The editor's snowman, made light enough for six of them in one street: same shapes and colours, one material, lit by the town he stands in. */
export type FigMat = T.ShaderMaterial & { uniforms: { uWarm: { value: number }; uHurt: { value: number }; uCold: { value: number }; uOut: { value: number }; uGhost: { value: number }; uMoon: { value: number } } }
export const figMat = (a: Air, two: boolean, fx: Fx) => new T.ShaderMaterial({ defines: defs(fx), uniforms: { ...a, uMoon: { value: 0.8 }, uWarm: { value: 0.3 }, uHurt: { value: 0 }, uCold: { value: 0 }, uOut: { value: 0 }, uGhost: { value: 0 } }, side: two ? T.DoubleSide : T.FrontSide,
  vertexShader: `${COMMON} attribute vec4 aCol; varying vec3 vC, vN, vP; varying float vE, vD, vF; void main(){ mat4 m = modelMatrix;
#ifdef USE_INSTANCING
m = m*instanceMatrix;
#endif
vec4 w = m*vec4(position,1.); vP = w.xyz; vN = normalize(mat3(m)*normal); vC = aCol.rgb; vE = aCol.a; vec4 q = viewMatrix*w; vD = -q.z; vF = veil(vP, cameraPosition, vD)*.55; gl_Position = projectionMatrix*q; }`,
  fragmentShader: `${COMMON} uniform float uWarm, uHurt, uCold, uOut, uGhost, uMoon; varying vec3 vC, vN, vP; varying float vE, vD, vF;
#ifdef FX_ENV
uniform samplerCube uEnv;
#endif
void main(){ if (uGhost > 0. && fract(52.9829189*fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715)))) < uGhost) discard; vec3 n = normalize(vN), v = normalize(cameraPosition-vP); ${two ? 'if (!gl_FrontFacing) n = -n;' : ''} float up = .5+.5*n.y, nm = dot(n, MOONV), fr = pow(1.-max(0.,dot(n,v)),2.6), key = max(0., dot(n, normalize(vec3(-.42,.62,.68)))), wrap = max(0., (nm+.45)/1.45), reach = .25+.75*uMoon;
vec3 fill = SKY*(1.1+1.0*up);
#ifdef FX_ENV
fill = mix(fill, textureLod(uEnv, n, 5.).rgb*1.35 + SKY*.55, uEnvOn*.72);
#endif
/* snow and wool let light creep round the edge (wrapped light), and glow a little against the moon */
vec3 c = vC*(fill + MOO*1.5*mix(max(0.,nm), wrap*wrap, .6)*reach + vec3(.27,.31,.42)*key + WARM*uWarm*uOn*1.5*(.35+.65*max(0.,dot(n,normalize(vec3(.1,.35,.9)))))) + vC*vE*1.4;
#ifdef FX_THIN
c += vC*vC*(MOO*.55*max(0.,dot(-v,MOONV)+.35)*reach + vec3(.02,.05,.10))*fr*1.2;
#endif
c += fr*(MOO*(.45+.9*max(0.,nm))*reach + WARM*.5*uWarm*uOn)*.85;
c = mix(c, vec3(1.35,1.4,1.5), uHurt*.75); c = mix(c, vec3(.16,.62,1.15)*(.5+dot(c,vec3(.4))), uCold*.7); c *= 1.-.25*uOut; c += uGhost*vec3(.10,.22,.34); gl_FragColor = vec4(haze(lit(c), vF), 1.); ${OUT} }` }) as FigMat

export const lighten = (r: Rig, a: Air, fx: Fx): { mats: FigMat[]; calls: number; free: () => void } => {
  const one = figMat(a, false, fx), two = figMat(a, true, fx); two.uniforms = one.uniforms; shadeNow(r.root, r.box.top, r.box.r, 18); const made: T.BufferGeometry[] = [], flats: T.Material[] = []; let calls = 0
  const plain = (m: T.Material) => { const s = m as T.MeshStandardMaterial; return s.isMeshStandardMaterial && !s.map && !s.transparent }
  const bake = (g0: T.BufferGeometry, m: T.MeshStandardMaterial) => { const g = g0.index ? g0.toNonIndexed() : g0.clone(), n = g.attributes.position.count, c = new Float32Array(n * 4), v = m.vertexColors ? g.attributes.color : null, o = g.attributes.occ, e = Math.max(m.emissive.r, m.emissive.g, m.emissive.b) * m.emissiveIntensity; for (let i = 0; i < n; i++) { const d = o ? o.getX(i) : 0; c.set([m.color.r * (v ? v.getX(i) : 1) * (1 - d * 0.72), m.color.g * (v ? v.getY(i) : 1) * (1 - d * 0.7), m.color.b * (v ? v.getZ(i) : 1) * (1 - d * 0.58), e], i * 4) } for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.setAttribute('aCol', new T.BufferAttribute(c, 4)); return g }
  /** Fewer points where nobody could tell: near neighbours become one, by a grid a hundredth of his height. */
  const thin = (g: T.BufferGeometry) => { const P = g.attributes.position.array as Float32Array, N = g.attributes.normal.array as Float32Array, A = g.attributes.aCol.array as Float32Array, n = P.length / 3; g.computeBoundingBox(); const s = g.boundingBox!.getSize(new T.Vector3()), q = Math.min(r.box.top / 105, Math.max(s.x, s.y, s.z) / 24), rep = new Map<number, number>(), id = new Int32Array(n); for (let i = 0; i < n; i++) { const k = (Math.round(P[i * 3] / q) + 2048) * 16777216 + (Math.round(P[i * 3 + 1] / q) + 2048) * 4096 + Math.round(P[i * 3 + 2] / q) + 2048; let f = rep.get(k); if (f === undefined) rep.set(k, (f = i)); id[i] = f } const p: number[] = [], nn: number[] = [], a: number[] = []; for (let i = 0; i < n; i += 3) { const t = [id[i], id[i + 1], id[i + 2]]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue; for (let j = 0; j < 3; j++) { const v = t[j] * 3, w = (i + j) * 3; p.push(P[v], P[v + 1], P[v + 2]); nn.push(N[w], N[w + 1], N[w + 2]); const c = (i + j) * 4; a.push(A[c], A[c + 1], A[c + 2], A[c + 3]) } } if (p.length < 30) return g; const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); o.setAttribute('aCol', new T.Float32BufferAttribute(a, 4)); g.dispose(); return o }
  const homes: T.Object3D[] = []; r.root.traverse(o => homes.push(o))
  for (const h of homes) {
    const bins: [T.Mesh[], T.Mesh[]] = [[], []]
    for (const c of [...h.children]) { const q = c as T.Mesh; if (!q.isMesh || q.name.startsWith('!') || q.children.length || !plain(q.material as T.Material)) continue; bins[(q.material as T.Material).side === T.DoubleSide ? 1 : 0].push(q) }
    bins.forEach((l, i) => { if (!l.length) return; const gs = l.map(q => { q.updateMatrix(); const g = thin(bake(q.geometry, q.material as T.MeshStandardMaterial)); g.applyMatrix4(q.matrix); return g }), g = gs.length > 1 ? mergeGeometries(gs)! : gs[0]; if (gs.length > 1) gs.forEach(q => q.dispose()); made.push(g); l.forEach(q => h.remove(q)); h.add(new T.Mesh(g, i ? two : one)) })
  }
  r.root.traverse(o => { const q = o as T.Mesh; if (!q.isMesh) return; calls++; if (!(q.material as T.Material).transparent) q.layers.enable(1); const m = q.material as T.MeshStandardMaterial; if ((m as unknown as T.ShaderMaterial).isShaderMaterial) return; if (plain(m)) { const g = thin(bake(q.geometry, m)); made.push(g); q.geometry = g; q.material = m.side === T.DoubleSide ? two : one } else if (m.isMeshStandardMaterial) { const b = new T.MeshBasicMaterial({ toneMapped: false, map: m.map, color: m.color.clone().multiplyScalar(0.86), transparent: m.transparent, opacity: m.opacity, side: m.side, depthWrite: m.depthWrite, alphaTest: m.alphaTest, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits }); flats.push(b); q.material = b } })
  return { mats: [one], calls, free: () => { made.forEach(g => g.dispose()); flats.forEach(m => m.dispose()); one.dispose(); two.dispose() } }
}

/** His own outline thrown by the moon: the balls he is built from, softer the further they are from his feet. */
export const moonShadow = (m: Man, top: number): T.Mesh => {
  const c = document.createElement('canvas'); c.width = 96; c.height = 128; const g = c.getContext('2d')!, B = bodyOf(m), k = 112 / top, W = 1.35; g.fillStyle = '#0D1C46'
  B.balls.forEach((b, i) => { g.filter = `blur(${2.5 + i * 1.6}px)`; g.beginPath(); g.ellipse(48 + b[0] * B.k * k * W, 122 + b[1] * B.k * k, b[2] * B.k * k * W, b[3] * B.k * k, 0, 0, 7); g.fill() }); g.filter = 'none'
  { const d = g.getImageData(0, 0, 96, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 96; x++) d.data[(y * 96 + x) * 4 + 3] *= (0.62 * (0.35 + 0.65 * (y / 128))) ; g.putImageData(d, 0, 0) }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const q = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), new T.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, depthWrite: false, ...LAID })); q.userData.w = (96 / (112 * W)) * 1; q.matrixAutoUpdate = false; q.renderOrder = 2; q.frustumCulled = false; return q
}
/** Pictures lying on uneven snow are drawn a hand's breadth nearer, so no drift cuts through them. */
export const LAID = { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -2400 }
const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(0, 1, 0), dir = new T.Vector3()
/** Lays the shadow from his feet away from the moon. */
export const castTo = (q: T.Mesh, moon: T.Vector3, x: number, y: number, z: number, h: number, wide = 1) => { dir.set(-moon.x / moon.y, 0, -moon.z / moon.y); Y.copy(dir).multiplyScalar(h * 1.14); X.set(dir.z, 0, -dir.x).normalize().multiplyScalar(-h * 0.86 * 1.0 * wide); q.matrix.makeBasis(X, Y, Z); q.matrix.setPosition(x - dir.x * h * 0.06, y, z - dir.z * h * 0.06); q.matrixWorldNeedsUpdate = true }
/** One colour all over, for things thrown and picked up. */
export const dyed = (g: T.BufferGeometry, c: string, glow = 0) => { const C = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b, glow], i * 4); g.setAttribute('aCol', new T.BufferAttribute(a, 4)); return g }
