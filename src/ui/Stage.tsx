import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { H, SAFE, W, type Item, type Scene } from '../../shared/scene'
import type { Adj } from '../../shared/ids'
import { man, manBox, partFrame } from '../art/man'
import { edge, SHAPE, tree, twinkles } from '../art/tree'
import { base } from '../art/items'
import { itemBody, layers, nameAt, onTree, see, slotPts, treeAt } from '../art/scene'
import { depthOf } from '../art/spin'
import type { Pal } from '../art/scene'
import { asset } from '../export'
import { drawText, layout, loadFonts, type Placed } from '../text'
import { Snow, puff } from './Snow'

export type Rect = { x: number; y: number; w: number; h: number }
export type Cam = { z: number; tx: number; ty: number }
/** Fit a scene rect in the viewport without ever exposing the edge of the painted backdrop. */
export const fit = (r: Rect, vw: number, vh: number, frame = false): Cam => {
  let z = Math.min(vw / r.w, vh / r.h)
  if (!frame) z = Math.max(z, vw / 1600, vh / H)
  let tx = vw / 2 - (r.x + r.w / 2) * z, ty = vh / 2 - (r.y + r.h / 2) * z
  if (!frame) { tx = Math.min(260 * z, Math.max(vw - 1340 * z, tx)); ty = Math.min(0, Math.max(vh - H * z, ty)) }
  return { z, tx, ty }
}
/** The words are painted by the very function that prints them on the PNG, so preview and card cannot drift apart. */
export const TextLayer = ({ lines, z }: { lines: Placed[]; z: number }) => {
  const r = useRef<HTMLCanvasElement>(null), q = Math.min(1.5, Math.max(0.25, z * Math.min(3, devicePixelRatio || 1)))
  useLayoutEffect(() => {
    let on = true
    const paint = () => { const c = r.current; if (!c || !on) return; c.width = Math.round(W * q); c.height = Math.round(H * q); const x = c.getContext('2d')!; x.scale(q, q); lines.forEach(l => drawText(x, l)) }
    paint(); void loadFonts([...new Set(lines.map(l => l.font))]).then(paint)
    return () => { on = false }
  }, [lines, q])
  return <canvas ref={r} className="txt words-layer" style={{ width: W, height: H }} role="img" aria-label={lines.map(l => l.text).join('\n')} />
}
const Raw = memo(({ html, cls }: { html: string; cls?: string }) => <svg className={'raw ' + (cls ?? '')} width="2" height="2" aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />)
const Orn = memo(({ i, sel, name, tag, onDown, onKey, still }: { i: Item; sel: boolean; name: string; tag?: string; still?: boolean; onDown: (e: React.PointerEvent, id: string) => void; onKey: (e: React.KeyboardEvent, id: string) => void }) => {
  const s = i.s * base(i.k), html = useMemo(() => itemBody(i), [i.k, i.c, i.img, i.fr])
  return (
    <div className={'orn' + (sel ? ' sel' : '') + (still ? ' still' : '')} data-id={i.id} style={{ transform: `translate(${i.x * W}px,${i.y * H}px) rotate(${i.r}deg) scale(${i.f ? -s : s},${s})` }}
      role={still ? undefined : 'button'} tabIndex={still ? undefined : 0} aria-hidden={still || undefined} aria-label={still ? undefined : name} aria-pressed={still ? undefined : sel} onPointerDown={still ? undefined : e => onDown(e, i.id)} onKeyDown={still ? undefined : e => onKey(e, i.id)}>
      <span className="hit" /><Raw html={html} cls="pop" />{tag && sel ? <b className="tag" style={{ transform: `scale(${i.f ? -1 / s : 1 / s},${1 / s}) rotate(${-i.r}deg)` }}>{tag}</b> : null}
    </div>
  )
})

