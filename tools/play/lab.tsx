/** One round in one page, played by test robots or posed by hand, for looking at maps and toys. Never part of the site. */
import { createRoot } from 'react-dom/client'
import '../../src/style.css'
import { Bot } from '../../shared/bot'
import { isMap } from '../../shared/maps'
import { DEFAULT_MAN, DEFAULT_TEXT } from '../../shared/scene'
import { sceneLayers } from '../../src/art/scene'
import { paintTree } from '../../src/export'
import { TREE_MOODS } from '../../src/presets'
import { ARM, War as Match, type Look, type Snap } from '../../shared/war'
import { T } from '../../src/i18n'
import type { WarLine } from '../../src/net'
import { War } from '../../src/war/War'
const q = new URLSearchParams(location.search), map = isMap(q.get('map')) ? (q.get('map') as 'city') : 'city', n = Number(q.get('n') ?? 6), team = q.has('team'), pose = q.has('pose'), t = T('ar')
const names = ['يوسف', 'أنس', 'زهراء', 'حسين', 'مريم', 'علي'], hues = ['#e4506a', '#3b8fd6', '#37a66b', '#e79a2f', '#9a6bd0', '#24a7a7'], hats = ['sidara', 'beanie', 'party', 'top', 'crown', 'santa'], scarves = ['knit', 'stripe', 'plaid', 'shemagh', 'dots', 'nordic']
const looks: Look[] = Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: names[i], man: { ...DEFAULT_MAN, hat: hats[i], scarf: scarves[i], a: 0 }, pins: [], ...(team ? { team: (i % 2) as 0 | 1 } : {}) }))
let s = Number(q.get('seed') ?? 7); const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
const m = new Match('lab', looks, rnd, map, pose ? 'stroll' : 'round'), bots = pose ? [] : looks.slice(q.has('auto') ? 1 : 0).map(l => new Bot(m, l.id, 'robot', 0.5, rnd)); looks.forEach(l => m.here(l.id))
// the first player goes through the real controls: a pretended gamepad moved by the same head
if (q.has('auto')) {
  const pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; let d0 = 0, off = 0; const press = (i: number, v: boolean) => { pad.buttons[i] = { pressed: v, value: v ? 1 : 0 } }
  const eye = new Proxy(m, { get: (w, k) => (k === 'steer' ? (_: string, __: number, x: number, y: number, d = 0) => { pad.axes[0] = x; pad.axes[1] = y; press(1, d !== d0); d0 = d } : k === 'throwAt' ? (_: string, a: number, __: number, d: number) => { const f = m.f[0], A = ARM[f.am ? f.arm : 0], k = 0.4 + 0.6 * Math.min(1, d / (A.reach || 1)); pad.axes[2] = Math.cos((a * Math.PI) / 180) * k; pad.axes[3] = Math.sin((a * Math.PI) / 180) * k; press(7, true); off = m.t + (A.auto ? 0.16 : 0.09) } : typeof (w as never)[k] === 'function' ? ((w as never)[k] as () => void).bind(w) : (w as never)[k]) }), head = new Bot(eye, 'p0', 'robot', 0.75, rnd); bots.unshift({ step: () => { if (m.t > off) { press(7, false); pad.axes[2] = pad.axes[3] = 0 } head.step() } } as Bot); navigator.getGamepads = () => [pad as never, null, null, null]
}
let to: ((s: Snap) => void) | null = null, timer = 0, last = 0, pows = 0, run = !pose
const line: WarLine = { onSnap: f => { to = f; clearInterval(timer); if (f) { last = performance.now(); timer = window.setInterval(() => { const now = performance.now(); let d = Math.min(0.25, (now - last) / 1000); last = now; if (run) for (; d > 0.0005; d -= 1 / 30) { bots.forEach(b => b.step()); m.step(Math.min(d, 1 / 30)) } const q0 = m.snap(); to?.(m.veiled ? m.view(q0, 'p0') : q0) }, 50) } }, steer: (k, x, y, d, a) => m.steer('p0', k, x, y, d, a), toss: (a, h, f) => m.throwAt('p0', a, h, f), power: () => m.power('p0', ++pows), quit: () => undefined, here: () => undefined, ping: () => 20 }
Object.assign(window, { __m: m, __run: (v: boolean) => { run = v }, __step: (d: number) => { for (; d > 0; d -= 1 / 60) m.step(1 / 60) } })
createRoot(document.getElementById('root')!).render(<War info={m.info()} you="p0" line={line} hue={id => hues[+id[1]] ?? '#888'} tree={async () => { const sc = TREE_MOODS[0].make(), tree = { ...sc.tree, a: 0 }; return paintTree(sceneLayers({ ...sc, snow: 'none', credit: false, text: DEFAULT_TEXT, mode: 'tree', tree }), tree) }} t={t} stroll={pose} onLeave={() => undefined} />)
