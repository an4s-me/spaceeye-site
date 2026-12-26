import * as T from 'three'
import type { Man } from '../../shared/scene'
import { CITY, clear, lift } from '../../shared/city'
import { RULES, walk, type Body, type Look, type Snap, type WarEvent, type WarInfo } from '../../shared/war'
import { bodyOf, girth } from '../art/man'
import { angleOf, HOME_POSE, manLy } from '../art/scene'
import { base } from '../art/items'
import { build, type Rig } from '../three/man3'
import { pose, REST, type Pose } from '../three/stage3'
import { itemTexture } from '../three/pics'
import { buildTown, freeTown, RAD, shadowTex, type TownParts } from './town'

export type TreeArt = { c: HTMLCanvasElement; w: number; h: number; foot: number }
export type Hud = { t: number; left: number; phase: Snap['p']; rows: { id: string; hp: number; pts: number; ice: number; out: boolean; away: boolean }[]; cd: number; follow: string }
export type Tag = { id: string; x: number; y: number; on: boolean; /** pointing at someone off screen */ edge: number | null }
type Fig = { id: string; rig: Rig; k: number; x: number; y: number; vx: number; vy: number; face: number; step: number; sq: number; vs: number; arm: number; blink: number; next: number; ko: number; hurt: number; hp: number; out: boolean; away: boolean; shadow: T.Mesh; ring: T.Mesh; pins: T.Mesh[]; buf: [number, number, number, number, number, number][] }
export type Sound = (k: 'throw' | 'ice' | 'hit' | 'hurt' | 'splat' | 'pick' | 'go' | 'out' | 'step', near: number) => void
const TILT = 42 * RAD, FOV = 38, LATE = 110, HAND = 78
const turn = (a: number, b: number) => ((b - a + 540) % 360) - 180