/** A friend's snowman, live. Drawn once per change of outfit, then only moved. */
const Friend = memo(({ p, hue, away, n, dim }: { p: Pal; hue: string; away: string; n: number; dim?: boolean }) => {
  const key = JSON.stringify({ ...p.man, x: 0, y: 0, s: 1 }), art = useMemo(() => man({ ...p.man, x: 0, y: 0, s: 1 }, { anim: true }), [key])
  const L = useMemo(() => layers({ mode: 'man', man: p.man, items: p.pins } as Scene), [p.man, p.pins]), orn = (i: Item) => <Orn key={i.id} still i={i} sel={false} name="" onDown={() => undefined} onKey={() => undefined} />
  return <div className={'pal' + (p.online ? '' : ' off') + (dim ? ' dim' : '')} data-pal={p.id}>{L.manBack.map(orn)}<div className="subject" role="img" aria-label={p.name} style={{ transform: `translate(${p.man.x * W}px,${p.man.y * H}px) scale(${p.man.s})` }}><Raw html={art} cls="squish" /></div>{L.manFront.map(orn)}<NameTag p={p} hue={hue} n={n} note={p.online ? '' : away} /></div>
})
const NameTag = ({ p, hue, n, note }: { p: Pal; hue: string; n: number; note?: string }) => { const [x, y, up] = nameAt(p.man, n); return <b className="nametag" dir="auto" style={{ transform: `translate(${x}px,${y - 24}px) translate(-50%,${up ? '-50%' : '0'})`, color: hue }}>{p.name}{note ? <small> {note}</small> : null}</b> }

export type StageApi = { toScene: (x: number, y: number) => [number, number]; inside: (x: number, y: number) => boolean }
type Props = {
  scene: Scene; focus: string; /** everyone in the room, me included, already on their spots */ crew?: { pals: Pal[]; me: string; hue: (id: string) => string; away: string }; sel: string | null; setSel: (id: string | null) => void
  onItem: (id: string, p: Partial<Item>, final: boolean) => void; onSubject?: (x: number, y: number) => void; onText?: (x: number, y: number) => void
  onPart?: (part: string) => void; onSide?: (s: 'man' | 'tree') => void; onTreeMove?: (x: number, y: number) => void; part?: Adj | null; spinning?: boolean; onSpin?: (dx: number, phase: 'start' | 'move' | 'end') => void; onAdj?: (p: Adj, v: [number, number, number, number]) => void; onSize?: (k: number, start: boolean) => void; onKeyItem: (e: React.KeyboardEvent, id: string) => void; nameOf: (k: string) => string; tagOf?: (id: string) => string | undefined
  api?: React.MutableRefObject<StageApi | null>; onPointer?: (x: number, y: number) => void; ledge?: number; children?: ReactNode; showSlots?: boolean; subjectLabel: string
}
/** Which piece of the world each wardrobe tab looks at. */
const TREE_FOCUS = new Set(['shape', 'orn', 'garland', 'lights', 'topper', 'stand', 'tprops'])
export const focusRect = (s: Scene, focus: string): Rect & { frame?: boolean } => {
  if (focus === 'crew') return { x: 0, y: 610, w: W, h: 1130 }
  if (focus === 'text' || focus === 'bg') return { x: -14, y: -14, w: W + 28, h: H + 28, frame: true }
  if (s.mode === 'both' && (focus === 'mood' || focus === 'props' || focus === 'tprops' || focus === 'both')) return { x: 10, y: 690, w: 1060, h: 990 }
  if (s.mode === 'tree' || (s.mode === 'both' && TREE_FOCUS.has(focus))) {
    const T = treeAt(s.tree), top = T.y - (SHAPE[s.tree.shape]?.h ?? 930) * T.s, k = T.s / 0.98
    if (focus === 'topper') return { x: T.x + edge(s.tree.shape, 0, s.tree.a).cx * T.s - 240 * k, y: top - 150 * k, w: 480 * k, h: 480 * k }
    if (focus === 'stand' || focus === 'tprops') return { x: T.x - 480 * k, y: T.y - 350 * k, w: 960 * k, h: 520 * k }
    return { x: T.x - 410 * k, y: top - 130 * k, w: 820 * k, h: T.y - top + 250 * k }
  }
  const b = manBox(s.man), k = s.man.s, x = s.man.x * W, y = s.man.y * H, hy = y + b.headY * k, hr = b.headR * k
  if (['eyes', 'mouth', 'nose', 'glasses'].includes(focus)) return { x: x - hr * 1.75, y: hy - hr * 1.6, w: hr * 3.5, h: hr * 3.1 }
  if (focus === 'hat') return { x: x - hr * 2, y: hy - hr * 2.7, w: hr * 4, h: hr * 4.1 }
  if (focus === 'scarf') return { x: x - hr * 2.4, y: y + b.neckY * k - hr * 1.7, w: hr * 4.8, h: hr * 4.3 }
  if (focus === 'feet') return { x: x - b.w * k * 0.9, y: y - 330 * k, w: b.w * k * 1.8, h: 430 * k }
  if (focus === 'outfit') return { x: x - b.w * k - 20, y: hy - hr * 1.75, w: b.w * k * 2 + 40, h: y - hy + hr * 1.75 + 60 * k }
  if (focus === 'props') return { x: 0, y: 660, w: W, h: 1020 }
  const tall = Math.max(560 * k, -b.top * k)
  return { x: x - b.w * k - 40, y: y - tall - 30, w: b.w * k * 2 + 80, h: tall + 130 }
}

