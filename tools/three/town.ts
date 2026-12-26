import * as T from 'three'
import { buildTown } from '../../src/war/town'
import { pose, REST } from '../../src/three/stage3'
import { build } from '../../src/three/man3'
import { DEFAULT_MAN, type Man } from '../../shared/scene'
const w = window as unknown as Record<string, unknown>
w.town = async (views: [number, number, number][], cw: number, ch: number, cols: number) => {
  const c = document.createElement('canvas'), r = new T.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); r.setSize(cw, ch, false)
  const s = new T.Scene(); s.background = new T.Color('#223A66'); 
  const t0 = performance.now(), tilt = 40 * Math.PI / 180, town = buildTown(2, null, tilt); s.add(town.root); const t1 = performance.now()
  s.add(new T.HemisphereLight('#BFD4FF', '#7F92C4', 1.9)); const d = new T.DirectionalLight('#FFDDB0', 1.5); d.position.set(-500, 900, 900); s.add(d)
  const men: Partial<Man>[] = [{ outfit: 'hoodie', hat: 'beanie' }, { hat: 'top', scarf: 'plaid' }, { balls: [1, 0.8, 0.6], hat: 'bunny', outfit: 'suit' }], V = views[0]
  men.forEach((m, i) => { const g = build({ ...DEFAULT_MAN, ...m } as Man, () => undefined), k = Math.min(165 / g.box.top, 80 / g.box.r); pose(g, i * 60 - 40, REST); g.root.scale.setScalar(k); g.root.position.set(V[0] - 160 + i * 160, 0, V[1] + 30 + (i % 2) * 90); s.add(g.root) })
  const out = document.createElement('canvas'), rows = Math.ceil(views.length / cols); out.width = cw * cols; out.height = ch * rows; const x = out.getContext('2d')!; let info = ''
  views.forEach(([cx, cz, wide], i) => { const cam = new T.PerspectiveCamera(38, cw / ch, 50, 9000), dist = wide / 2 / Math.tan((19 * Math.PI) / 180) / Math.min(1, cw / ch); cam.position.set(cx, Math.cos(tilt) * dist, cz + Math.sin(tilt) * dist); cam.lookAt(cx, 0, cz); town.glow.material && ((town.glow.material as T.ShaderMaterial).uniforms.k.value = ch / (2 * Math.tan((19 * Math.PI) / 180))); cam.far = 9000; s.fog = wide > 2000 ? null : new T.Fog('#2A4574', dist * 1.02, dist * 1.75); r.render(s, cam); info += ` ${r.info.render.calls}c/${Math.round(r.info.render.triangles / 1000)}k`; x.drawImage(c, (i % cols) * cw, Math.floor(i / cols) * ch) })
  document.title = `build ${Math.round(t1 - t0)}ms` + info; return out.toDataURL('image/png')
}
