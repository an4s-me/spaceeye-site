import * as T from 'three'
import { buildTown, loadKit, warmth } from '../../src/war/town'
import { castTo, lighten, moonShadow } from '../../src/war/fig'
import { fxFor } from '../../src/war/quality'
import { lookAround, Tracks } from '../../src/war/snow'
import { pose, REST } from '../../src/three/stage3'
import { build } from '../../src/three/man3'
import { DEFAULT_MAN, DEFAULT_TEXT, type Man } from '../../shared/scene'
import { sceneLayers } from '../../src/art/scene'
import { paintTree } from '../../src/export'
import { TREE_MOODS } from '../../src/presets'
const w = window as unknown as Record<string, unknown>
/** views: x, z, width across, and optionally how far the camera leans (degrees from straight down) */
w.town = async (views: number[][], cw: number, ch: number, cols: number, on = 1) => {
  const c = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); r.setSize(cw, ch, false); r.setClearColor('#182C5E'); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 0.92
  const t0 = performance.now(), kit = await loadKit(false), t1 = performance.now(), sc = TREE_MOODS[0].make(), tree = { ...sc.tree, a: 0 }
  let art = null; try { art = await paintTree(sceneLayers({ ...sc, snow: 'none', credit: false, text: DEFAULT_TEXT, mode: 'tree', tree }), tree) } catch (e) { console.error(String(e)) }
  const s = new T.Scene(), fx = { ...fxFor(1), shadow: false }, town = buildTown(kit, art, 1, (54 * Math.PI) / 180, fx), t2 = performance.now(); s.add(town.root); town.air.uOn.value = on; const trk = new Tracks(1024); town.air.uTrk.value = trk.rt.texture; for (let i = 0; i < 26; i++) trk.stamp(views[0][0] - 330 + i * 26, views[0][1] + 60 + Math.sin(i * 0.4) * 50, 92, 0); trk.stamp(views[0][0] + 90, views[0][1] - 50, 84, 1); trk.step(r, 0.01); if (on) lookAround(r, s, town.air, 64); town.air.uTime.value = 7.3
  const men: Partial<Man>[] = [{ outfit: 'hoodie', hat: 'beanie' }, { hat: 'top', scarf: 'plaid' }, { balls: [1, 0.8, 0.6], hat: 'bunny', outfit: 'suit' }], V = views[0]; let calls = 0
  men.forEach((m, i) => { const M = { ...DEFAULT_MAN, ...m } as Man, g = build(M, () => undefined), k = Math.min(165 / g.box.top, 80 / g.box.r); const l = lighten(g, town.air, fx); calls += l.calls; pose(g, i * 60 - 40, REST); g.root.scale.setScalar(k); const x = V[0] - 170 + i * 170, z = V[1] + 190 + (i % 2) * 90; g.root.position.set(x, 0, z); l.mats[0].uniforms.uWarm.value = warmth(kit, x, z); s.add(g.root); const q = moonShadow(M, g.box.top); castTo(q, x, 2, z, g.box.top * k); s.add(q) })
  const out = document.createElement('canvas'), rows = Math.ceil(views.length / cols); out.width = cw * cols; out.height = ch * rows; const x = out.getContext('2d')!; let info = ''
  views.forEach(([cx, cz, wide, lean = 48], i) => { const tilt = (lean * Math.PI) / 180, f = Math.tan((18 * Math.PI) / 180), cam = new T.PerspectiveCamera(36, cw / ch, 40, 9000), dist = wide / 2 / f / Math.min(1, cw / ch); cam.position.set(cx, Math.max(60, Math.cos(tilt) * dist), cz + Math.sin(tilt) * dist); cam.lookAt(cx, lean > 70 ? 120 : 30, cz); town.points.forEach(m => { m.uniforms.k.value = ch / (2 * f) }); town.air.uNear.value = dist * 1.05; town.air.uFar.value = lean > 70 ? 6000 : dist * 2.1; r.render(s, cam); info += ` ${r.info.render.calls}c/${Math.round(r.info.render.triangles / 1000)}k`; x.drawImage(c, (i % cols) * cw, Math.floor(i / cols) * ch) })
  document.title = `kit ${Math.round(t1 - t0)} build ${Math.round(t2 - t1)}ms light ${!!kit.light} men ${calls}` + info; return out.toDataURL('image/png')
}
