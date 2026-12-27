import * as T from 'three'
import type { Man } from '../../shared/scene'
import type { Adj } from '../../shared/ids'
import { bodyOf } from '../art/man'
import { build, refit, type Rig } from './man3'
import { deg, V } from './kit'
import { occlusion } from './occ'

/** One renderer for the whole page. Each view asks it for a picture and copies it, so a room of six costs one GPU context. */
let R: T.WebGLRenderer | null | undefined, scene: T.Scene, cam: T.OrthographicCamera, key: T.DirectionalLight
const start = () => {
  if (R !== undefined) return R
  try {
    const c = document.createElement('canvas'); R = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'default' })
    if (!R.capabilities.isWebGL2) throw new Error('webgl2')
  } catch { R = null; return null }
  R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.setClearColor(0, 0)
  scene = new T.Scene(); cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 6000); cam.position.set(0, 0, 3000)
  scene.add(new T.HemisphereLight('#F1F7FF', '#B9CFEA', 2.35))
  key = new T.DirectionalLight('#FFF3E2', 1.7); key.position.set(-560, 1050, 1050); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0008; key.shadow.normalBias = 4; scene.add(key, key.target)
  const rim = new T.DirectionalLight('#BFDDFF', 0.95); rim.position.set(900, 500, -700); scene.add(rim)
  const fill = new T.DirectionalLight('#FFFFFF', 0.28); fill.position.set(500, 100, 1200); scene.add(fill)
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault() })
  return R
}
export const can3d = () => !!start()

/** Everything that moves. All zero is him standing still. */
export type Pose = { hop: number; squash: number; lean: number; sway: number; yaw: number; pitch: number; roll: number; blink: number; armL: number; armR: number; reach: number; tail: number }
export const REST: Pose = { hop: 0, squash: 0, lean: 0, sway: 0, yaw: 0, pitch: 0, roll: 0, blink: 0, armL: 0, armR: 0, reach: 0, tail: 0 }
export const pose = (r: Rig, a: number, p: Pose = REST) => {
  r.root.rotation.set(0, a * deg, 0)
  const s = 1 + p.squash; r.body.scale.set(r.k / Math.sqrt(s), r.k * s, r.k / Math.sqrt(s)); r.body.position.y = p.hop; r.body.rotation.set(p.lean * deg, 0, p.sway * deg)
  r.head.rotation.set(p.pitch * deg, p.yaw * deg, p.roll * deg, 'YXZ')
  r.armL.rotation.set(-p.reach * 0.4 * deg, 0, -p.armL * deg); r.armR.rotation.set(-p.reach * deg, 0, p.armR * deg)
  for (const l of r.lids) l.scale.y = 1 - 0.93 * p.blink
  r.tails.forEach((t, i) => { t.rotation.z = (t.userData.z as number) + p.tail * (0.8 + (i % 2) * 0.35) * deg })
  // a held picture stays in front of the belly it would otherwise sink into, unless his hand really is round the back
  for (const b of r.boards) { const q = new T.Quaternion(); b.parent!.updateWorldMatrix(true, false); b.parent!.getWorldQuaternion(q); const z = b.userData.z0 ?? (b.userData.z0 = b.rotation.z); b.quaternion.copy(q.invert()).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), z as number)); const home = (b.userData.p0 ??= b.position.clone()) as T.Vector3; b.position.copy(home); b.updateWorldMatrix(true, false); const w = b.getWorldPosition(V()); if (w.z > -40) { w.z = Math.max(w.z, r.box.r * 0.55 + 120); b.position.copy(b.parent!.worldToLocal(w)) } }
}
export type Rect = { x: number; y: number; w: number; h: number }
/** The box that holds him whichever way he faces (his own units, feet at 0,0, y down like the scene). */
export const frameOf = (r: Rig): Rect => { const w = Math.ceil(r.box.r + 26), t = Math.ceil(r.box.top + 60); return { x: -w, y: -t, w: w * 2, h: t + 46 } }
/** Draws one snowman into a 2D canvas, filling it. */
export const shoot = (r: Rig, q: Rect, out: CanvasRenderingContext2D, w: number, h: number, dx = 0, dy = 0) => {
  const g = start(); if (!g) return
  const cw = g.domElement.width, chh = g.domElement.height
  if (cw < w || chh < h) g.setSize(Math.max(cw, w), Math.max(chh, h), false)
  const H = g.domElement.height; g.setViewport(0, 0, w, h); g.setScissor(0, 0, w, h); g.setScissorTest(true)
  cam.left = q.x; cam.right = q.x + q.w; cam.top = -q.y; cam.bottom = -(q.y + q.h); cam.updateProjectionMatrix()
  const c = key.shadow.camera, m = Math.max(r.box.r, r.box.top * 0.62) + 40; if (c.right !== m) { c.left = -m; c.right = m; c.top = m; c.bottom = -m; c.near = 10; c.far = 4000; c.updateProjectionMatrix() } key.target.position.set(0, r.box.top * 0.48, 0); key.position.set(-560, 1050 + r.box.top * 0.48, 1050)
  scene.add(r.root); g.render(scene, cam); scene.remove(r.root)
  out.drawImage(g.domElement, 0, H - h, w, h, dx, dy, w, h)
}

