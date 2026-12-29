/** The race world on its own, stepped by hand, for looking at tracks and karts. Never part of the site. */
import { DEFAULT_MAN } from '../../shared/scene'
import { Heat, Race, TICK, type RaceInfo } from '../../shared/race'
import { Robots } from '../../shared/racer'
import type { TrackId } from '../../shared/track'
import { RaceWorld } from '../../src/race/world'
const q = new URLSearchParams(location.search), track = (q.get('track') ?? 'baghdad') as TrackId, n = Number(q.get('n') ?? 6), tier = Number(q.get('tier') ?? 2) as 0 | 1 | 2
const names = ['يوسف', 'أنس', 'زهراء', 'حسين', 'مريم', 'علي'], hues = ['#e4506a', '#3b8fd6', '#37a66b', '#e79a2f', '#9a6bd0', '#24a7a7'], hats = ['sidara', 'beanie', 'party', 'top', 'crown', 'santa'], scarves = ['knit', 'stripe', 'plaid', 'shemagh', 'dots', 'nordic']
let s = Number(q.get('seed') ?? 7); const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
const looks: RaceInfo['looks'] = Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: names[i], man: { ...DEFAULT_MAN, hat: hats[i], scarf: scarves[i], a: 0 }, pins: [], ride: i, bot: i > 0 || !q.has('me') }) as RaceInfo['looks'][number])
const R = new Race({ id: 'lab', looks, track }, rnd), bots = new Robots(id => (id === 'p0' ? 2 : ((Number(id[1]) % 3) as 0 | 1 | 2)), rnd); R.mind = bots.drive; looks.forEach(l => R.here(l.id)); const H = new Heat(R)
const c = document.getElementById('c') as HTMLCanvasElement, t0 = performance.now(), w = new RaceWorld(c, R.info as RaceInfo, q.has('me') ? 'p0' : 'x', id => hues[+id[1]], () => undefined, () => undefined, q.has('calm'), tier); w.size(innerWidth, innerHeight); console.log('built in', Math.round(performance.now() - t0))
w.snap(R.snap(R.events()))
let left = 0
Object.assign(window, { R, w, H, TICK, go: (ms: number, draw = true) => { let e = ms / 1000; while (e > 0) { const d = Math.min(e, 1 / 30); e -= d; left += d; let k = 0; while (left >= TICK) { left -= TICK; R.tick(new Map()); k++ } if (k) { w.snap(R.snap(R.events())) } if (draw || e < 1.6) w.frame(d * 1000) } return { ...w.stats(), t: R.t, p: R.phase } }, ready: true })
// pictures of the four rides for the menu: each with a snowman in it, on nothing
import * as T3 from 'three'
import { build } from '../../src/three/man3'
import { pose, REST } from '../../src/three/stage3'
import { makeAtlas } from '../../src/war/atlas'
import { lighten } from '../../src/war/fig'
import { fxFor } from '../../src/war/quality'
import { air as airOf, solidMat } from '../../src/war/shade'
import { rideOf, SEAT } from '../../src/race/karts'
import { AIR } from '../../src/race/look'
Object.assign(window, { rideShot: (n: number, W = 720, H = 600, turn = 0.72, who = 0) => {
  const r = new T3.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.toneMapping = T3.ACESFilmicToneMapping; r.toneMappingExposure = 1; const s = new T3.Scene(), cam = new T3.PerspectiveCamera(15.5, W / H, 10, 6000), A = { ...AIR.sixth, moon: [0.5, 0.62, 0.6] as [number, number, number], on: 0.8 }, air = airOf(A), fx = { ...fxFor(2), haze: false, env: false, shadow: false, tracks: false }; air.uWave.value = 1e6; air.uNear.value = 1e5; air.uFar.value = 1e6
  const g = new T3.Group(), m = new T3.Mesh(rideOf(n), solidMat(air, makeAtlas('city'), fx, false, true)), rig = build({ ...DEFAULT_MAN, hat: hats[(n + who) % 6], scarf: scarves[(n + who) % 6], a: 0 }, () => undefined), S = SEAT[n], k = Math.min(172 / rig.box.top, 84 / rig.box.r) * S.s; lighten(rig, air, fx); rig.root.scale.setScalar(k); g.add(m, rig.root); pose(rig, 0, { ...REST, reach: 30, armL: 22, armR: 22, yaw: -8 }); rig.root.position.set(0, S.y, S.z); g.rotation.y = turn; s.add(g); cam.position.set(0, 250, 1010); cam.lookAt(0, 112, 0); r.render(s, cam); const u = r.domElement.toDataURL('image/png'); r.dispose(); return u
} })
