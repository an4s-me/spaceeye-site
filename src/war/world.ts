import * as T from 'three'
import type { Man } from '../../shared/scene'
import { CITY, clear, icy, lift, PLAZA, WALLS } from '../../shared/city'
import { RULES, walk, type Body, type Look, type Snap, type WarEvent, type WarInfo } from '../../shared/war'
import { bodyOf, girth } from '../art/man'
import { angleOf, HOME_POSE, manLy } from '../art/scene'
import { base } from '../art/items'
import { build, type Rig } from '../three/man3'
import { pose, REST, type Pose } from '../three/stage3'
import { itemTexture } from '../three/pics'
import { castTo, dyed, figMat, LAID, lighten, moonShadow, type FigMat } from './fig'
import { Life } from './life'
import { TILT } from './look'
import { paint } from '../three/kit'
import { fxFor, type Fx, type Tier } from './quality'
import { lookAround, MoonCast, Tracks } from './snow'
import { buildTown, glowTex, moonAt, RAD, rise, warmth, type Kit, type Town } from './town'
export { loadKit } from './town'

export type TreeArt = { c: HTMLCanvasElement; w: number; h: number; foot: number }
export type Hud = { t: number; left: number; phase: Snap['p']; rows: { id: string; hp: number; pts: number; ice: number; out: boolean; away: boolean }[]; cd: number; follow: string }
export type Tag = { id: string; x: number; y: number; on: boolean; /** pointing at someone off screen */ edge: number | null }
type Fig = { id: string; rig: Rig; k: number; x: number; y: number; vx: number; vy: number; face: number; step: number; sq: number; vs: number; arm: number; sway: number; vsway: number; /** where the last stretch of its trail ended, a slow copy of its speed, and the wait until it can skid again */ tx: number; ty: number; ox: number; oy: number; skid: number; blink: number; next: number; ko: number; hurt: number; hp: number; out: boolean; away: boolean; lit: { mats: FigMat[]; calls: number; free: () => void }; high: number; warm: number; cold: number; joy: number; shadow: T.Mesh; blob: T.Mesh; ring: T.Mesh; pins: T.Mesh[]; buf: [number, number, number, number, number, number][] }
export type Sound = (k: 'throw' | 'ice' | 'hit' | 'hurt' | 'splat' | 'pick' | 'go' | 'out' | 'step' | 'wood' | 'glide' | 'skid' | 'wings' | 'bang', near: number) => void
const FOV = 36, LATE = 110, HAND = 78
const turn = (a: number, b: number) => ((b - a + 540) % 360) - 180, ease = (t: number) => { const q = Math.min(1, Math.max(0, t)); return q * q * q * (q * (q * 6 - 15) + 10) }, blobTex = () => paint('blob', 64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(10,20,58,.75)'); g.addColorStop(0.55, 'rgba(10,20,58,.42)'); g.addColorStop(1, 'rgba(10,20,58,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64) })