// ---------- pieces under the finger ----------
export type Piece = { x: number; y: number; r: number; z: number }
const infos = new WeakMap<T.Object3D, { c: T.Vector3; r: number }>()
const partOf = (r: Rig, k: string) => { let q: T.Object3D | null = null; r.root.traverse(o => { if (o.name === '!p:' + k) q = o }); return q as T.Object3D | null }
/** Where a piece is right now: centre and size in his units, and whether it faces us (z > 0). */
export const pieceAt = (r: Rig, k: Adj, a: number): Piece | null => {
  if (k === 'eyes') { const l = pieceAt(r, 'eyeL', a), q = pieceAt(r, 'eyeR', a); return l && q ? { x: (l.x + q.x) / 2, y: (l.y + q.y) / 2, r: Math.max(l.r, Math.hypot(l.x - q.x, l.y - q.y) / 2 + l.r * 0.8), z: (l.z + q.z) / 2 } : null }
  const o = partOf(r, k); if (!o) return null
  pose(r, a); r.root.updateMatrixWorld(true)
  let i = infos.get(o)
  if (!i) { const inv = o.matrixWorld.clone().invert(), b = new T.Box3(), v = V(); o.traverse(q => { const g = (q as T.Mesh).geometry; if (!g) return; const p = g.attributes.position, s = Math.max(1, Math.floor(p.count / 400)), M = inv.clone().multiply(q.matrixWorld); for (let n = 0; n < p.count; n += s) b.expandByPoint(v.fromBufferAttribute(p, n).applyMatrix4(M)) }); if (b.isEmpty()) return null; const s = b.getSize(V()); i = { c: b.getCenter(V()), r: Math.max(s.x, s.y) / 2 }; infos.set(o, i) }
  const p = i.c.clone().applyMatrix4(o.matrixWorld), s = o.getWorldScale(V()).x; return { x: p.x, y: -p.y, r: i.r * s, z: p.z }
}
const ray = new T.Raycaster()
/** What is under a point of the picture: a piece's name, `head`, or `ball0`, `ball1`… */
export const pick = (r: Rig, m: Man, a: number, x: number, y: number): string | null => {
  pose(r, a); r.root.updateMatrixWorld(true); ray.set(V(x, -y, 3000), V(0, 0, -1))
  const hit = ray.intersectObject(r.root, true).find(h => { const mm = (h.object as T.Mesh).material as T.Material; return !(mm.transparent && mm.opacity < 0.5) }); let name: string | null = null
  if (hit) { let o: T.Object3D | null = hit.object; while (o) { if (o.name.startsWith('!p:')) { name = o.name.slice(3); break } if (o.name === '!head') { name = 'head'; break } o = o.parent } }
  // small things get a little extra reach for thumbs
  if (!name || name === 'head') for (const k of ['nose', 'eyeL', 'eyeR', 'mouth'] as Adj[]) { const p = pieceAt(r, k, a); if (p && p.z > 0 && Math.hypot(p.x - x, p.y - y) < Math.max(p.r * 1.15, 26)) return k }
  if (name || !hit) return name
  const B = bodyOf(m), i = B.balls.reduce((q, b, n) => (Math.abs((y / B.k - b[1]) / b[3]) < Math.abs((y / B.k - B.balls[q][1]) / B.balls[q][3]) ? n : q), 0); return 'ball' + i
}

