import { War } from '../../shared/war'
import { clear } from '../../shared/city'
import { DEFAULT_MAN, DEFAULT_TEXT } from '../../shared/scene'
import { MOODS, TREE_MOODS } from '../../src/presets'
import { sceneLayers } from '../../src/art/scene'
import { paintTree } from '../../src/export'
import { loadKit, World } from '../../src/war/world'
/** A scripted round, one frame at a time, for looking at the pictures. Only the filming tool moves these snowmen; the game itself has none. */
const w = window as unknown as Record<string, unknown>; let now = 1000; performance.now = () => now
// the same dice every time, so two versions can be laid side by side
let dice = 11; Math.random = () => { dice = (dice * 48271) % 2147483647; return dice / 2147483647 }
const HUES = ['#E5484D', '#2F9BFF', '#35B36A', '#F2A33A', '#9B6BEB', '#F06CA8']
w.film = async (W: number, H: number, n: number, tier: 0 | 1 | 2, stroll = false) => {
  const cv = document.createElement('canvas'); document.body.style.margin = '0'; document.body.append(cv); const men = MOODS.map(m => m.make().man), looks = Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'P' + i, man: { ...DEFAULT_MAN, ...men[(i * 3 + 1) % men.length], a: 0 }, pins: [] })), hue = (id: string) => HUES[+id.slice(1)]
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 }; const m = new War(stroll ? 'stroll' : 'film', looks, rnd, stroll), sc = TREE_MOODS[0].make(), tree = { ...sc.tree, a: 0 }, art = await paintTree(sceneLayers({ ...sc, snow: 'none', credit: false, text: DEFAULT_TEXT, mode: 'tree', tree }), tree), kit = await loadKit(tier === 0)
  const world = new World(cv, m.info(), 'p0', hue, kit, art, () => 30, () => undefined, false, tier); world.size(W, H); looks.forEach(l => (m as unknown as { here?: (id: string) => void }).here?.(l.id)); w.__film = { world, m }; if (w.AT) { const [x, y] = w.AT as number[]; m.f[0].x = x; m.f[0].y = y }
  let t = 0, acc = 0, seq = 1; const goals = new Map<string, { x: number; y: number }>(), at = new Map<string, number>()
  if (w.END) setTimeout(() => undefined, 0)
  w.step = (dt: number, script?: Record<string, [number, number] | [number, number][]>) => { now += dt * 1000; t += dt; acc += dt; while (acc >= 1 / 30) { acc -= 1 / 30
        for (const f of m.f) { if (f.out || m.phase !== 'play') continue; const foe = m.f.filter(q => q !== f && !q.out).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; let g = goals.get(f.id); let s = script?.[f.id] as [number, number] | [number, number][] | undefined; if (s && Array.isArray(s[0])) { const L = s as [number, number][]; while (L.length > 1 && Math.hypot(L[at.get(f.id) ?? 0][0] - f.x, L[at.get(f.id) ?? 0][1] - f.y) < 45 && (at.get(f.id) ?? 0) < L.length - 1) at.set(f.id, (at.get(f.id) ?? 0) + 1); s = L[at.get(f.id) ?? 0] } if (s) { const q = s as [number, number]; g = { x: q[0], y: q[1] } } else if (!g || Math.hypot(g.x - f.x, g.y - f.y) < 70 || rnd() < 0.006) goals.set(f.id, (g = { x: 1700 + (rnd() - 0.5) * 900, y: 1420 + (rnd() - 0.5) * 620 })); const d = Math.hypot(g.x - f.x, g.y - f.y), x = d > 40 ? (g.x - f.x) / d : 0, y = d > 40 ? (g.y - f.y) / d : 0; m.steer(f.id, ++seq, x, y); if (f.id === 'p0') world.steer(x, y); if (foe && f.cd <= 0 && Math.hypot(foe.x - f.x, foe.y - f.y) < 540 && clear(f, foe) && rnd() < 0.12) { const a = (Math.atan2(foe.y + foe.vy * 0.35 - f.y, foe.x + foe.vx * 0.35 - f.x) * 180) / Math.PI + (rnd() - 0.5) * 12; m.throwAt(f.id, (a + 360) % 360); if (f.id === 'p0') world.threw((a + 360) % 360) } }
        m.step(1 / 30) } if (w.END && t > (w.END as number) && m.phase === 'play') m.f.forEach(f => { if (f.id !== 'p0') f.hp = Math.min(f.hp, 5); else f.hp = 100 }); if (w.END && t > (w.END as number) + 1.5 && m.phase === 'play') { const f = m.f.find(q => q.id !== 'p0' && !q.out); if (f && Math.floor(t * 5) !== Math.floor((t - dt) * 5)) (m as unknown as { out: (f: unknown, w: string, b: string) => void }).out(f, 'ko', 'p0') } if (Math.floor(t * 20) !== Math.floor((t - dt) * 20)) world.snap(m.snap()); if (m.phase === 'done') { const r = m.info().result; world.setCrown(r?.winner ?? null) } world.frame(dt * 1000); return { t, phase: m.phase, tale: world.tale, me: world.at(), stats: world.stats() } }
  w.shot = () => { world.frame(0.001); return cv.toDataURL('image/jpeg', 0.92) }
}