type G = { mode: 'item' | 'grip' | 'subject' | 'tree' | 'text' | 'pinch' | 'pan' | 'part' | 'partgrip' | 'size'; id?: string; sx: number; sy: number; ox: number; oy: number; moved: boolean; os?: number; or?: number; d0?: number; a0?: number; adj?: [number, number, number, number]; unit?: number; tilt?: number; spin?: boolean }
export const Stage = (p: Props) => {
  const { scene, focus, sel } = p
  const box = useRef<HTMLDivElement>(null), [vp, setVp] = useState<[number, number]>([0, 0]), [drag, setDrag] = useState<string | null>(null)
  const pts = useRef(new Map<number, [number, number]>()), g = useRef<G | null>(null), P = useRef(p); P.current = p
  useLayoutEffect(() => {
    const el = box.current!, f = () => setVp([el.clientWidth, el.clientHeight])
    f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect()
  }, [])
  const r = focusRect(scene, focus), cam = fit(r, vp[0] || 1, vp[1] || 1, r.frame), C = useRef(cam); C.current = cam
  const toScene = useCallback((x: number, y: number): [number, number] => { const b = box.current!.getBoundingClientRect(); return [(x - b.left - C.current.tx) / C.current.z, (y - b.top - C.current.ty) / C.current.z] }, [])
  if (p.api) p.api.current = { toScene, inside: (x, y) => { const b = box.current?.getBoundingClientRect(); return !!b && x > b.left && x < b.right && y > b.top && y < b.bottom - 6 } }

  const hasMan = scene.mode !== 'tree', hasTree = scene.mode !== 'man', manKey = hasMan ? JSON.stringify({ ...scene.man, x: 0, y: 0, s: 1 }) : '', treeKey = hasTree ? JSON.stringify({ ...scene.tree, x: 0, y: 0, s: 1 }) : ''
  const manArt = useMemo(() => (hasMan ? man({ ...scene.man, x: 0, y: 0, s: 1 }, { anim: true }) : ''), [manKey]), treeArt = useMemo(() => (hasTree ? tree(scene.tree) : ''), [treeKey])
  const sparkle = useMemo(() => (hasTree && !p.spinning ? twinkles(scene.tree) : ''), [hasTree, p.spinning, scene.tree.shape, scene.tree.lights, p.spinning ? 0 : scene.tree.a])
  const L = useMemo(() => layers(scene), [scene.items, scene.tree, scene.man, scene.mode])
  // Squash only when the design changes, not while a piece is being dragged or resized
  const squish = useMemo(() => JSON.stringify([scene.man.body, scene.man.hat, scene.man.outfit, scene.man.scarf, scene.man.glasses, scene.man.hold, scene.man.arms, scene.man.eyes, scene.man.mouth, scene.man.nose, scene.man.feet, scene.man.extra]), [manKey]), squishT = scene.tree.shape + scene.tree.garland + scene.tree.stand + scene.tree.topper + scene.tree.lights
  const [fonts, setFonts] = useState(0)
  useEffect(() => { const f = () => setFonts(n => n + 1); document.fonts.addEventListener('loadingdone', f); return () => document.fonts.removeEventListener('loadingdone', f) }, [])
  const block = useMemo(() => layout(scene.text, scene.bg), [scene.text, scene.bg, fonts])
  const B = useRef(block); B.current = block
  const cur0 = sel ? scene.items.find(i => i.id === sel) : undefined, cur1 = cur0 ? see(cur0, scene) : undefined, cur = cur1 && cur1.z >= 0 ? cur1 : undefined
  const part = hasMan && !cur ? p.part ?? null : null, pf = part ? partFrame(scene.man, part, W, H) : null

  const capture = (e: React.PointerEvent) => { pts.current.set(e.pointerId, [e.clientX, e.clientY]); try { box.current!.setPointerCapture(e.pointerId) } catch { /* synthetic pointers */ } }
  const shown = (id?: string | null) => { const i = P.current.scene.items.find(q => q.id === id); return i && see(i, P.current.scene) }
  const startPinch = () => {
    const it = shown(g.current?.id ?? P.current.sel), [a, b] = [...pts.current.values()]
    if (!a || !b) return
    if (!it) {
      const q = P.current, d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), a0 = Math.atan2(b[1] - a[1], b[0] - a[0])
      if (q.part && q.onAdj) { const f = partFrame(q.scene.man, q.part, W, H); g.current = { mode: 'partgrip', id: undefined, sx: 1, sy: 0, ox: 0, oy: 0, moved: true, adj: f.a, d0, a0 } } else if (q.onSize) { q.onSize(1, true); g.current = { mode: 'size', sx: 0, sy: 0, ox: 0, oy: 0, moved: true, d0 } }
      return
    }
    g.current = { mode: 'pinch', id: it.id, sx: 0, sy: 0, ox: it.x, oy: it.y, moved: true, os: it.s, or: it.r, d0: Math.hypot(a[0] - b[0], a[1] - b[1]), a0: Math.atan2(b[1] - a[1], b[0] - a[0]) }
  }
  const down = (e: React.PointerEvent, G: G) => { e.stopPropagation(); if (e.button > 0) return; capture(e); if (pts.current.size === 2) startPinch(); else if (pts.current.size === 1) g.current = G }
  const onItemDown = useCallback((e: React.PointerEvent, id: string) => {
    const it = shown(id)!
    P.current.setSel(id); down(e, { mode: 'item', id, sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, moved: false })
  }, [])
  const onKeyItem = useCallback((e: React.KeyboardEvent, id: string) => P.current.onKeyItem(e, id), [])
  const grip = (e: React.PointerEvent) => { const i = cur!; const [x, y] = toScene(e.clientX, e.clientY), dx = x - i.x * W, dy = y - i.y * H; down(e, { mode: 'grip', id: i.id, sx: 0, sy: 0, ox: 0, oy: 0, moved: true, os: i.s, or: i.r, d0: Math.hypot(dx, dy), a0: Math.atan2(dy, dx) }) }
  const bgDown = (e: React.PointerEvent) => {
    if (e.button > 0) return
    const [x, y] = toScene(e.clientX, e.clientY), b = B.current, s = P.current.scene
    if (b && P.current.onText && focus === 'text' && x > b.x - 30 && x < b.x + b.w + 30 && y > b.y - 20 && y < b.y + b.h + 20) return down(e, { mode: 'text', sx: e.clientX, sy: e.clientY, ox: s.text.x, oy: s.text.y, moved: false })
    if (P.current.part && P.current.onAdj && s.mode !== 'tree') { const f = partFrame(s.man, P.current.part, W, H); if (Math.hypot(x - f.x, y - f.y) < Math.max(f.r * 1.08, 26 / C.current.z)) return down(e, { mode: 'part', sx: e.clientX, sy: e.clientY, ox: 0, oy: 0, moved: false, adj: f.a, unit: f.unit, tilt: (f.tilt * Math.PI) / 180 }) }
    if (s.mode !== 'tree') { const mb = manBox(s.man), lx = (x - s.man.x * W) / s.man.s, ly = (y - s.man.y * H) / s.man.s; if (Math.abs(lx) < mb.w * 0.92 && ly < 30 && ly > mb.top - 60) return down(e, { mode: 'subject', sx: e.clientX, sy: e.clientY, ox: s.man.x, oy: s.man.y, moved: false }) }
    if (s.mode !== 'man' && (onTree(s.tree, x / W, y / H) || (Math.abs(x - s.tree.x * W) < 120 * s.tree.s && Math.abs(y - s.tree.y * H + 50) < 80))) return down(e, { mode: 'tree', sx: e.clientX, sy: e.clientY, ox: s.tree.x, oy: s.tree.y, moved: false })
    down(e, { mode: 'pan', sx: e.clientX, sy: e.clientY, ox: 0, oy: 0, moved: false })
  }
  const move = (e: React.PointerEvent) => {
    if (P.current.onPointer) { const [x, y] = toScene(e.clientX, e.clientY); P.current.onPointer(x / W, y / H) }
    if (!pts.current.has(e.pointerId)) return
    pts.current.set(e.pointerId, [e.clientX, e.clientY])
    const q = g.current; if (!q) return
    const z = C.current.z, dx = e.clientX - q.sx, dy = e.clientY - q.sy
    if (!q.moved && Math.hypot(dx, dy) < (q.mode === 'subject' || q.mode === 'tree' ? 10 : 5)) return
    // an empty patch of snow, or a subject that cannot be moved, turns the scene like a wheel
    if (q.mode === 'pan' || (q.mode === 'tree' && !P.current.onTreeMove) || (q.mode === 'subject' && !P.current.onSubject && !P.current.part)) { if (!P.current.onSpin) { q.moved = true; return } if (!q.moved) { q.moved = true; q.ox = e.clientX; P.current.onSpin(0, 'start') } P.current.onSpin(e.clientX - q.ox, 'move'); q.ox = e.clientX; q.spin = true; return }
    q.moved = true
    if (q.mode === 'item') {
      setDrag(q.id!)
      let x = q.ox * W + dx / z, y = q.oy * H + dy / z
      if (P.current.showSlots) for (const [sx, sy] of slotPts(P.current.scene.tree)) { const px = sx * W, py = sy * H; if (Math.hypot(px - x, py - y) < 26) { x = px; y = py; break } }
      P.current.onItem(q.id!, { x: Math.min(1.02, Math.max(-0.02, x / W)), y: Math.min(0.97, Math.max(0.03, y / H)) }, false)
    } else if (q.mode === 'grip') {
      const it = shown(q.id); if (!it) return
      const [x, y] = toScene(e.clientX, e.clientY), ax = x - it.x * W, ay = y - it.y * H
      let rr = q.or! + ((Math.atan2(ay, ax) - q.a0!) * 180) / Math.PI; rr = ((rr + 540) % 360) - 180; if (Math.abs(rr) < 4) rr = 0
      P.current.onItem(q.id!, { s: Math.min(3, Math.max(0.25, (q.os! * Math.hypot(ax, ay)) / Math.max(20, q.d0!))), r: rr }, false)
    } else if (q.mode === 'pinch' && pts.current.size >= 2) {
      const [a, b] = [...pts.current.values()], rr = q.or! + ((Math.atan2(b[1] - a[1], b[0] - a[0]) - q.a0!) * 180) / Math.PI
      P.current.onItem(q.id!, { s: Math.min(3, Math.max(0.25, (q.os! * Math.hypot(a[0] - b[0], a[1] - b[1])) / Math.max(20, q.d0!))), r: ((rr + 540) % 360) - 180 }, false)
    } else if (q.mode === 'part' && P.current.part) {
      const u = z * q.unit!, X = dx / u, Y = dy / u, c = Math.cos(-q.tilt!), n = Math.sin(-q.tilt!), lim = (v: number) => Math.round(Math.min(90, Math.max(-90, v)) * 10) / 10
      let ax = lim(q.adj![0] + X * c - Y * n), ay = lim(q.adj![1] + X * n + Y * c); if (Math.hypot(ax, ay) < 5) ax = ay = 0
      P.current.onAdj?.(P.current.part, [ax, ay, q.adj![2], q.adj![3]])
    } else if (q.mode === 'partgrip' && P.current.part) {
      let k: number, turn: number
      if (q.sx === 1) { if (pts.current.size < 2) return; const [a, b] = [...pts.current.values()]; k = Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(20, q.d0!); turn = Math.atan2(b[1] - a[1], b[0] - a[0]) - q.a0! } else { const [x, y] = toScene(e.clientX, e.clientY); k = Math.hypot(x - q.ox, y - q.oy) / Math.max(10, q.d0!); turn = Math.atan2(y - q.oy, x - q.ox) - q.a0! }
      let r = ((q.adj![3] + (turn * 180) / Math.PI + 540) % 360) - 180; if (Math.abs(r) < 4) r = 0
      P.current.onAdj?.(P.current.part, [q.adj![0], q.adj![1], Math.min(1.9, Math.max(0.5, q.adj![2] * k)), Math.round(r)])
    } else if (q.mode === 'size' && pts.current.size >= 2) { const [a, b] = [...pts.current.values()]; P.current.onSize?.(Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(20, q.d0!), false)
    } else if (q.mode === 'subject') { if (P.current.part) return; let x = q.ox + dx / z / W; if (P.current.scene.mode === 'man' && Math.abs(x - 0.5) < 0.014) x = 0.5; P.current.onSubject?.(Math.min(0.86, Math.max(0.14, x)), Math.min(0.9, Math.max(0.6, q.oy + dy / z / H)))
    } else if (q.mode === 'tree') { let x = q.ox + dx / z / W; if (P.current.scene.mode === 'tree' && Math.abs(x - 0.5) < 0.014) x = 0.5; P.current.onTreeMove?.(Math.min(0.86, Math.max(0.14, x)), Math.min(0.93, Math.max(0.62, q.oy + dy / z / H))) }
    else if (q.mode === 'text') P.current.onText?.(Math.min(1, Math.max(0, q.ox + dx / z / W)), Math.min(0.95, Math.max(0, q.oy + dy / z / H)))
  }
  const up = (e: React.PointerEvent) => {
    if (!pts.current.delete(e.pointerId)) return
    const q = g.current; if (!q || pts.current.size > 0) return
    g.current = null; setDrag(null)
    if (q.spin) return P.current.onSpin?.(0, 'end')
    if (q.id && q.moved) { const it = shown(q.id); if (it) P.current.onItem(q.id, { x: it.x, y: it.y, s: it.s, r: it.r }, true); if (q.mode === 'item') puff(e.clientX, e.clientY, 7) }
    if (!q.moved && q.mode === 'tree') { P.current.setSel(null); P.current.onSide?.('tree') }
    if (!q.moved && (q.mode === 'pan' || q.mode === 'subject' || q.mode === 'part')) {
      P.current.setSel(null)
      if (q.mode !== 'pan' && P.current.onPart) {
        // Tapping the snowman opens the matching drawer
        const s = P.current.scene, mb = manBox(s.man), [x, y] = toScene(e.clientX, e.clientY), lx = (x - s.man.x * W) / s.man.s, ly = (y - s.man.y * H) / s.man.s, hd = ly - mb.headY
        const part = depthOf(s.man.a) < 0.2 && ly < mb.neckY ? 'hat' : Math.abs(lx) > mb.headR * 1.25 && ly < mb.neckY * 0.35 && ly > mb.headY - 80 ? (lx < 0 ? 'hold' : 'arms') : hd < -mb.headR * 0.45 ? 'hat' : hd < mb.headR * 0.12 ? 'eyes' : hd < mb.headR * 0.3 && lx > 0 ? 'nose' : hd < mb.headR * 0.72 ? 'mouth' : ly < mb.neckY + 70 ? 'scarf' : ly < mb.baseY ? 'outfit' : ly > -70 ? 'feet' : 'body'
        P.current.onSide?.('man'); puff(e.clientX, e.clientY, 10); P.current.onPart(part)
      }
    }
  }
  const crewN = p.crew?.pals.length ?? 0, mine = !!p.crew && focus !== 'crew' && !TREE_FOCUS.has(focus)
  const busy = drag !== null || g.current?.moved
  const gs = cur ? Math.max(cur.s * base(cur.k) * 92, cur.s * base(cur.k) * 50 + 34 / cam.z) : 0, ga = cur ? ((cur.r + 45) * Math.PI) / 180 : 0
  const orn = (still: boolean) => (i: Item) => <Orn still={still} key={i.id} i={i} sel={i.id === sel} name={p.nameOf(i.k)} tag={p.tagOf?.(i.id)} onDown={onItemDown} onKey={onKeyItem} />
  const partGrip = (e: React.PointerEvent) => { const [x, y] = toScene(e.clientX, e.clientY); down(e, { mode: 'partgrip', sx: 0, sy: 0, ox: pf!.x, oy: pf!.y, moved: true, adj: pf!.a, d0: Math.hypot(x - pf!.x, y - pf!.y), a0: Math.atan2(y - pf!.y, x - pf!.x) }) }
  const pg = pf ? Math.max(pf.r * 1.08, 30 / cam.z) : 0
  return (
    <div className={'stage' + (r.frame ? ' framed' : '')} ref={box} onPointerDown={bgDown} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div className="clip"><div className={'world' + (busy ? ' busy' : '')} style={{ width: W, height: H, transform: `translate(${cam.tx}px,${cam.ty}px) scale(${cam.z})` }}>
        <img className="bg" key={scene.bg} src={asset(`bg/${scene.bg}.webp`)} alt="" draggable={false} />
        {L.treeBack.map(orn(true))}
        {hasTree ? <div className="subject" role="img" aria-label={p.nameOf('classic')} style={{ transform: `translate(${scene.tree.x * W}px,${scene.tree.y * H}px) scale(${scene.tree.s})` }}><Raw html={treeArt} cls="squish" key={squishT} /><Raw html={sparkle} /></div> : null}
        {L.treeFront.map(orn(false))}
        {p.crew?.pals.filter(q => q.id !== p.crew!.me && q.man.y <= scene.man.y).map(q => <Friend key={q.id} p={q} n={crewN} hue={p.crew!.hue(q.id)} away={p.crew!.away} />)}
        {L.manBack.map(orn(true))}
        {hasMan ? <div className="subject" role="img" aria-label={p.subjectLabel} style={{ transform: `translate(${scene.man.x * W}px,${scene.man.y * H}px) scale(${scene.man.s})` }}><Raw html={manArt} cls="squish" key={squish} /></div> : null}
        {L.manFront.map(orn(false))}
        {p.crew ? p.crew.pals.filter(q => q.id === p.crew!.me).map(q => <NameTag key={q.id} p={q} n={crewN} hue={p.crew!.hue(q.id)} />) : null}
        {p.crew?.pals.filter(q => q.id !== p.crew!.me && q.man.y > scene.man.y).map(q => <Friend key={q.id} p={q} n={crewN} dim={mine} hue={p.crew!.hue(q.id)} away={p.crew!.away} />)}
        {p.showSlots && drag ? <svg className="txt" viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{slotPts(scene.tree).map(([x, y], i) => <circle key={i} className="slot" cx={x * W} cy={y * H} r="13" />)}</svg> : null}
        {L.free.map(orn(false))}
        {block && r.frame ? <div className={focus === 'text' && p.onText ? 'grab' : ''}><TextLayer lines={block.lines} z={cam.z} /></div> : null}
        {focus === 'text' && block && p.onText ? <div className="tbox" style={{ left: block.x - 24, top: block.y - 6, width: block.w + 48, height: block.h + 12 }} /> : null}
        {r.frame ? <div className="mask" /> : null}
        {focus === 'text' ? <div className="safe" style={{ top: SAFE.top, bottom: SAFE.bottom }} /> : null}
        {cur && !r.frame ? <button className="grip" aria-hidden="true" tabIndex={-1} onPointerDown={grip} style={{ transform: `translate(${cur.x * W + Math.cos(ga) * gs}px,${cur.y * H + Math.sin(ga) * gs}px) scale(${1 / cam.z})` }}><svg viewBox="0 0 24 24" className="ico"><path d="M19 12a7 7 0 1 1-2.200-5.100M19.500 4v4.500H15" /></svg></button> : null}
        {pf && !r.frame && p.onAdj ? <><svg className="txt" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true"><circle className="ring" cx={pf.x} cy={pf.y} r={pg} strokeWidth={2.4 / cam.z} strokeDasharray={`${7 / cam.z} ${7 / cam.z}`} /></svg><button className="grip" aria-hidden="true" tabIndex={-1} onPointerDown={partGrip} style={{ transform: `translate(${pf.x + pg * 0.74}px,${pf.y + pg * 0.74}px) scale(${1 / cam.z})` }}><svg viewBox="0 0 24 24" className="ico"><path d="M19 12a7 7 0 1 1-2.200-5.100M19.500 4v4.500H15" /></svg></button></> : null}
        {p.children}
      </div></div>
      <Snow amount={scene.bg === 'room' ? 'none' : (scene.snow as 'light')} ledge={p.ledge ?? 0} />
    </div>
  )
}