const EXPOSURE = 0.84
const STAGE = { x: PLAZA.x, y: PLAZA.y + 235 }, last_ = <X>(l: X[]) => l[l.length - 1] as X | undefined
const V3 = new T.Vector3(), DIR = new T.Vector3()
/** Eyes on the town. Takes pictures from the server, moves your own snowman at once, and keeps both honest. */
export class World {
  private r: T.WebGLRenderer; private s = new T.Scene(); private cam = new T.PerspectiveCamera(FOV, 1, 40, 9000); private town: Town; private life: Life; private pos = new T.Vector3(); private eye = new T.Vector3(); private figs = new Map<string, Fig>()
  private snaps: Snap[] = []; private off = 0; private seen = 0; private queue: { at: number; e: WarEvent }[] = []
  private me: Body | null = null; private err = { x: 0, y: 0 }; private hist: { at: number; m: { x: number; y: number }; dt: number }[] = []; private acc = 0; private stun = false
  private move = { x: 0, y: 0 }; private aimA: number | null = null; private cdAt = 0
  private look = new T.Vector3(1700, 0, 1300); private shake = 0; private w = 1; private h = 1; private dist = 1400; private clock = 0; private slow = 0; private pr: number; private pr0: number
  private balls: T.InstancedMesh; private ices: T.InstancedMesh; private bits: { p: T.Vector3; v: T.Vector3; life: number; s: number; ice: boolean }[] = []; private bitM: T.InstancedMesh; private bitI: T.InstancedMesh; private ballAt = new Map<number, number>(); private chunks: T.InstancedMesh; private halo: T.InstancedMesh; private arrow: T.Mesh; private beams: T.InstancedMesh; private tails: T.InstancedMesh; private fx: Fx; private tracks: Tracks | null = null; private cast: MoonCast | null = null; private env: T.WebGLCubeRenderTarget | null = null; private eased = 0; private o = new T.Object3D()
  /** 0 → 1: from the dark city to the player's own shoulder. */ tale = 1; private dusk = 0; private mark0 = -1; private finale = 0; private bow = 0; private staged = false; private bang = 0; private crowned = ''
  watch = ''; dead = false; private canvas: HTMLCanvasElement
  constructor(canvas: HTMLCanvasElement, private info: WarInfo, private you: string, hue: (id: string) => string, private kit: Kit, treeArt: TreeArt | null, private rtt: () => number, private sound: Sound, private calm: boolean, readonly tier: Tier) {
    this.canvas = canvas; this.r = new T.WebGLRenderer({ canvas, antialias: tier > 0, powerPreference: 'high-performance' }); this.fx = fxFor(tier); this.r.toneMapping = this.fx.aces ? T.ACESFilmicToneMapping : T.NoToneMapping; this.r.toneMappingExposure = EXPOSURE; this.pr = Math.min(devicePixelRatio || 1, [1, 1.6, 2][tier]); this.pr0 = this.pr
    this.r.setClearColor('#182C5E'); this.town = buildTown(kit, treeArt, tier, TILT, this.fx); this.s.add(this.town.root); const air = this.town.air; if (this.fx.tracks) { this.tracks = new Tracks(tier === 2 ? 1536 : 1024); air.uTrk.value = this.tracks.rt.texture } if (this.fx.shadow) this.cast = new MoonCast(air); if (this.fx.env) this.env = lookAround(this.r, this.s, air, tier === 2 ? 128 : 64); this.life = new Life(this.town, air, tier, calm, this.fx, this.tracks); this.s.add(this.life.root); this.life.onWings = (x, y) => this.sound('wings', this.near(x, y))
    const M = figMat(air, false, this.fx); M.uniforms.uWarm.value = 0.25; const inst = (g: T.BufferGeometry, m: T.Material, n: number) => { const q = new T.InstancedMesh(g, m, n); q.count = 0; q.frustumCulled = false; this.s.add(q); return q }, snow = '#F4F8FF', frost = '#5CC8FF'
    this.balls = inst(dyed(new T.IcosahedronGeometry(1, 2), snow, 0.16), M, 48); this.ices = inst(dyed(new T.IcosahedronGeometry(1, 0), frost, 0.7), M, 48); this.bitM = inst(dyed(new T.IcosahedronGeometry(1, 0), snow, 0.1), M, 160); this.bitI = inst(dyed(new T.OctahedronGeometry(1, 0), frost, 0.7), M, 80)
    { const g = new T.ConeGeometry(15, 58, 6).toNonIndexed(); g.computeVertexNormals(); g.translate(0, 26, 0); this.chunks = inst(dyed(g, frost, 0.5), M, RULES.iceField * 3) } this.halo = inst(new T.PlaneGeometry(210, 210).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...LAID, toneMapped: false, map: glowTex(), color: '#3FB4FF', transparent: true, blending: T.AdditiveBlending, depthWrite: false }), RULES.iceField); this.halo.renderOrder = 3
    { const g = new T.CylinderGeometry(20, 14, 330, 14, 1, true).translate(0, 165, 0); this.beams = inst(g, new T.MeshBasicMaterial({ toneMapped: false, map: paint('beam', 8, 64, c => { const q = c.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(120,205,255,1)'); c.fillStyle = q; c.fillRect(0, 0, 8, 64) }), color: '#5FB9FF', transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), RULES.iceField); this.beams.renderOrder = 6 }
    { const g = new T.ConeGeometry(1, 1, 8, 1, true).translate(0, 0.5, 0).rotateZ(Math.PI / 2); this.tails = inst(g, new T.MeshBasicMaterial({ toneMapped: false, map: paint('tail', 4, 64, c => { const q = c.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#000'); q.addColorStop(1, '#8FB6FF'); c.fillStyle = q; c.fillRect(0, 0, 4, 64) }), transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), 48); this.tails.renderOrder = 6 } this.balls.layers.enable(1); this.ices.layers.enable(1)
    { const g = new T.PlaneGeometry(34, RULES.reach - 60).translate(0, (RULES.reach - 60) / 2 + 60, 0).rotateX(Math.PI / 2); this.arrow = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...air }, ...LAID, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float uTime; varying vec2 u; void main(){ float x = abs(u.x-.5)*2., y = u.y*11.-uTime*3.2 + x*.55, d = fract(y); float a = smoothstep(.0,.12,d)*smoothstep(.52,.40,d)*smoothstep(1.,.86,x)*smoothstep(1.,.72,u.y)*(.35+.65*smoothstep(0.,.12,u.y)); gl_FragColor = vec4(1.,.86,.42,a*.95); }' })); this.arrow.visible = false; this.arrow.renderOrder = 4; this.s.add(this.arrow) }
    info.looks.forEach(l => this.addFig(l, hue(l.id))); this.tale = calm || info.phase !== 'count' && info.id !== 'stroll' ? 1 : 0; this.crowned = info.result?.winner ?? ''; canvas.addEventListener('webglcontextlost', this.lost)
  }
  private lost = (e: Event) => { e.preventDefault() }
  /** The very snowman from the editor, pins included, brought to one common size so nobody is a bigger target. */
  private addFig(l: Look, hue: string) {
    const m: Man = { ...l.man, a: 0 }, rig = build(m, () => undefined), k = Math.min(172 / rig.box.top, 84 / rig.box.r), pins: T.Mesh[] = [], B = bodyOf(m), home = { ...m, ...HOME_POSE }
    const lit = lighten(rig, this.town.air, this.fx), high = rig.box.top * k; rig.root.scale.setScalar(k); rig.root.visible = false; this.s.add(rig.root)
    for (const i of l.pins) { const ly = manLy(home, i.y), g = girth(B, ly), a = angleOf(i, { man: home, tree: { x: 0, y: 0, s: 1 } as never }) * RAD, tx = itemTexture(i.k, () => undefined), z = (i.s / home.s) * base(i.k) / B.k, q = new T.Mesh(new T.PlaneGeometry(tx.size, tx.size), new T.MeshBasicMaterial({ toneMapped: false, map: tx.map, transparent: true, alphaTest: 0.06, side: T.DoubleSide })), R = Math.max(20, g.r) * 1.03 + 6; q.position.set(g.x + Math.sin(a) * R, -ly, Math.cos(a) * R); q.rotation.set(0, a, 0); q.rotateZ(-i.r * RAD); q.scale.set((i.f ? -1 : 1) * z, z, z); rig.body.add(q); pins.push(q) }
    const shadow = moonShadow(m, rig.box.top), blob = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...LAID, toneMapped: false, map: blobTex(), transparent: true, depthWrite: false })), w = Math.min(220, B.balls[0][2] * B.k * k * 3); blob.scale.set(w, 1, w * 0.8); blob.renderOrder = 2; this.s.add(shadow, blob)
    const ring = new T.Mesh(new T.RingGeometry(60, l.id === this.you ? 70 : 67, 44).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ ...LAID, toneMapped: false, color: hue, transparent: true, opacity: l.id === this.you ? 1 : 0.62, depthWrite: false })); ring.renderOrder = 3; this.s.add(ring)
    this.figs.set(l.id, { id: l.id, rig, k, lit, high, warm: 0.2, cold: 0, joy: 0, blob, x: 0, y: -9999, vx: 0, vy: 0, face: 90, step: 0, sq: 0, vs: 0, arm: 0, sway: 0, vsway: 0, tx: NaN, ty: NaN, ox: 0, oy: 0, skid: 0, blink: 0, next: 1 + Math.random() * 3, ko: 0, hurt: 0, hp: 100, out: false, away: false, shadow, ring, pins, buf: [] })
  }
  size(w: number, h: number) { this.w = w; this.h = h; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; const t = Math.tan((FOV / 2) * RAD); this.dist = Math.min(2500, Math.max(470 / t / this.cam.aspect, 400 / t)); this.cam.updateProjectionMatrix(); const k = (h * this.pr) / (2 * t); this.town.points.forEach(m => { m.uniforms.k.value = k }); this.life.scale(k) }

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
  /** Snow stays where it burst: flat on the ground, or stuck to the wall that stopped it. Struck palms and lamps drop what they carried. */
  private stain(x: number, y: number, ice: boolean) {
    const kd = ice ? 2 : 1, a = Math.random() * 6
    for (const o of WALLS) {
      if (o.low) continue
      if (o.t === 'c') { const d = Math.hypot(x - o.x, y - o.y); if (d > o.r + 40) continue; if (o.k === 'palm' || o.k === 'lamp') { for (let i = 0; i < 16; i++) this.bits.push({ p: new T.Vector3(o.x + (Math.random() - 0.5) * (o.k === 'palm' ? 170 : 50), (o.k === 'palm' ? 215 : 165) + Math.random() * 24, o.y + (Math.random() - 0.5) * (o.k === 'palm' ? 150 : 40)), v: new T.Vector3((Math.random() - 0.5) * 60, -20 - Math.random() * 60, (Math.random() - 0.5) * 60), life: 0.9 + Math.random() * 0.4, s: 4 + Math.random() * 7, ice: false }); return } const nx = (x - o.x) / (d || 1), nz = (y - o.y) / (d || 1); this.life.mark(o.x + nx * (o.r + 2), 38, o.y + nz * (o.r + 2), 52, kd, a, [nx, 0.55, nz]); return }
      const dx = Math.abs(x - o.x) - o.w / 2, dy = Math.abs(y - o.y) - o.h / 2; if (dx > 40 || dy > 40) continue
      if (o.k === 'house') { if (dx > dy) this.life.mark(o.x + Math.sign(x - o.x) * (o.w / 2 + 1.5), 74, Math.min(y, o.y + o.h / 2 - 50), 58, kd, a, [Math.sign(x - o.x), 0, 0]); else if (y > o.y) this.life.mark(x, 74, o.y + o.h / 2 - 22.5, 58, kd, a, [0, 0, 1]); return } break
    }
    this.life.mark(x, 2.2 + lift(x, y), y, 58, kd, a)
  }
  /** How high the ground is here: the bridge, or a drift. Pictures only; the match itself is flat. */
  private up(x: number, y: number) { const l = lift(x, y); return l > 0 ? l : this.fx.relief ? rise(this.kit, x, y) : 0 }
  private near(x: number, y: number) { return Math.max(0, 1 - Math.hypot(x - this.look.x, y - this.look.z) / 1100) }
  private happen(e: WarEvent) {
    const f = (id: string) => this.figs.get(id)
    switch (e.e) {
      case 'go': this.sound('go', 1); break
      case 'throw': { const g = f(e.by); if (g && e.by !== this.you) { g.arm = 1; g.vs -= 1; this.sound(e.ice ? 'ice' : 'throw', this.near(g.x, g.y)) } break }
      case 'splat': { const w = warmth(this.kit, e.x, e.y); this.life.dust(e.x, 26 + this.up(e.x, e.y), e.y, 9, 46, 150, w) } this.burst(e.x, 34, e.y, 8, e.ice); this.stain(e.x, e.y, e.ice); this.sound('splat', this.near(e.x, e.y) * 0.7); break
      case 'hit': { const g = f(e.to), mine = e.to === this.you, own = e.by === this.you; this.burst(e.x, HAND, e.y, e.ice ? 22 : 13, false, e.a); this.life.dust(e.x, HAND, e.y, e.ice ? 20 : 14, 58, 210, warmth(this.kit, e.x, e.y), e.a); if (e.ice) this.burst(e.x, HAND, e.y, 12, true, e.a); if (g) { g.hurt = e.d ? 0.55 : 0.2; if (e.ice) g.cold = 1; if (e.d) this.life.mark(e.x + Math.cos(e.a * RAD) * 50, 2.4 + lift(e.x, e.y), e.y + Math.sin(e.a * RAD) * 50, 62, e.ice ? 2 : 1, Math.random() * 6); g.vs -= e.ice ? 5 : 3.4 } if (e.d && !this.calm) { if (mine) this.shake = e.ice ? 1 : 0.65; else if (own) this.shake = 0.25; if (mine || own) this.slow = e.ice ? 0.07 : 0.045 } if (mine) navigator.vibrate?.(e.ice ? 60 : 30); this.sound(mine ? 'hurt' : 'hit', own ? 1 : this.near(e.x, e.y)); this.onHit?.(e); break }
      case 'out': { const g = f(e.id); if (g) { this.burst(g.x, 70, g.y, 34, false); this.life.dust(g.x, 60, g.y, 30, 84, 260, warmth(this.kit, g.x, g.y)); this.life.mark(g.x, 2.4 + lift(g.x, g.y), g.y, 190, 1, 1); if (e.by === this.you && !this.calm) this.slow = 0.16; this.sound('out', Math.max(0.4, this.near(g.x, g.y))) } break }
      case 'ice': if (e.id === this.you) this.sound('pick', 1); else { const g = f(e.id); if (g) this.sound('pick', this.near(g.x, g.y) * 0.5) } { const g = f(e.id); if (g) this.burst(g.x, 40, g.y, 8, true) } break
    }
    this.onEvent?.(e)
  }
  onHit?: (e: Extract<WarEvent, { e: 'hit' }>) => void; onEvent?: (e: WarEvent) => void

  // ---------- one picture ----------
  frame(ms: number): { hud: Hud | null; tags: Tag[] } {
    if (this.dead) return { hud: null, tags: [] }
    const now = performance.now(); let dt = Math.min(0.05, ms / 1000); this.clock += dt; if (this.slow > 0) { this.slow -= dt; dt *= 0.25 }
    if (last_(this.snaps)?.p === 'done') this.move = { x: 0, y: 0 }
    const T1 = now - this.off, at = T1 - LATE, last = this.snaps[this.snaps.length - 1]
    this.queue = this.queue.filter(q => { const own = q.e.e === 'hit' ? q.e.by === this.you || q.e.to === this.you : q.e.e === 'ice' && q.e.id === this.you; if (q.at > (own ? T1 : at)) return true; this.happen(q.e); return false })
    // my own snowman answers the thumb in the same frame
    if (this.me && last?.p === 'play') { this.acc = Math.min(0.1, this.acc + Math.min(0.1, ms / 1000)); while (this.acc >= 1 / 60) { this.acc -= 1 / 60; walk(this.me, this.move, 1 / 60, this.stun); this.hist.push({ at: now, m: { ...this.move }, dt: 1 / 60 }) } }
    const fade = Math.exp(-dt * 11); this.err.x *= fade; this.err.y *= fade
    for (const f of this.figs.values()) {
      const S = last?.f.find(q => q[0] === f.id); if (S) { f.hp = S[4]; f.out = !!(S[7] & 1) }
      if (this.staged && this.place(f)) { this.draw(f, dt); continue }
      if (f.id === this.you && this.me && !f.out) { f.x = this.me.x + this.err.x; f.y = this.me.y + this.err.y; f.vx = this.me.vx; f.vy = this.me.vy; const want = this.aimA ?? (this.move.x || this.move.y ? (Math.atan2(this.move.y, this.move.x) / RAD + 360) % 360 : f.arm > 0.3 ? f.face : S && last!.p === 'count' ? S[3] : f.face); if (f.arm < 0.45 || this.aimA !== null) f.face += turn(f.face, want) * Math.min(1, dt * 14) }
      else if (f.buf.length) { let i = f.buf.length - 1; while (i > 0 && f.buf[i][0] > at) i--; const a = f.buf[i], b = f.buf[i + 1]; if (b && at >= a[0]) { const t = Math.min(1, (at - a[0]) / (b[0] - a[0] || 1)); f.x = a[1] + (b[1] - a[1]) * t; f.y = a[2] + (b[2] - a[2]) * t } else { const t = Math.min(0.12, Math.max(0, (at - a[0]) / 1000)); f.x = a[1] + a[4] * t; f.y = a[2] + a[5] * t } f.vx = a[4]; f.vy = a[5]; f.face += turn(f.face, a[3]) * Math.min(1, dt * 12) }
      this.draw(f, dt)
    }
    this.things(dt, T1, last)
    this.film(dt, ms, last)
    return { hud: last ? { t: last.t, left: last.p === 'done' ? 0 : Math.max(0, last.left - (now - this.seen) / 1000), phase: last.p, rows: last.f.map(f => ({ id: f[0], hp: f[4], pts: f[6], ice: f[5], out: !!(f[7] & 1), away: !!(f[7] & 4) })), cd: Math.max(0, (this.cdAt - now) / (RULES.cooldown * 1000)), follow: this.star?.id ?? '' } : null, tags: this.tags() }
  }
  private star: Fig | undefined
  /** After the last snowball everyone meets in front of the tree: the winner a step ahead, the others whole again beside him. */
  private place(f: Fig) { const l = [...this.figs.values()].filter(q => !q.away), c = this.crown(), rest = l.filter(q => q.id !== c); if (f.away) return false; const i = rest.indexOf(f), n = rest.length, tall = this.cam.aspect < 1.1; f.out = false; f.vx = f.vy = 0; f.hurt = 0; f.arm = 0; f.face += turn(f.face, 90) * (Math.abs(turn(f.face, 90)) > 60 ? 1 : 0.1); if (i < 0) { f.x = STAGE.x; f.y = STAGE.y } else if (!c) { f.x = STAGE.x + (i - (n - 1) / 2) * (tall ? 118 : 170); f.y = STAGE.y - (i % 2) * 70 } else { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2); f.x = STAGE.x + s * (tall ? 104 + k * 42 : 165 + k * 135); f.y = STAGE.y - 62 - k * 74 } return true }
  /** The camera: opens on the sleeping city, wakes its lights, comes down behind the player, follows him, and ends in front of the winner. */
  private film(dt: number, ms: number, last?: Snap) {
    const A = this.town.air, w = this.figs.get(this.watch) ?? this.figs.get(this.you), F = (this.star = w && w.y > -999 ? w : [...this.figs.values()].find(f => !f.out && f.y > -999)), real = Math.min(0.1, ms / 1000), t = Math.tan((FOV / 2) * RAD), asp = this.cam.aspect; A.uTime.value = this.clock
    if (F) { const jump = Math.hypot(this.look.x - F.x, this.look.z - F.y) > 1500, k = jump ? 1 : 1 - Math.exp(-dt * 5.5), hw = this.dist * t * asp, tx = Math.min(CITY.w - hw * 0.8, Math.max(hw * 0.8, F.x + F.vx * 0.28)), tz = Math.min(CITY.y1 - 130, Math.max(400, F.y + F.vy * 0.22 - 40)); this.look.x += ((hw * 1.6 > CITY.w ? CITY.w / 2 : tx) - this.look.x) * k; this.look.z += (tz - this.look.z) * k }
    this.pos.set(this.look.x, Math.cos(TILT) * this.dist, this.look.z + Math.sin(TILT) * this.dist); this.eye.set(this.look.x, 36, this.look.z); let far = this.dist * 1.95, near = this.dist * 1.02, hole = 1
    // opening
    if (this.tale < 1) {
      const strolling = this.info.id === 'stroll', left = last?.p === 'count' ? last.left - (performance.now() - this.seen) / 1000 : 0, waiting = last?.p === 'count' && last.left > RULES.countdown - 0.05; this.dusk += Math.min(0.6, ms / 1000)
      if (strolling) this.tale += real / (this.move.x || this.move.y ? 1.2 : 4.6); else if (!last || waiting) this.tale = Math.min(0.46, this.tale + real / 5); else { if (this.mark0 < 0) this.mark0 = this.tale; this.tale = Math.max(this.tale, this.mark0 + (1 - this.mark0) * (1 - Math.max(0, left - 0.5) / (RULES.countdown - 0.5))) }
      if (last?.p === 'play' && !strolling) this.tale += real * 1.6; this.tale = Math.min(1, this.tale)
      const e = ease((this.tale - 0.34) / 0.66), wide = Math.max(1, 0.86 / asp), d = this.dusk; const px = PLAZA.x + Math.sin(d * 0.22 - 0.5) * 150, pz = 2380 + 330 * (wide - 1) * 1.5 - d * 34
      this.pos.lerp(V3.set(px, 335 + d * 5, pz), 1 - e); this.eye.lerp(V3.set(PLAZA.x, 262 + 60 * (wide - 1), 700), 1 - e); far += (7600 - far) * (1 - e); near += (2600 - near) * (1 - e); hole = e
    } else this.dusk += Math.min(0.6, ms / 1000)
    { const u = this.calm ? 9 : this.dusk; A.uWave.value = this.info.phase !== 'count' && this.info.id !== 'stroll' && this.tale >= 1 && this.dusk < 6 ? 9000 : u < 0.55 ? -400 : -200 + (u - 0.55) ** 1.5 * 1500; A.uOn.value = 1 + Math.max(0, 0.35 - Math.abs(u - 2.6) * 0.3) }
    // the end: the winner in front, the sky behind him
    const over = last?.p === 'done'; if (over) this.bow += real; else { this.bow = 0; this.staged = false } const cut = this.calm ? 0.4 : 0.95; if (over && this.bow > cut && !this.staged) this.staged = true; this.life.veil = this.calm ? 0 : over ? Math.max(0, 1 - Math.abs(this.bow - cut) / 0.42) : 0; this.finale = this.staged ? Math.min(1, (this.bow - cut) / 3.5 + 0.01) : 0
    if (this.staged) {
      const push = 1 + 0.32 * (1 - ease(this.finale)), a = this.calm ? 0 : Math.sin(this.bow * 0.3) * 0.24, tall = asp < 1.1, D = push * (tall ? 690 * Math.max(1, 0.62 / asp) : 640), side = tall ? 0 : D * t * asp * 0.36; this.bang -= real
      if (this.bang < 0 && !this.calm) { this.bang = 0.28 + Math.random() * 0.5; this.life.firework(STAGE.x + (Math.random() * 2 - 1) * 620 * Math.max(0.6, asp), 330 + Math.random() * 330, STAGE.y - 820 - Math.random() * 320, Math.random(), 0.9 + Math.random() * 0.5); this.sound('bang', 0.5 + Math.random() * 0.4) }
      // on wide screens the result card takes the right side, so everyone stands to the left
      this.pos.set(STAGE.x + Math.sin(a) * D, 118, STAGE.y + Math.cos(a) * D); this.eye.set(STAGE.x + Math.cos(a) * side, tall ? 118 - D * 0.19 : 112, STAGE.y - Math.sin(a) * side); far = 6800; near = 2400
    }
    this.life.storm.value += ((last?.p === 'play' && last.left < 25 && this.info.id !== 'stroll' ? Math.min(1, (25 - last.left) / 12) : 0) - this.life.storm.value) * Math.min(1, dt * 0.8)
    this.shake = Math.max(0, this.shake - dt * 3.4); const sh = this.shake * this.shake * 26, sx = Math.sin(this.clock * 71) * sh, sy = Math.sin(this.clock * 83 + 2) * sh
    this.cam.position.copy(this.pos); this.cam.position.x += sx; this.cam.position.y += sy; this.cam.lookAt(this.eye.x + sx, this.eye.y + sy, this.eye.z); this.cam.far = far + 400; this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(); A.uNear.value = near; A.uFar.value = far
    // whatever stands between the camera and him thins out, only around him
    const H = A.uHole.value as T.Vector3; const G = this.staged ? STAGE : F && !F.out ? F : null; if (G && hole > 0.5) { const F = G; this.v.set(F.x, 80 + lift(F.x, F.y), F.y); const D = this.v.distanceTo(this.cam.position); this.v.project(this.cam); const W = this.canvas.width, h = this.canvas.height; H.set((this.v.x * 0.5 + 0.5) * W, (this.v.y * 0.5 + 0.5) * h, ((150 / D) * h) / (2 * t) + (this.staged ? h : 0)); V3.set(F.x, 80, F.y).sub(this.cam.position); this.cam.getWorldDirection(DIR); A.uHoleZ.value = V3.dot(DIR) - (this.staged ? 130 : 66) } else H.z = 0
    this.life.step(dt, this.look, this.people()); this.tracks?.step(this.r, dt); if (this.cast) this.cast.draw(this.r, this.s, this.staged ? V3.set(STAGE.x, 0, STAGE.y) : V3.set(this.look.x, 0, this.look.z)); this.r.render(this.s, this.cam)
  }
  crown() { return this.crowned || null } setCrown(id: string | null) { this.crowned = id ?? '' }
  private people() { return [...this.figs.values()].filter(f => f.y > -999 && Math.hypot(f.x - this.look.x, f.y - this.look.z) < 2200) }
  /** What walking leaves behind: a groove with banked sides, powder that hangs in the air for a moment, a fan of snow on a sharp turn or stop, scratches on the ice. */
  private wake(f: Fig, dt: number, go: number) {
    const k = Math.min(1, dt * 7), sx = f.vx - f.ox, sy = f.vy - f.oy; f.ox += sx * k; f.oy += sy * k; f.skid -= dt; const d = Math.hypot(f.x - f.tx, f.y - f.ty); if (f.out || f.y < -999 || !(d < 160)) { f.tx = f.x; f.ty = f.y; return }
    const flat = lift(f.x, f.y) < 1, ice = icy(f.x, f.y), was = Math.hypot(f.ox, f.oy)
    if (flat && f.skid < 0 && was > RULES.speed * 0.5 && Math.hypot(sx, sy) > RULES.speed * 0.62) { f.skid = 0.4; const a = Math.atan2(f.oy, f.ox) / RAD; if (!this.calm) { this.life.dust(f.x + (f.ox / was) * 34, 5, f.y + (f.oy / was) * 30, 8, 54, 170, f.warm, a); this.burst(f.x + (f.ox / was) * 36, 8, f.y + (f.oy / was) * 30, 6, ice, a) } this.sound('skid', f.id === this.you ? 0.8 : this.near(f.x, f.y) * 0.3) }
    const long = this.tracks ? 15 : 32; if (d < long) return; const ux = (f.x - f.tx) / d, uy = (f.y - f.ty) / d, n = Math.floor(d / long)
    for (let i = 0; i < n; i++) { const x = f.tx + ux * long * (i + 0.5), y = f.ty + uy * long * (i + 0.5); if (flat) this.life.trail(x, y, ux, uy, long, ice ? 62 : 124, ice, ice ? 0.85 : 0.72); if (flat && !this.calm && go > 0.25 && Math.random() < [0.9, 0.7, 0.9][this.tier]) { const s = (Math.random() - 0.5) * 44; this.life.dust(x - ux * 30 - uy * s, 3, y - uy * 30 + ux * s, 1, ice ? 20 : 36, ice ? 26 : 46, f.warm, undefined, 4) } }
    f.tx += ux * long * n; f.ty += uy * long * n
  }
  private draw(f: Fig, dt: number) {
    const v = Math.hypot(f.vx, f.vy), go = Math.min(1, v / RULES.speed), up = this.up(f.x, f.y); f.vs += (-f.sq * 210 - f.vs * 12) * dt; f.sq += f.vs * dt; f.arm = Math.max(0, f.arm - dt * 3.6); f.hurt = Math.max(0, f.hurt - dt)
    // the scarf has its own weight: it lags behind a start and swings past a stop
    f.vsway += (-(f.sway - go * 13 - f.hurt * 30) * 90 - f.vsway * 7) * dt; f.sway += f.vsway * dt
    const was = f.step; if (!f.out && go > 0.08) f.step += dt * (5.2 + go * 5.6); else f.step += (Math.round(f.step / Math.PI) * Math.PI - f.step) * Math.min(1, dt * 10); const land = Math.floor(f.step / Math.PI) !== Math.floor(was / Math.PI) && go > 0.3; if (land) { f.vs -= 1.1; const soft = lift(f.x, f.y) < 1 && !icy(f.x, f.y); if (soft) this.life.mark(f.x, 1.7, f.y, this.tracks ? 84 : 58, 0, Math.atan2(f.vx, f.vy)); if (soft && !this.calm) { this.life.dust(f.x - (f.vx / (v || 1)) * 30, up + 3, f.y - (f.vy / (v || 1)) * 30, 3, 34, 60, f.warm, undefined, 14); for (let i = 0; i < 1 + this.tier; i++) this.bits.push({ p: new T.Vector3(f.x + (Math.random() - 0.5) * 50, up + 6, f.y + 10), v: new T.Vector3(-f.vx * 0.22 + (Math.random() - 0.5) * 130, 110 + Math.random() * 90, -f.vy * 0.22 + (Math.random() - 0.5) * 110), life: 0.5, s: 3 + Math.random() * 3, ice: false }) } this.sound(up > 1 ? 'wood' : icy(f.x, f.y) ? 'glide' : 'step', f.id === this.you ? 0.6 : this.near(f.x, f.y) * 0.22) }
    this.wake(f, dt, go)
    f.next -= dt; if (f.next < 0) { f.blink = 1; f.next = 1.6 + Math.random() * 3 } f.blink = Math.max(0, f.blink - dt * 6)
    if (f.out) f.ko = Math.min(1, f.ko + dt * 1.6); else f.ko = 0; f.cold = Math.max(0, f.cold - dt * 1.4); const won = this.staged && !f.out && (f.id === this.crown() || !this.crown()); f.joy += ((won ? 1 : 0) - f.joy) * Math.min(1, dt * 4); f.warm += (Math.min(1.2, warmth(this.kit, f.x, f.y)) - f.warm) * Math.min(1, dt * 5); const s = Math.sin(f.step), J = f.joy * Math.abs(Math.sin(this.clock * 5.2)), swing = f.arm > 0 ? Math.sin(Math.min(1, (1 - f.arm) * 1.8) * Math.PI) : 0, bent = f.ko * f.ko * (3 - 2 * f.ko)
    const p: Pose = { ...REST, hop: Math.abs(s) * 46 * go + J * 120, squash: Math.max(-0.45, Math.min(0.3, f.sq * 0.5)), lean: go * 9 - swing * 10 - f.hurt * 14, sway: s * 7 * go + Math.sin(this.clock * 5.2) * 7 * f.joy, yaw: s * -4 * go, pitch: -f.hurt * 16 + go * -3, roll: s * 4 * go + (f.hurt ? Math.sin(this.clock * 40) * 6 * f.hurt : 0), blink: f.hurt > 0.12 ? 1 : f.blink > 0.5 ? 2 - 2 * f.blink : 2 * f.blink, armL: s * 20 * go + f.joy * 46, armR: -s * 20 * go + swing * 34 + f.joy * 46, reach: swing * 95 + (f.id === this.you && this.aimA !== null ? 50 : 0), tail: s * 8 * go + f.sway }
    if (won) f.face += turn(f.face, 90) * Math.min(1, dt * 3); { const U = f.lit.mats[0].uniforms; U.uWarm.value = f.warm; U.uMoon.value += (moonAt(this.kit, f.x, f.y) - U.uMoon.value) * Math.min(1, dt * 7); U.uHurt.value = this.calm ? 0 : Math.max(0, f.hurt - 0.38) * 5; U.uCold.value = f.cold; U.uOut.value = f.ko } pose(f.rig, 90 - f.face, p); const R = f.rig.root; R.position.set(f.x, up, f.y); R.scale.set(f.k * (1 + bent * 0.42), f.k * (1 - bent * 0.62), f.k * (1 + bent * 0.42)); R.visible = f.y > -999
    castTo(f.shadow, f.x, up + 2.6, f.y, f.high * (1 - bent * 0.7), 1 + bent * 0.5); f.blob.position.set(f.x, up + 2.3, f.y + 4); f.blob.visible = R.visible; f.ring.position.set(f.x, up + 3.5, f.y); f.ring.visible = !f.out && R.visible; f.shadow.visible = R.visible && !this.cast; f.ring.scale.setScalar(1 + (f.id === this.you ? Math.sin(this.clock * 4) * 0.035 : 0))
    if (f.id === this.you) { const on = this.aimA !== null && !f.out; this.arrow.visible = on; if (on) { this.arrow.position.set(f.x, up + 6, f.y); this.arrow.rotation.y = (90 - this.aimA!) * RAD; } }
  }
  private things(dt: number, T1: number, last?: Snap) {
    const o = this.o; let a = 0, b = 0, tl = 0
    if (last) for (const [id, x, y, vx, vy, ice, by] of last.b) { const t0 = this.ballAt.get(id) ?? (this.ballAt.set(id, last.t), last.t), t = (T1 - last.t) / 1000 - 0.03, life = RULES.reach / Math.hypot(vx, vy), u = Math.min(1, (T1 - t0) / 1000 / life), z = this.up(x, y) * (1 - u) + HAND + 30 * Math.sin(u * Math.PI) - 58 * Math.max(0, u - 0.55) / 0.45; if (u >= 1) continue; o.position.set(x + vx * t, Math.max(8, z), y + vy * t); o.rotation.set(0, -Math.atan2(vy, vx), T1 * 0.002); o.scale.set(ice ? 27 : 23, ice ? 15 : 14, ice ? 15 : 14); o.updateMatrix(); if (ice) this.ices.setMatrixAt(b++, o.matrix); else this.balls.setMatrixAt(a++, o.matrix); if (this.fx.streak) { o.position.x -= Math.cos(Math.atan2(vy, vx)) * 8; o.position.z -= Math.sin(Math.atan2(vy, vx)) * 8; o.rotation.set(0, -Math.atan2(vy, vx), 0); o.scale.set(Math.min(1, u * 6) * 104, 9, 9); o.updateMatrix(); this.tails.setMatrixAt(tl++, o.matrix); o.position.x += Math.cos(Math.atan2(vy, vx)) * 8; o.position.z += Math.sin(Math.atan2(vy, vx)) * 8 } if (this.tier && !this.calm && Math.random() < dt * (ice ? 60 : 34)) this.bits.push({ p: o.position.clone(), v: new T.Vector3(vx * 0.12, 30, vy * 0.12), life: 0.34, s: ice ? 6 : 5, ice: !!ice }); void by }
    if (this.ballAt.size > 200) this.ballAt = new Map([...this.ballAt].slice(-60))
    this.balls.count = a; this.ices.count = b; this.tails.count = tl; this.tails.instanceMatrix.needsUpdate = true; this.balls.instanceMatrix.needsUpdate = this.ices.instanceMatrix.needsUpdate = true
    let c = 0, h = 0; if (last) for (const [id, x, y] of last.k) { const bob = Math.sin(this.clock * 2.4 + id) * 6 + 12 + this.up(x, y); for (let i = 0; i < 3; i++) { o.position.set(x + Math.cos(i * 2.1 + id) * 14 * (i ? 1 : 0), bob, y + Math.sin(i * 2.1 + id) * 14 * (i ? 1 : 0)); o.rotation.set((i ? 0.42 : 0) * Math.sin(i * 2.1 + id), this.clock * 0.9 + i, (i ? -0.42 : 0) * Math.cos(i * 2.1 + id)); o.scale.setScalar(i ? 0.72 : 1.15); o.updateMatrix(); this.chunks.setMatrixAt(c++, o.matrix) } o.position.set(x, 4 + this.up(x, y), y); o.rotation.set(0, 0, 0); o.scale.setScalar(1 + Math.sin(this.clock * 3 + id) * 0.12); o.updateMatrix(); this.halo.setMatrixAt(h, o.matrix); o.scale.set(1, 0.86 + Math.sin(this.clock * 2 + id) * 0.14, 1); o.updateMatrix(); this.beams.setMatrixAt(h++, o.matrix) }
    this.chunks.count = c; this.halo.count = this.beams.count = h; this.beams.instanceMatrix.needsUpdate = true; this.chunks.instanceMatrix.needsUpdate = this.halo.instanceMatrix.needsUpdate = true
    let m = 0, n = 0; this.bits = this.bits.filter(q => { q.life -= dt; if (q.life <= 0) return false; q.v.y -= 720 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < 3) { q.p.y = 3; q.v.multiplyScalar(0.2) } o.position.copy(q.p); o.rotation.set(q.life * 7, q.life * 5, 0); o.scale.setScalar(q.s * Math.min(1, q.life * 4)); o.updateMatrix(); if (q.ice) { if (n < 80) this.bitI.setMatrixAt(n++, o.matrix) } else if (m < 160) this.bitM.setMatrixAt(m++, o.matrix); return true }); this.bitM.count = m; this.bitI.count = n; this.bitM.instanceMatrix.needsUpdate = this.bitI.instanceMatrix.needsUpdate = true
  }
  private v = new T.Vector3()
  private tags(): Tag[] { const out: Tag[] = []; for (const f of this.figs.values()) { if (f.y < -999) continue; this.v.set(f.x, this.up(f.x, f.y) + (f.out ? 95 : 205), f.y).project(this.cam); let x = (this.v.x * 0.5 + 0.5) * this.w, y = (-this.v.y * 0.5 + 0.5) * this.h, edge: number | null = null; const on = x > 6 && x < this.w - 6 && y > 64 && y < this.h - 10; if (!on) { const cx = this.w / 2, cy = this.h * 0.46, a = Math.atan2(y - cy, x - cx), k = Math.min((this.w / 2 - 26) / Math.abs(Math.cos(a) || 1e-6), (this.h * 0.36) / Math.abs(Math.sin(a) || 1e-6)); edge = a / RAD; x = cx + Math.cos(a) * k; y = cy + Math.sin(a) * k } out.push({ id: f.id, x, y, on, edge }) } return out }
  /** For the little map: everyone and every piece of ice, in town units. */
  spots() { const last = this.snaps[this.snaps.length - 1]; return { f: [...this.figs.values()].filter(f => !f.out && f.y > -999).map(f => ({ id: f.id, x: f.x, y: f.y })), k: last?.k ?? [] } }
  stats() { return { calls: this.r.info.render.calls, tris: this.r.info.render.triangles, me: this.me && { x: this.me.x, y: this.me.y, ex: this.err.x, ey: this.err.y }, snaps: this.snaps.length, age: performance.now() - this.seen } }
  /** One step lighter, dearest things first; false when there is nothing left to give up. */
  ease(): boolean { this.eased++; if (this.eased === 1 && this.cast) { this.town.air.uShOn.value = 0; this.cast.free(); this.cast = null; return true } if (this.pr > 0.8) { this.pr = Math.max(0.75, this.pr * 0.78); this.size(this.w, this.h); return true } return false }
  /** All pixels again: fewer of them changed nothing, so the browser itself is held to this pace. */
  sharp() { this.pr = this.pr0; this.size(this.w, this.h) }
  free() { this.dead = true; this.canvas.removeEventListener('webglcontextlost', this.lost); this.life.free(); this.tracks?.free(); this.cast?.free(); this.env?.dispose(); for (const f of this.figs.values()) { f.lit.free(); ((f.shadow.material as T.MeshBasicMaterial).map)?.dispose(); for (const q of [f.shadow, f.blob, f.ring]) { q.geometry.dispose(); (q.material as T.Material).dispose() } f.rig.own(); f.pins.forEach(p => { p.geometry.dispose(); (p.material as T.Material).dispose() }) } this.town.free(); for (const m of [this.balls, this.ices, this.bitM, this.bitI, this.chunks, this.halo, this.beams, this.tails, this.arrow]) { m.geometry.dispose(); (m.material as T.Material).dispose() } this.r.dispose(); this.r.forceContextLoss() }
}