// ---------- life ----------
const keyOf = (m: Man) => JSON.stringify({ ...m, x: 0, y: 0, s: 1, a: 0 })
const spring = (v: number, x: number, to: number, k: number, d: number, dt: number): [number, number] => { v += (-(x - to) * k - v * d) * dt; return [x + v * dt, v] }
/** One living snowman: turns with weight, breathes, blinks, glances about, and wobbles when he is dressed. */
export class Living {
  rig: Rig | null = null; key = ''; a = 0; dirty = true
  private va = 0; private lag = 0; private vl = 0; private sq = 0; private vs = 0; private t = Math.random() * 20; private nextBlink = 2; private blink = 0; private look = 0; private tilt = 0; private nextLook = 3; private toLook = 0; private toTilt = 0; private hopT = -1; private wave = 0
  constructor(private onReady: () => void = () => undefined) {}
  /** The design as it should be now. Dressing makes him wobble; dragging a piece does not. */
  set(m: Man) {
    const k = keyOf(m); if (k === this.key) return; const first = !this.key, was = this.style, ready = () => { this.dirty = true; this.onReady() }
    if (!this.rig || !refit(this.rig, m, ready)) { this.rig?.own(); this.rig = build(m, ready) }
    this.key = k; this.dirty = true; this.style = JSON.stringify({ ...m, x: 0, y: 0, s: 1, a: 0, adj: 0, balls: m.balls.length, tall: 0, w: 1, h: 1, hd: 1 }); if (!first && was !== this.style) this.vs += 1.5
  }
  private style = ''
  hop() { this.hopT = 0; this.vs -= 1.2 }
  /** Head follows a point of interest, -1..1 across and down. */
  watch(x: number, y: number) { this.toLook = x * 22; this.toTilt = y * 10; this.nextLook = this.t + 2.5 }
  step(dt: number, angle: number, still: boolean): Pose {
    dt = Math.min(dt, 0.05); this.t += dt
    if (still) { this.a = angle; return REST }
    // the body turns exactly with the wheel, so pins stay put on it; head, scarf and arms follow with their own weight
    const d = ((angle - this.a + 540) % 360) - 180; this.a = angle; if (dt > 0) this.va += (Math.max(-900, Math.min(900, d / dt)) - this.va) * Math.min(1, dt * 14)
    for (let n = 0; n < 2; n++) { const h = dt / 2; [this.lag, this.vl] = spring(this.vl, this.lag, -this.va * 0.075, 120, 11, h); [this.sq, this.vs] = spring(this.vs, this.sq, 0, 260, 13, h) }
    if (this.t > this.nextBlink) { this.blink += dt * 9; if (this.blink >= 2) { this.blink = 0; this.nextBlink = this.t + 1.8 + Math.random() * 3.6 } }
    if (this.t > this.nextLook) { this.nextLook = this.t + 2.6 + Math.random() * 4; this.toLook = (Math.random() - 0.5) * 22; this.toTilt = (Math.random() - 0.5) * 5 }
    this.look += (this.toLook - this.look) * Math.min(1, dt * 3.4); this.tilt += (this.toTilt - this.tilt) * Math.min(1, dt * 3.4)
    let hop = 0; if (this.hopT >= 0) { this.hopT += dt * 2.3; if (this.hopT >= 1) { this.hopT = -1; this.vs -= 2.2 } else hop = Math.sin(this.hopT * Math.PI) * 46 }
    const br = Math.sin(this.t * 1.9), lag = Math.max(-26, Math.min(26, this.lag)); this.wave = Math.sin(this.t * 1.25)
    return { hop, squash: br * 0.006 + this.sq * 0.12, lean: 0, sway: lag * 0.12, yaw: this.look + lag, pitch: this.tilt + br * 0.6, roll: this.wave * 1.1 + lag * 0.1, blink: this.blink > 1 ? 2 - this.blink : this.blink, armL: br * 1.6 - lag * 0.3, armR: br * 1.6 + lag * 0.3 + (hop ? 14 : 0), reach: 0, tail: this.wave * 2 - lag * 0.7 }
  }
  draw(out: CanvasRenderingContext2D, w: number, h: number, q: Rect, p: Pose) { if (!this.rig) return; pose(this.rig, this.a, p); out.clearRect(0, 0, w, h); shoot(this.rig, q, out, w, h); this.dirty = false }
  free() { this.rig?.own(); this.rig = null; this.key = '' }
}

/** A still picture of him, for cards, thumbnails and the battle. Waits until the thing in his hand is drawn. */
export const still = async (m: Man, q: Rect | null, scale: number, a = m.a): Promise<{ c: HTMLCanvasElement; q: Rect } | null> => {
  if (!start()) return null
  let ok: () => void = () => undefined; const wait = new Promise<void>(r => { ok = r }), r = build(m, () => ok())
  if (m.hold !== 'none') { const { picReady } = await import('./pics'); if (!picReady(m.hold)) await Promise.race([wait, new Promise(s => setTimeout(s, 2500))]) }
  const f = q ?? frameOf(r), z = Math.min(scale, 2300 / f.w, 2300 / f.h), w = Math.max(1, Math.round(f.w * z)), h = Math.max(1, Math.round(f.h * z)), c = document.createElement('canvas'); c.width = w; c.height = h; r.root.rotation.set(0, 0, 0); occlusion(r.root, r.box.top, r.box.r).step(99); pose(r, a); shoot(r, f, c.getContext('2d')!, w, h); r.own(); return { c, q: f }
}
