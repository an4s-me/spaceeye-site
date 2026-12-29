import { War } from '../../shared/war'
import { clear } from '../../shared/city'
import { DEFAULT_MAN, DEFAULT_TEXT } from '../../shared/scene'
import { MOODS, TREE_MOODS } from '../../src/presets'
import { sceneLayers } from '../../src/art/scene'
import { paintTree } from '../../src/export'
import { loadKit, World } from '../../src/war/world'
import { play, unlock } from '../../src/war/sound'
/**
 * One version of the town behind a small handle, so a page can hold two and swap them at the same spot. For review only, never part of the game:
 * in `bench` five scripted snowmen walk about so that everybody measures the same scene.
 */
declare const LAB: string
const HUES = ['#E5484D', '#2F9BFF', '#35B36A', '#F2A33A', '#9B6BEB', '#F06CA8'], hue = (id: string) => HUES[+id.slice(1)]
const looks = (n: number) => { const men = MOODS.map(m => m.make().man); return Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: '', man: { ...DEFAULT_MAN, ...men[(i * 3 + 1) % men.length], a: 0 }, pins: [] })) }
const sim = (n: number) => { let sd = 7, seq = 1; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 }, m = new War('stroll', looks(n), rnd, true), goals = new Map<string, { x: number; y: number }>(); m.f.forEach(f => { f.hp = 1e9 }); return { m, looks: m.looks, steer: (x: number, y: number) => m.steer('p0', ++seq, x, y), step: (dt: number) => { m.f.forEach(f => { if (f.id === 'p0') return; let g = goals.get(f.id); if (!g || Math.hypot(g.x - f.x, g.y - f.y) < 70 || rnd() < 0.006) goals.set(f.id, (g = { x: 1700 + (rnd() - 0.5) * 900, y: 1420 + (rnd() - 0.5) * 620 })); const d = Math.hypot(g.x - f.x, g.y - f.y) || 1; m.steer(f.id, ++seq, (g.x - f.x) / d, (g.y - f.y) / d); const foe = m.f.filter(q => q !== f).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; if (foe && f.cd <= 0 && rnd() < 0.06 && Math.hypot(foe.x - f.x, foe.y - f.y) < 520 && clear(f, foe)) m.throwAt(f.id, ((Math.atan2(foe.y - f.y, foe.x - f.x) * 180) / Math.PI + 360) % 360) }); m.step(dt) } } }
type Sim = ReturnType<typeof sim>
let art: Awaited<ReturnType<typeof paintTree>> | undefined
const make = async (cv: HTMLCanvasElement, s: Sim, tier: 0 | 1 | 2) => {
  if (art === undefined) { const sc = TREE_MOODS[0].make(), tree = { ...sc.tree, a: 0 }; art = await paintTree(sceneLayers({ ...sc, snow: 'none', credit: false, text: DEFAULT_TEXT, mode: 'tree', tree }), tree) }
  const kit = await loadKit(tier === 0), info = { id: 'stroll', phase: 'play' as const, looks: s.looks, result: null }, w = new World(cv, info, 'p0', hue, kit, art, () => 25, play, false, tier); w.tale = 1; Object.assign(w, { dusk: 9 }); return w
}
;(window as unknown as Record<string, unknown>)[LAB] = { sim, make, unlock }
