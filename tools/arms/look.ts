import { War, ARM, type Arm } from '../../shared/war'
import { DEFAULT_MAN, DEFAULT_TEXT } from '../../shared/scene'
import { MOODS, TREE_MOODS } from '../../src/presets'
import { sceneLayers } from '../../src/art/scene'
import { paintTree } from '../../src/export'
import { loadKit, World } from '../../src/war/world'
/** Scenes set up by hand, one per toy, for looking at the pictures. Nothing here ships. */
const w = window as unknown as Record<string, unknown>; let now = 1000; performance.now = () => now
const HUES = ['#E5484D', '#2F9BFF', '#35B36A', '#F2A33A', '#9B6BEB', '#F06CA8']
let kit: Awaited<ReturnType<typeof loadKit>>, art: Awaited<ReturnType<typeof paintTree>> | null = null
export type Scene = { at: [number, number][]; arm: number[]; face?: number[]; aim?: boolean; walk?: [number, number][]; shoot?: number[]; loot?: [number, number, number][]; t: number[]; n?: number; hp?: number[] }
w.look = async (W: number, H: number, tier: 0 | 1 | 2, c: Scene) => {
  document.body.innerHTML = ''; const cv = document.createElement('canvas'); document.body.style.margin = '0'; document.body.append(cv)
  if (!art) { const sc = TREE_MOODS[0].make(), tree = { ...sc.tree, a: 0 }; art = await paintTree(sceneLayers({ ...sc, snow: 'none', credit: false, text: DEFAULT_TEXT, mode: 'tree', tree }), tree) } kit = await loadKit(false)
  const men = MOODS.map(m => m.make().man), looks = c.at.map((_, i) => ({ id: 'p' + i, name: 'P' + i, man: { ...DEFAULT_MAN, ...men[((c.n ?? 0) + i * 3 + 1) % men.length], a: 0 }, pins: [] })), hue = (id: string) => HUES[+id.slice(1)]
  let sd = 7; const m = new War('film', looks, () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647 }), world = new World(cv, { ...m.info(), phase: 'play' }, 'p0', hue, kit, art, () => 30, () => undefined, false, tier); world.size(W, H); looks.forEach(l => m.here(l.id))
  while (m.phase === 'count') m.step(1 / 30); m.snap(); m.picks = (c.loot ?? []).map(([x, y, k], i) => ({ id: 900 + i, x, y, k: k as 0 }))
  m.f.forEach((f, i) => { [f.x, f.y] = c.at[i]; f.vx = f.vy = 0; f.arm = c.arm[i] as Arm; f.am = ARM[f.arm].n; f.face = c.face?.[i] ?? 90; f.hp = c.hp?.[i] ?? 100 })
  const shots: string[] = [], end = Math.max(...c.t), keep = document.createElement('canvas'); keep.width = W; keep.height = H; let t = 0, k = 0, seq = 0
  for (let i = 0; i < 40; i++) { now += 33; if (i % 2) world.snap(m.snap()); if (i === 1) m.t += 0.066; else m.t += 0.033; world.frame(33) }
  while (t < end + 1e-6) {
    now += 33; t += 0.033; m.f.forEach((f, i) => { const q = c.walk?.[i]; if (q) { m.steer(f.id, ++seq, q[0], q[1]); if (!i) world.steer(q[0], q[1]) } const a = c.face?.[i] ?? 90; if (c.aim && !i) world.aim(a); if ((c.shoot?.[i] ?? 9e9) <= t && f.cd <= 0 && (ARM[f.arm].auto || t - (c.shoot![i]) < 0.05)) { m.throwAt(f.id, a); if (!i && world.ready) world.threw(a) } })
    m.step(0.033); if (Math.floor(t * 20) !== Math.floor((t - 0.033) * 20)) world.snap(m.snap()); world.frame(33)
    while (k < c.t.length && t >= c.t[k]) { world.frame(0.001); keep.getContext('2d')!.drawImage(cv, 0, 0, W, H); shots.push(keep.toDataURL('image/jpeg', 0.92)); k++ }
  }
  const s = world.stats(); world.free(); return { shots, s }
}