/** Eyes on the town. Takes pictures from the server, moves your own snowman at once, and keeps both honest. */
export class World {
  private r: T.WebGLRenderer; private s = new T.Scene(); private cam = new T.PerspectiveCamera(FOV, 1, 60, 9000); private town: TownParts; private figs = new Map<string, Fig>()
  private snaps: Snap[] = []; private off = 0; private seen = 0; private queue: { at: number; e: WarEvent }[] = []
  private me: Body | null = null; private err = { x: 0, y: 0 }; private hist: { at: number; m: { x: number; y: number }; dt: number }[] = []; private acc = 0; private stun = false
  private move = { x: 0, y: 0 }; private aimA: number | null = null; private cdAt = 0
  private look = new T.Vector3(1700, 0, 1300); private shake = 0; private w = 1; private h = 1; private dist = 1400; private clock = 0; private slow = 0; private pr: number
  private balls: T.InstancedMesh; private ices: T.InstancedMesh; private bits: { p: T.Vector3; v: T.Vector3; life: number; s: number; ice: boolean }[] = []; private bitM: T.InstancedMesh; private bitI: T.InstancedMesh; private flakes: T.Points; private ballAt = new Map<number, number>(); private chunks: T.InstancedMesh; private halo: T.InstancedMesh; private arrow: T.Mesh; private o = new T.Object3D()
  watch = ''; dead = false; private canvas: HTMLCanvasElement
  constructor(canvas: HTMLCanvasElement, private info: WarInfo, private you: string, hue: (id: string) => string, treeArt: TreeArt | null, private rtt: () => number, private sound: Sound, private calm: boolean, private tier: 0 | 1 | 2) {
    this.canvas = canvas; this.r = new T.WebGLRenderer({ canvas, antialias: tier > 0, powerPreference: 'high-performance' }); this.r.toneMapping = T.NoToneMapping; this.pr = Math.min(devicePixelRatio || 1, [1, 1.6, 2][tier])
    this.s.background = new T.Color('#24406F'); this.s.fog = new T.Fog('#2C4B80', 1500, 2600)
    this.s.add(new T.HemisphereLight('#C6D9FF', '#8396C8', 1.95)); const d = new T.DirectionalLight('#FFDDB0', 1.55); d.position.set(-500, 900, 900); this.s.add(d); const b = new T.DirectionalLight('#9FC4FF', 0.7); b.position.set(500, 500, -900); this.s.add(b)
    this.town = buildTown(tier, treeArt, TILT); this.s.add(this.town.root)
    const sph = new T.IcosahedronGeometry(1, 2), inst = (g: T.BufferGeometry, m: T.Material, n: number) => { const q = new T.InstancedMesh(g, m, n); q.count = 0; q.frustumCulled = false; this.s.add(q); return q }, white = new T.MeshLambertMaterial({ color: '#FFFFFF', emissive: '#A9C6F2', emissiveIntensity: 0.35 }), iceM = new T.MeshLambertMaterial({ color: '#8FDCFF', emissive: '#3FA9E8', emissiveIntensity: 0.75, flatShading: true })
    this.balls = inst(sph, white, 48); this.ices = inst(new T.IcosahedronGeometry(1, 0), iceM, 48); this.bitM = inst(new T.IcosahedronGeometry(1, 0), white, 160); this.bitI = inst(new T.OctahedronGeometry(1, 0), iceM, 80)
    { const g = new T.ConeGeometry(15, 58, 6); g.translate(0, 26, 0); this.chunks = inst(g, iceM, RULES.iceField * 3) } this.halo = inst(new T.PlaneGeometry(150, 150).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: shadowTex(), color: '#5FD0FF', transparent: true, blending: T.AdditiveBlending, depthWrite: false }), RULES.iceField)
    { const g = new T.Shape(); g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(9, 120); g.lineTo(24, 120); g.lineTo(0, 158); g.lineTo(-24, 120); g.lineTo(-9, 120); this.arrow = new T.Mesh(new T.ShapeGeometry(g).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#FFE08A', transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false })); this.arrow.visible = false; this.arrow.renderOrder = 2; this.s.add(this.arrow) }
    { const n = calm ? 0 : [70, 170, 300][tier], a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([Math.random() * 1800 - 900, Math.random() * 700, Math.random() * 1800 - 900], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); this.flakes = new T.Points(g, new T.PointsMaterial({ color: '#FFFFFF', size: 7, transparent: true, opacity: 0.85, depthWrite: false })); this.flakes.frustumCulled = false; this.s.add(this.flakes) }
    info.looks.forEach(l => this.addFig(l, hue(l.id))); canvas.addEventListener('webglcontextlost', this.lost)
  }
  private lost = (e: Event) => { e.preventDefault() }
  /** The very snowman from the editor, pins included, brought to one common size so nobody is a bigger target. */
  private addFig(l: Look, hue: string) {
    const m: Man = { ...l.man, a: 0 }, rig = build(m, () => undefined), k = Math.min(172 / rig.box.top, 84 / rig.box.r), pins: T.Mesh[] = [], B = bodyOf(m), home = { ...m, ...HOME_POSE }
    rig.root.traverse(o => { o.castShadow = false }); rig.root.scale.setScalar(k); this.s.add(rig.root)
    for (const i of l.pins) { const ly = manLy(home, i.y), g = girth(B, ly), a = angleOf(i, { man: home, tree: { x: 0, y: 0, s: 1 } as never }) * RAD, tx = itemTexture(i.k, () => undefined), z = (i.s / home.s) * base(i.k) / B.k, q = new T.Mesh(new T.PlaneGeometry(tx.size, tx.size), new T.MeshBasicMaterial({ map: tx.map, transparent: true, alphaTest: 0.06, side: T.DoubleSide })), R = Math.max(20, g.r) * 1.03 + 6; q.position.set(g.x + Math.sin(a) * R, -ly, Math.cos(a) * R); q.rotation.set(0, a, 0); q.rotateZ(-i.r * RAD); q.scale.set((i.f ? -1 : 1) * z, z, z); rig.body.add(q); pins.push(q) }
    const shadow = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false })), w = Math.min(230, B.balls[0][2] * B.k * k * 3.3); shadow.scale.set(w, 1, w * 0.86); shadow.renderOrder = 1; this.s.add(shadow)
    const ring = new T.Mesh(new T.RingGeometry(58, 67, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: hue, transparent: true, opacity: l.id === this.you ? 0.95 : 0.6, depthWrite: false })); ring.renderOrder = 2; this.s.add(ring)
    this.figs.set(l.id, { id: l.id, rig, k, x: 0, y: -9999, vx: 0, vy: 0, face: 90, step: 0, sq: 0, vs: 0, arm: 0, blink: 0, next: 1 + Math.random() * 3, ko: 0, hurt: 0, hp: 100, out: false, away: false, shadow, ring, pins, buf: [] })
  }
  size(w: number, h: number) { this.w = w; this.h = h; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; const t = Math.tan((FOV / 2) * RAD); this.dist = Math.min(2500, Math.max(470 / t / this.cam.aspect, 400 / t)); this.cam.updateProjectionMatrix(); const f = this.s.fog as T.Fog; f.near = this.dist * 1.05; f.far = this.dist * 1.95; (this.town.glow.material as T.ShaderMaterial).uniforms.k.value = (h * this.pr) / (2 * t) }

  // ---------- what the player wants ----------
  steer(x: number, y: number) { this.move = { x, y } }
  aim(a: number | null) { this.aimA = a }
  get ready() { return performance.now() > this.cdAt }
  /** Where a plain tap throws: the nearest person you could really hit, leaning towards the way you face; otherwise straight ahead. */
  target(): number { const m = this.figs.get(this.you); if (!m) return 90; let best = m.face, score = 1e9; for (const f of this.figs.values()) { if (f.id === this.you || f.out) continue; const dx = f.x - m.x, dy = f.y - m.y, d = Math.hypot(dx, dy); if (d > RULES.reach * 1.02) continue; const lead = d / RULES.snowV, a = (Math.atan2(dy + f.vy * lead, dx + f.vx * lead) / RAD + 360) % 360, q = d + Math.abs(turn(m.face, a)) * 1.6 + (clear(m, f) ? 0 : 500); if (q < score) { score = q; best = a } } return best }
  /** Town point under a place on the screen. */
  ground(px: number, py: number) { const a = new T.Vector3((px / this.w) * 2 - 1, 1 - (py / this.h) * 2, 0.5).unproject(this.cam).sub(this.cam.position), k = (HAND - this.cam.position.y) / a.y; return { x: this.cam.position.x + a.x * k, y: this.cam.position.z + a.z * k } }
  at(id = this.you) { const f = this.figs.get(id); return f && f.y > -999 ? { x: f.x, y: f.y, face: f.face } : null }
  /** The hand moves now; whether a ball really leaves it is the server's word. */
  threw(a: number) { const m = this.figs.get(this.you); if (!m) return; this.cdAt = performance.now() + RULES.cooldown * 1000; m.face = a; m.arm = 1; m.vs -= 1.2; this.sound('throw', 1) }

  // ---------- what the server says ----------
  snap(q: Snap) {
    const now = performance.now(), o = now - q.t; if (!this.snaps.length || o < this.off) this.off = o; else this.off += (o - this.off) * 0.02
    this.snaps.push(q); if (this.snaps.length > 40) this.snaps.shift(); this.seen = now
    for (const f of q.f) { const g = this.figs.get(f[0]); if (!g) continue; g.buf.push([q.t, f[1], f[2], f[3], f[10], f[11]]); if (g.buf.length > 40) g.buf.shift(); g.away = !!(f[7] & 4); if (f[0] === this.you && f[7] & 1) this.me = null }
    q.e.forEach(e => this.queue.push({ at: q.t, e }))
    const m = q.f.find(f => f[0] === this.you); if (!m || m[7] & 1) return
    // Take the server's place, then walk again through everything it could not have heard yet
    const b: Body = { x: m[1], y: m[2], vx: m[10], vy: m[11] }, from = now - Math.min(600, this.rtt()); this.stun = !!(m[7] & 2); this.hist = this.hist.filter(h => h.at > now - 900); if (q.p === 'play') for (const h of this.hist) if (h.at > from) walk(b, h.m, h.dt, this.stun)
    if (this.me) { const dx = this.me.x + this.err.x - b.x, dy = this.me.y + this.err.y - b.y; this.err = Math.hypot(dx, dy) > 260 ? { x: 0, y: 0 } : { x: dx, y: dy } } this.me = b
  }
  private burst(x: number, y: number, z: number, n: number, ice: boolean, a?: number) { const N = Math.round(n * [0.4, 0.75, 1][this.tier] * (this.calm ? 0.4 : 1)); for (let i = 0; i < N; i++) { const q = Math.random() * 6.28, u = 60 + Math.random() * 190; this.bits.push({ p: new T.Vector3(x, y, z), v: new T.Vector3(Math.cos(q) * u + (a === undefined ? 0 : Math.cos(a * RAD) * 150), 90 + Math.random() * 230, Math.sin(q) * u + (a === undefined ? 0 : Math.sin(a * RAD) * 150)), life: 0.5 + Math.random() * 0.45, s: 3 + Math.random() * 7, ice }) } if (this.bits.length > 230) this.bits.splice(0, this.bits.length - 230) }
  private near(x: number, y: number) { return Math.max(0, 1 - Math.hypot(x - this.look.x, y - this.look.z) / 1100) }
  private happen(e: WarEvent) {
    const f = (id: string) => this.figs.get(id)
    switch (e.e) {
      case 'go': this.sound('go', 1); break
      case 'throw': { const g = f(e.by); if (g && e.by !== this.you) { g.arm = 1; g.vs -= 1; this.sound(e.ice ? 'ice' : 'throw', this.near(g.x, g.y)) } break }
      case 'splat': this.burst(e.x, 34, e.y, 9, e.ice); this.sound('splat', this.near(e.x, e.y) * 0.7); break
      case 'hit': { const g = f(e.to), mine = e.to === this.you, own = e.by === this.you; this.burst(e.x, HAND, e.y, e.ice ? 26 : 17, false, e.a); if (e.ice) this.burst(e.x, HAND, e.y, 12, true, e.a); if (g) { g.hurt = e.d ? 0.55 : 0.2; g.vs -= e.ice ? 5 : 3.4 } if (e.d && !this.calm) { if (mine) this.shake = e.ice ? 1 : 0.65; else if (own) this.shake = 0.25; if (mine || own) this.slow = e.ice ? 0.07 : 0.045 } if (mine) navigator.vibrate?.(e.ice ? 60 : 30); this.sound(mine ? 'hurt' : 'hit', own ? 1 : this.near(e.x, e.y)); this.onHit?.(e); break }
      case 'out': { const g = f(e.id); if (g) { this.burst(g.x, 70, g.y, 40, false); this.sound('out', Math.max(0.4, this.near(g.x, g.y))) } break }
      case 'ice': if (e.id === this.you) this.sound('pick', 1); else { const g = f(e.id); if (g) this.sound('pick', this.near(g.x, g.y) * 0.5) } { const g = f(e.id); if (g) this.burst(g.x, 40, g.y, 8, true) } break
    }
    this.onEvent?.(e)
  }
  onHit?: (e: Extract<WarEvent, { e: 'hit' }>) => void; onEvent?: (e: WarEvent) => void

  // ---------- one picture ----------
  frame(ms: number): { hud: Hud | null; tags: Tag[] } {
    if (this.dead) return { hud: null, tags: [] }
    const now = performance.now(); let dt = Math.min(0.05, ms / 1000); this.clock += dt; if (this.slow > 0) { this.slow -= dt; dt *= 0.25 }
    const T1 = now - this.off, at = T1 - LATE, last = this.snaps[this.snaps.length - 1]
    this.queue = this.queue.filter(q => { const own = q.e.e === 'hit' ? q.e.by === this.you || q.e.to === this.you : q.e.e === 'ice' && q.e.id === this.you; if (q.at > (own ? T1 : at)) return true; this.happen(q.e); return false })
    // my own snowman answers the thumb in the same frame
    if (this.me && last?.p === 'play') { this.acc = Math.min(0.1, this.acc + Math.min(0.1, ms / 1000)); while (this.acc >= 1 / 60) { this.acc -= 1 / 60; walk(this.me, this.move, 1 / 60, this.stun); this.hist.push({ at: now, m: { ...this.move }, dt: 1 / 60 }) } }
    const fade = Math.exp(-dt * 11); this.err.x *= fade; this.err.y *= fade
    for (const f of this.figs.values()) {
      const S = last?.f.find(q => q[0] === f.id); if (S) { f.hp = S[4]; f.out = !!(S[7] & 1) }
      if (f.id === this.you && this.me && !f.out) { f.x = this.me.x + this.err.x; f.y = this.me.y + this.err.y; f.vx = this.me.vx; f.vy = this.me.vy; const want = this.aimA ?? (this.move.x || this.move.y ? (Math.atan2(this.move.y, this.move.x) / RAD + 360) % 360 : f.arm > 0.3 ? f.face : S && last!.p === 'count' ? S[3] : f.face); if (f.arm < 0.45 || this.aimA !== null) f.face += turn(f.face, want) * Math.min(1, dt * 14) }
      else if (f.buf.length) { let i = f.buf.length - 1; while (i > 0 && f.buf[i][0] > at) i--; const a = f.buf[i], b = f.buf[i + 1]; if (b && at >= a[0]) { const t = Math.min(1, (at - a[0]) / (b[0] - a[0] || 1)); f.x = a[1] + (b[1] - a[1]) * t; f.y = a[2] + (b[2] - a[2]) * t } else { const t = Math.min(0.12, Math.max(0, (at - a[0]) / 1000)); f.x = a[1] + a[4] * t; f.y = a[2] + a[5] * t } f.vx = a[4]; f.vy = a[5]; f.face += turn(f.face, a[3]) * Math.min(1, dt * 12) }
      this.draw(f, dt)
    }
    this.things(dt, T1, last)
    // the camera follows with a little look ahead and never shows the end of the world
    const w = this.figs.get(this.watch) ?? this.figs.get(this.you), F = w && w.y > -999 ? w : [...this.figs.values()].find(f => !f.out && f.y > -999)
    if (F) { const jump = Math.hypot(this.look.x - F.x, this.look.z - F.y) > 1500, k = jump ? 1 : 1 - Math.exp(-dt * 5.5), hw = this.dist * Math.tan((FOV / 2) * RAD) * this.cam.aspect, tx = Math.min(CITY.w - hw * 0.8, Math.max(hw * 0.8, F.x + F.vx * 0.28)), tz = Math.min(CITY.y1 - 150, Math.max(420, F.y + F.vy * 0.22 - 30)); this.look.x += ((hw * 1.6 > CITY.w ? CITY.w / 2 : tx) - this.look.x) * k; this.look.z += (tz - this.look.z) * k }
    this.shake = Math.max(0, this.shake - dt * 3.4); const sh = this.shake * this.shake * 26, sx = Math.sin(this.clock * 71) * sh, sy = Math.sin(this.clock * 83 + 2) * sh
    this.cam.position.set(this.look.x + sx, Math.cos(TILT) * this.dist + sy, this.look.z + Math.sin(TILT) * this.dist); this.cam.lookAt(this.look.x + sx, 40 + sy, this.look.z); this.cam.updateMatrixWorld()
    // roofs step aside when somebody is behind them
    for (const q of this.town.houses) { const hide = F && Math.abs(F.x - q.o.x) < q.o.w / 2 + 70 && F.y < q.o.y - q.o.h / 2 + 20 && F.y > q.o.y - q.o.h / 2 - q.H * 0.95, a = hide ? 0.34 : 1; if (Math.abs(a - q.a) < 0.01) continue; q.a += (a - q.a) * Math.min(1, dt * 8); if (Math.abs(a - q.a) < 0.02) q.a = a; q.g.traverse(o => { const m = o as T.Mesh; if (!m.isMesh) return; const mm = (m.userData.solo ??= (m.material as T.Material).clone()) as T.Material; const see = q.a < 0.99; if (mm.transparent !== see) { mm.transparent = see; mm.needsUpdate = true } mm.opacity = q.a; m.material = mm }) }
    this.town.twinkle(this.calm ? 0 : this.clock); this.r.render(this.s, this.cam)
    return { hud: last ? { t: last.t, left: last.p === 'done' ? 0 : Math.max(0, last.left - (now - this.seen) / 1000), phase: last.p, rows: last.f.map(f => ({ id: f[0], hp: f[4], pts: f[6], ice: f[5], out: !!(f[7] & 1), away: !!(f[7] & 4) })), cd: Math.max(0, (this.cdAt - now) / (RULES.cooldown * 1000)), follow: F?.id ?? '' } : null, tags: this.tags() }
  }
  private draw(f: Fig, dt: number) {
    const v = Math.hypot(f.vx, f.vy), go = Math.min(1, v / RULES.speed), up = lift(f.x, f.y); f.vs += (-f.sq * 210 - f.vs * 12) * dt; f.sq += f.vs * dt; f.arm = Math.max(0, f.arm - dt * 3.6); f.hurt = Math.max(0, f.hurt - dt)
    const was = f.step; if (!f.out && go > 0.08) f.step += dt * (5.2 + go * 5.6); else f.step += (Math.round(f.step / Math.PI) * Math.PI - f.step) * Math.min(1, dt * 10); const land = Math.floor(f.step / Math.PI) !== Math.floor(was / Math.PI) && go > 0.3; if (land) { f.vs -= 1.1; if (this.tier && !this.calm) this.burst(f.x, 6 + up, f.y + 10, 2, false); if (f.id === this.you) this.sound('step', 0.5) }
    f.next -= dt; if (f.next < 0) { f.blink = 1; f.next = 1.6 + Math.random() * 3 } f.blink = Math.max(0, f.blink - dt * 6)
    if (f.out) f.ko = Math.min(1, f.ko + dt * 1.6); const s = Math.sin(f.step), swing = f.arm > 0 ? Math.sin(Math.min(1, (1 - f.arm) * 1.8) * Math.PI) : 0, bent = f.ko * f.ko * (3 - 2 * f.ko)
    const p: Pose = { ...REST, hop: Math.abs(s) * 46 * go, squash: Math.max(-0.45, Math.min(0.3, f.sq * 0.5)), lean: go * 9 - swing * 10 - f.hurt * 14, sway: s * 7 * go, yaw: s * -4 * go, pitch: -f.hurt * 16 + go * -3, roll: s * 4 * go + (f.hurt ? Math.sin(this.clock * 40) * 6 * f.hurt : 0), blink: f.hurt > 0.12 ? 1 : f.blink > 0.5 ? 2 - 2 * f.blink : 2 * f.blink, armL: s * 20 * go, armR: -s * 20 * go + swing * 34, reach: swing * 95 + (f.id === this.you && this.aimA !== null ? 50 : 0), tail: s * 12 * go }
    pose(f.rig, 90 - f.face, p); const R = f.rig.root; R.position.set(f.x, up, f.y); R.scale.set(f.k * (1 + bent * 0.42), f.k * (1 - bent * 0.62), f.k * (1 + bent * 0.42)); R.visible = f.y > -999
    f.shadow.position.set(f.x, up + 2.5, f.y + 6); f.ring.position.set(f.x, up + 3.5, f.y); f.ring.visible = !f.out && R.visible; f.shadow.visible = R.visible; f.ring.scale.setScalar(1 + (f.id === this.you ? Math.sin(this.clock * 4) * 0.035 : 0))
    if (f.id === this.you) { const on = this.aimA !== null && !f.out; this.arrow.visible = on; if (on) { this.arrow.position.set(f.x, up + 6, f.y); this.arrow.rotation.y = (90 - this.aimA!) * RAD; } }
  }
  private things(dt: number, T1: number, last?: Snap) {
    const o = this.o; let a = 0, b = 0
    if (last) for (const [id, x, y, vx, vy, ice, by] of last.b) { const t0 = this.ballAt.get(id) ?? (this.ballAt.set(id, last.t), last.t), t = (T1 - last.t) / 1000 - 0.03, life = RULES.reach / Math.hypot(vx, vy), u = Math.min(1, (T1 - t0) / 1000 / life), z = lift(x, y) + HAND + 30 * Math.sin(u * Math.PI) - 58 * Math.max(0, u - 0.55) / 0.45; if (u >= 1) continue; o.position.set(x + vx * t, Math.max(8, z), y + vy * t); o.scale.setScalar(ice ? 17 : 15); o.rotation.set(T1 * 0.012, T1 * 0.009, 0); o.updateMatrix(); if (ice) this.ices.setMatrixAt(b++, o.matrix); else this.balls.setMatrixAt(a++, o.matrix); if (this.tier === 2 && Math.random() < dt * 30) this.bits.push({ p: o.position.clone(), v: new T.Vector3(0, -20, 0), life: 0.25, s: 4, ice: !!ice }); void by }
    if (this.ballAt.size > 200) this.ballAt = new Map([...this.ballAt].slice(-60))
    this.balls.count = a; this.ices.count = b; this.balls.instanceMatrix.needsUpdate = this.ices.instanceMatrix.needsUpdate = true
    let c = 0, h = 0; if (last) for (const [id, x, y] of last.k) { const bob = Math.sin(this.clock * 2.4 + id) * 6 + 12 + lift(x, y); for (let i = 0; i < 3; i++) { o.position.set(x + Math.cos(i * 2.1 + id) * 14 * (i ? 1 : 0), bob, y + Math.sin(i * 2.1 + id) * 14 * (i ? 1 : 0)); o.rotation.set((i ? 0.42 : 0) * Math.sin(i * 2.1 + id), this.clock * 0.9 + i, (i ? -0.42 : 0) * Math.cos(i * 2.1 + id)); o.scale.setScalar(i ? 0.72 : 1.15); o.updateMatrix(); this.chunks.setMatrixAt(c++, o.matrix) } o.position.set(x, 4, y); o.rotation.set(0, 0, 0); o.scale.setScalar(1 + Math.sin(this.clock * 3 + id) * 0.12); o.updateMatrix(); this.halo.setMatrixAt(h++, o.matrix) }
    this.chunks.count = c; this.halo.count = h; this.chunks.instanceMatrix.needsUpdate = this.halo.instanceMatrix.needsUpdate = true
    let m = 0, n = 0; this.bits = this.bits.filter(q => { q.life -= dt; if (q.life <= 0) return false; q.v.y -= 720 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < 3) { q.p.y = 3; q.v.multiplyScalar(0.2) } o.position.copy(q.p); o.rotation.set(q.life * 7, q.life * 5, 0); o.scale.setScalar(q.s * Math.min(1, q.life * 4)); o.updateMatrix(); if (q.ice) { if (n < 80) this.bitI.setMatrixAt(n++, o.matrix) } else if (m < 160) this.bitM.setMatrixAt(m++, o.matrix); return true }); this.bitM.count = m; this.bitI.count = n; this.bitM.instanceMatrix.needsUpdate = this.bitI.instanceMatrix.needsUpdate = true
    // snow falls round the camera only
    const P = this.flakes.geometry.attributes.position as T.BufferAttribute; for (let i = 0; i < P.count; i++) { let y = P.getY(i) - (60 + (i % 7) * 9) * dt, x = P.getX(i) + Math.sin(this.clock + i) * 10 * dt; if (y < 0) y += 700; if (x > 900) x -= 1800; P.setXY(i, x, y) } P.needsUpdate = true; this.flakes.position.set(Math.round(this.look.x), 0, Math.round(this.look.z))
  }
  private v = new T.Vector3()
  private tags(): Tag[] { const out: Tag[] = []; for (const f of this.figs.values()) { if (f.y < -999) continue; this.v.set(f.x, lift(f.x, f.y) + (f.out ? 95 : 205), f.y).project(this.cam); let x = (this.v.x * 0.5 + 0.5) * this.w, y = (-this.v.y * 0.5 + 0.5) * this.h, edge: number | null = null; const on = x > 6 && x < this.w - 6 && y > 64 && y < this.h - 10; if (!on) { const cx = this.w / 2, cy = this.h * 0.46, a = Math.atan2(y - cy, x - cx), k = Math.min((this.w / 2 - 26) / Math.abs(Math.cos(a) || 1e-6), (this.h * 0.36) / Math.abs(Math.sin(a) || 1e-6)); edge = a / RAD; x = cx + Math.cos(a) * k; y = cy + Math.sin(a) * k } out.push({ id: f.id, x, y, on, edge }) } return out }
  /** For the little map: everyone and every piece of ice, in town units. */
  spots() { const last = this.snaps[this.snaps.length - 1]; return { f: [...this.figs.values()].filter(f => !f.out && f.y > -999).map(f => ({ id: f.id, x: f.x, y: f.y })), k: last?.k ?? [] } }
  stats() { return { calls: this.r.info.render.calls, tris: this.r.info.render.triangles, me: this.me && { x: this.me.x, y: this.me.y, ex: this.err.x, ey: this.err.y }, snaps: this.snaps.length, age: performance.now() - this.seen } }
  lower() { if (this.pr > 0.8) { this.pr = Math.max(0.8, this.pr * 0.8); this.size(this.w, this.h) } }
  free() { this.dead = true; this.canvas.removeEventListener('webglcontextlost', this.lost); for (const f of this.figs.values()) { f.rig.own(); f.pins.forEach(p => { p.geometry.dispose(); (p.material as T.Material).dispose() }) } freeTown(this.town.root); this.town.houses.forEach(h => h.g.traverse(o => { (o.userData.solo as T.Material | undefined)?.dispose() })); this.r.dispose() }
}

