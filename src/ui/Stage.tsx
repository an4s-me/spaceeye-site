import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { H, SAFE, W, type Item, type Scene } from '../../shared/scene'
import type { Adj } from '../../shared/ids'
import type { Nudge } from '../../shared/scene'
import { manBox } from '../art/body'
import { useLate, useThree } from '../three/load'
import { ballRing, FACE, pull, putAt } from '../three/move'
import { skyYear } from '../art/fire'
import { Fire } from './Fire'
import { Man3 } from './Man3'
import { edge, SHAPE, tree, twinkles } from '../art/tree'
import { base } from '../art/items'
import { crewRect, itemBody, layers, nameAt, onTree, plateW, see, slotPts, treeAt } from '../art/scene'
import type { Pal } from '../art/scene'
import { asset } from '../export'
import { drawText, layout, loadFonts, within, type Placed } from '../text'
import { Snow, puff } from './Snow'

export type Rect = { x: number; y: number; w: number; h: number }
export type Cam = { z: number; tx: number; ty: number }
/** Screen pixels kept free for the controls that float over the picture. */
export type Pad = { t: number; r: number; b: number; l: number }
const NOPAD: Pad = { t: 0, r: 0, b: 0, l: 0 }
/** Fit a scene rect in the viewport without ever exposing the edge of the painted backdrop. It is painted from -260 to 1340; very wide or very low views borrow its mirror image on either side. */
export const fit = (r: Rect, vw: number, vh: number, frame = false, p: Pad = NOPAD): Cam => {
  const iw = Math.max(80, vw - p.l - p.r), ih = Math.max(80, vh - p.t - p.b)
  let z = Math.min(iw / r.w, ih / r.h)
  if (!frame) z = Math.max(z, vw / 4760, vh / H)
  const more = z < vw / 1600 ? 1590 : 0
  let tx = p.l + iw / 2 - (r.x + r.w / 2) * z, ty = p.t + ih / 2 - (r.y + r.h / 2) * z
  if (!frame) { tx = Math.min((260 + more) * z, Math.max(vw - (1340 + more) * z, tx)); ty = Math.min(0, Math.max(vh - H * z, ty)) }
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
const Friend = memo(({ p, hue, away, n, dim, z, bg }: { p: Pal; hue: string; away: string; n: number; dim?: boolean; z: number; bg: string }) => {
  const mod = useThree(), L3 = useMemo(() => (mod ? new mod.Living(undefined, 0.6) : null), [mod]); useEffect(() => () => L3?.free(), [L3])
  const L = useMemo(() => layers({ mode: 'man', man: p.man, items: p.pins } as Scene), [p.man, p.pins]), orn = (i: Item) => <Orn key={i.id} still i={i} sel={false} name="" onDown={() => undefined} onKey={() => undefined} />
  return <div className={'pal' + (p.online ? '' : ' off') + (dim ? ' dim' : '')} data-pal={p.id} data-worn={[p.man.hat, p.man.outfit, p.man.scarf, p.man.off.length].join()}>{L.manBack.map(orn)}{L3 ? <Man3 m={p.man} L={L3} mod={mod!} z={z} bg={bg} fps={24} label={p.name} /> : null}{L.manFront.map(orn)}<NameTag p={p} hue={hue} n={n} z={z} note={p.online ? '' : away} /></div>
})
/** The card in the snow at someone's feet. Its words stay readable however far the camera is, and never leave the card. */
const NameTag = ({ p, hue, n, note, z, me }: { p: Pal; hue: string; n: number; note?: string; z: number; me?: boolean }) => { const [x, y] = nameAt(p.man), f = Math.min(44, Math.max(29, 12.5 / z)); return <span className={'nametag' + (me ? ' me' : '') + (note ? ' away' : '')} style={{ transform: `translate(${x}px,${y}px) translate(-50%,-50%)`, fontSize: f, maxWidth: plateW(n), ['--hue' as string]: hue }}><b dir="auto">{p.name}</b>{note ? <small>{note}</small> : null}</span> }

/** Item art for the layer list. */
export type StageApi = { toScene: (x: number, y: number) => [number, number]; inside: (x: number, y: number) => boolean; /** a small jump for joy */ hop?: () => void }
type Props = {
  scene: Scene; focus: string; /** everyone in the room, me included, already on their spots */ crew?: { pals: Pal[]; me: string; hue: (id: string) => string; away: string }; sel: string | null; setSel: (id: string | null) => void
  onItem: (id: string, p: Partial<Item>, final: boolean) => void; onSubject?: (x: number, y: number) => void; onText?: (x: number, y: number) => void
  onPart?: (part: string) => void; /** a piece (or a ball) was taken by hand */ onGrab?: (k: Adj | `ball${number}` | null) => void; ball?: number | null; onBall?: (i: number, k: number, start: boolean) => void; onSide?: (s: 'man' | 'tree') => void; onTreeMove?: (x: number, y: number) => void; part?: Adj | null; spinning?: boolean; onSpin?: (dx: number, phase: 'start' | 'move' | 'end') => void; onAdj?: (p: Adj, v: Nudge) => void; onSize?: (k: number, start: boolean) => void; onKeyItem: (e: React.KeyboardEvent, id: string) => void; nameOf: (k: string) => string; tagOf?: (id: string) => string | undefined
  api?: React.MutableRefObject<StageApi | null>; onPointer?: (x: number, y: number) => void; ledge?: number; children?: ReactNode; showSlots?: boolean; subjectLabel: string; treeLabel: string; /** said while the snowman himself is still downloading, and when he did not come */ waiting: [string, string]; pad?: Pad
}
/** Which piece of the world each wardrobe tab looks at. */
const TREE_FOCUS = new Set(['shape', 'orn', 'garland', 'lights', 'topper', 'stand', 'tprops'])
export const focusRect = (s: Scene, focus: string, pals: Pal[] = []): Rect & { frame?: boolean } => {
  if (focus === 'crew') return crewRect(s.tree, pals.length ? pals.map(p => p.man) : [s.man])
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
  if (focus === 'hat') { const up = Math.max(hr * 2.7, hy - y - b.top * k + hr * 0.2); return { x: x - up * 0.74, y: hy - up, w: up * 1.48, h: up + hr * 1.4 } }
  if (focus === 'scarf') return { x: x - hr * 2.4, y: y + b.neckY * k - hr * 1.7, w: hr * 4.8, h: hr * 4.3 }
  if (focus === 'feet') return { x: x - b.w * k * 0.9, y: y - 330 * k, w: b.w * k * 1.8, h: 430 * k }
  if (focus === 'outfit') return { x: x - b.w * k - 20, y: hy - hr * 1.75, w: b.w * k * 2 + 40, h: y - hy + hr * 1.75 + 60 * k }
  if (focus === 'props') return { x: 0, y: 660, w: W, h: 1020 }
  const tall = Math.max(560 * k, -b.top * k)
  return { x: x - b.w * k - 40, y: y - tall - 30, w: b.w * k * 2 + 80, h: tall + 130 }
}

type G = { mode: 'item' | 'grip' | 'subject' | 'tree' | 'text' | 'pinch' | 'pan' | 'part' | 'partgrip' | 'ballgrip' | 'size'; id?: string; sx: number; sy: number; ox: number; oy: number; moved: boolean; os?: number; or?: number; d0?: number; a0?: number; adj?: Nudge; piece?: Adj; from?: [number, number]; ball?: number; what?: string | null; spin?: boolean }
export const Stage = (p: Props) => {
  const { scene, focus, sel } = p
  const box = useRef<HTMLDivElement>(null), [vp, setVp] = useState<[number, number]>([0, 0]), [drag, setDrag] = useState<string | null>(null)
  const pts = useRef(new Map<number, [number, number]>()), g = useRef<G | null>(null), P = useRef(p); P.current = p
  useLayoutEffect(() => {
    const el = box.current!, f = () => setVp([el.clientWidth, el.clientHeight])
    f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect()
  }, [])
  const r = focusRect(scene, focus, p.crew?.pals); if (p.crew && focus !== 'crew' && !TREE_FOCUS.has(focus)) r.h += 90 * scene.man.s
  const cam = fit(r, vp[0] || 1, vp[1] || 1, r.frame, r.frame ? undefined : p.pad), C = useRef(cam); C.current = cam
  const toScene = useCallback((x: number, y: number): [number, number] => { const b = box.current!.getBoundingClientRect(); return [(x - b.left - C.current.tx) / C.current.z, (y - b.top - C.current.ty) / C.current.z] }, [])
  if (p.api) p.api.current = { toScene, inside: (x, y) => { const b = box.current?.getBoundingClientRect(); return !!b && x > b.left && x < b.right && y > b.top && y < b.bottom - 6 }, hop: () => Fig.current?.hop() }

  const hasMan = scene.mode !== 'tree', hasTree = scene.mode !== 'man', treeKey = hasTree ? JSON.stringify({ ...scene.tree, x: 0, y: 0, s: 1 }) : ''
  const mod = useThree(), L3 = useMemo(() => (mod && hasMan ? new mod.Living(() => bump(n => n + 1)) : null), [mod, hasMan]), [, bump] = useState(0), Fig = useRef(L3); Fig.current = L3; useEffect(() => () => L3?.free(), [L3])
  if (L3) L3.set(scene.man)
  const treeArt = useMemo(() => (hasTree ? tree(scene.tree) : ''), [treeKey])
  const sparkle = useMemo(() => (hasTree && !p.spinning ? twinkles(scene.tree) : ''), [hasTree, p.spinning, scene.tree.shape, scene.tree.lights, p.spinning ? 0 : scene.tree.a])
  const L = useMemo(() => layers(scene), [scene.items, scene.tree, scene.man, scene.mode])
  const squishT = scene.tree.shape + scene.tree.garland + scene.tree.stand + scene.tree.topper + scene.tree.lights
  const [fonts, setFonts] = useState(0)
  useEffect(() => { const f = () => setFonts(n => n + 1); document.fonts.addEventListener('loadingdone', f); return () => document.fonts.removeEventListener('loadingdone', f) }, [])
  const block = useMemo(() => layout(scene.text, scene.bg), [scene.text, scene.bg, fonts])
  const B = useRef(block); B.current = block
  const cur0 = sel ? scene.items.find(i => i.id === sel) : undefined, cur1 = cur0 ? see(cur0, scene) : undefined, cur = cur1 && cur1.z >= 0 ? cur1 : undefined
  const part = hasMan && !cur ? p.part ?? null : null, ball = hasMan && !cur && !part && p.ball !== null && p.ball !== undefined ? p.ball : null
  /** Ring round the piece in hand, in scene pixels. Dashed and faint when it is round the back. */
  const ringOf = (sc: Scene, k: Adj): { x: number; y: number; r: number; z: number } | null => { const m = sc.man, q = Fig.current?.rig && mod ? mod.pieceAt(Fig.current.rig, k, m.a) : null; return q && { x: m.x * W + q.x * m.s, y: m.y * H + q.y * m.s, r: Math.max(20 * m.s, q.r * m.s), z: q.z } }
  const bf = ball === null ? null : ballRing(scene.man, ball), pf = part ? ringOf(scene, part) : bf ? { x: scene.man.x * W + bf.x * scene.man.s, y: scene.man.y * H + bf.y * scene.man.s, r: bf.r * scene.man.s * 0.94, z: 1 } : null
  const local = (sc: Scene, x: number, y: number): [number, number] => [(x - sc.man.x * W) / sc.man.s, (y - sc.man.y * H) / sc.man.s]

  const capture = (e: React.PointerEvent) => { pts.current.set(e.pointerId, [e.clientX, e.clientY]); try { box.current!.setPointerCapture(e.pointerId) } catch { /* synthetic pointers */ } }
  const shown = (id?: string | null) => { const i = P.current.scene.items.find(q => q.id === id); return i && see(i, P.current.scene) }
  const startPinch = () => {
    const it0 = shown(g.current?.id ?? P.current.sel), it = it0 && it0.z >= 0 ? it0 : undefined /* never one that has gone round the back */, [a, b] = [...pts.current.values()]
    if (!a || !b) return
    if (g.current?.spin) P.current.onSpin?.(0, 'end')
    if (!it) {
      const q = P.current, d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), a0 = Math.atan2(b[1] - a[1], b[0] - a[0])
      if (q.part && q.onAdj) g.current = { mode: 'partgrip', id: undefined, sx: 1, sy: 0, ox: 0, oy: 0, moved: true, adj: q.scene.man.adj[q.part] ?? [0, 0, 1, 0, 0], d0, a0 }
      else if (q.ball !== null && q.ball !== undefined && q.onBall) { q.onBall(q.ball, 1, true); g.current = { mode: 'ballgrip', ball: q.ball, sx: 1, sy: 0, ox: 0, oy: 0, moved: true, d0 } } else if (q.onSize) { q.onSize(1, true); g.current = { mode: 'size', sx: 0, sy: 0, ox: 0, oy: 0, moved: true, d0 } }
      return
    }
    g.current = { mode: 'pinch', id: it.id, sx: 0, sy: 0, ox: it.x, oy: it.y, moved: true, os: it.s, or: it.r, d0: Math.hypot(a[0] - b[0], a[1] - b[1]), a0: Math.atan2(b[1] - a[1], b[0] - a[0]) }
  }
  const down = (e: React.PointerEvent, G: G) => { e.stopPropagation(); if (e.button > 0) return; capture(e); if (pts.current.size === 2) startPinch(); else if (pts.current.size === 1) g.current = G }
  const onItemDown = useCallback((e: React.PointerEvent, id: string) => {
    // a second finger that lands on a neighbour is still the second finger of what is being done
    const it = shown(id)!; if (!pts.current.size) P.current.setSel(id); down(e, { mode: 'item', id, sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, moved: false })
  }, [])
  const onKeyItem = useCallback((e: React.KeyboardEvent, id: string) => P.current.onKeyItem(e, id), [])
  const grip = (e: React.PointerEvent) => { const i = cur!; const [x, y] = toScene(e.clientX, e.clientY), dx = x - i.x * W, dy = y - i.y * H; down(e, { mode: 'grip', id: i.id, sx: 0, sy: 0, ox: 0, oy: 0, moved: true, os: i.s, or: i.r, d0: Math.hypot(dx, dy), a0: Math.atan2(dy, dx) }) }
  const bgDown = (e: React.PointerEvent) => {
    if (e.button > 0) return
    const [x, y] = toScene(e.clientX, e.clientY), b = B.current, s = P.current.scene
    if (b && P.current.onText && focus === 'text' && x > b.x - 30 && x < b.x + b.w + 30 && y > b.y - 20 && y < b.y + b.h + 20) { const [ox, oy] = within(s.text, s.bg, s.text.x, s.text.y); return down(e, { mode: 'text', sx: e.clientX, sy: e.clientY, ox, oy, moved: false }) }
    if (s.mode !== 'tree' && P.current.onAdj && mod && Fig.current?.rig) {
      const at = local(s, x, y), hit = mod.pick(Fig.current.rig, s.man, s.man.a, at[0], at[1]), hand = P.current.part, near = hand ? ringOf(s, hand) : null, grabbed = near && near.z > 0 && Math.hypot(x - near.x, y - near.y) < Math.max(near.r, 24 / C.current.z)
      // the piece already in hand wins, then whatever is under the finger
      const k = grabbed && (!hit || hit === 'head' || hit.startsWith('ball') || hit === hand || (hand === 'eyes' && hit.startsWith('eye'))) ? hand : hit && hit !== 'head' && !hit.startsWith('ball') ? (hit as Adj) : null
      if (k) return down(e, { mode: 'part', piece: k, sx: e.clientX, sy: e.clientY, ox: 0, oy: 0, moved: false, adj: s.man.adj[k] ?? [0, 0, 1, 0, 0], from: at, what: hit })
      if (hit) return down(e, { mode: 'subject', sx: e.clientX, sy: e.clientY, ox: s.man.x, oy: s.man.y, moved: false, what: hit, from: at })
    }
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
    if (q.mode === 'pan' || (q.mode === 'tree' && !P.current.onTreeMove) || (q.mode === 'subject' && !P.current.onSubject)) { if (!P.current.onSpin) { q.moved = true; return } if (!q.moved) { q.moved = true; q.ox = e.clientX; P.current.onSpin(0, 'start') } P.current.onSpin(e.clientX - q.ox, 'move'); q.ox = e.clientX; q.spin = true; return }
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
    } else if (q.mode === 'part' && q.piece) {
      if (P.current.part !== q.piece && !q.spin) { P.current.onGrab?.(q.piece) }
      const [x, y] = toScene(e.clientX, e.clientY), sc = P.current.scene; P.current.onAdj?.(q.piece, pull(q.piece, q.adj!, sc.man, sc.man.a, q.from!, local(sc, x, y)))
    } else if (q.mode === 'partgrip' && P.current.part) {
      let k: number, turn: number
      if (q.sx === 1) { if (pts.current.size < 2) return; const [a, b] = [...pts.current.values()]; k = Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(20, q.d0!); turn = Math.atan2(b[1] - a[1], b[0] - a[0]) - q.a0! } else { const [x, y] = toScene(e.clientX, e.clientY); k = Math.hypot(x - q.ox, y - q.oy) / Math.max(10, q.d0!); turn = Math.atan2(y - q.oy, x - q.ox) - q.a0! }
      let r = ((q.adj![3] + (turn * 180) / Math.PI + 540) % 360) - 180; if (Math.abs(r) < 4) r = 0
      P.current.onAdj?.(P.current.part, [q.adj![0], q.adj![1], Math.round(Math.min(3, Math.max(0.3, q.adj![2] * k)) * 100) / 100, Math.round(r), q.adj![4]])
    } else if (q.mode === 'ballgrip') { let k: number; if (q.sx === 1) { if (pts.current.size < 2) return; const [a, b] = [...pts.current.values()]; k = Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(20, q.d0!) } else { const [x, y] = toScene(e.clientX, e.clientY); k = Math.hypot(x - q.ox, y - q.oy) / Math.max(10, q.d0!) } P.current.onBall?.(q.ball!, k, false)
    } else if (q.mode === 'size' && pts.current.size >= 2) { const [a, b] = [...pts.current.values()]; P.current.onSize?.(Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.max(20, q.d0!), false)
    } else if (q.mode === 'subject') { let x = q.ox + dx / z / W; if (P.current.scene.mode === 'man' && Math.abs(x - 0.5) < 0.014) x = 0.5; P.current.onSubject?.(Math.min(0.86, Math.max(0.14, x)), Math.min(0.9, Math.max(0.6, q.oy + dy / z / H)))
    } else if (q.mode === 'tree') { let x = q.ox + dx / z / W; if (P.current.scene.mode === 'tree' && Math.abs(x - 0.5) < 0.014) x = 0.5; P.current.onTreeMove?.(Math.min(0.86, Math.max(0.14, x)), Math.min(0.93, Math.max(0.62, q.oy + dy / z / H))) }
    else if (q.mode === 'text') P.current.onText?.(...within(P.current.scene.text, P.current.scene.bg, q.ox + dx / z / W, q.oy + dy / z / H))
  }
  const up = (e: React.PointerEvent) => {
    if (!pts.current.delete(e.pointerId)) return
    const q = g.current; if (!q || pts.current.size > 0) return
    g.current = null; setDrag(null)
    if (q.spin) return P.current.onSpin?.(0, 'end')
    if (q.id && q.moved) { const it = shown(q.id); if (it) P.current.onItem(q.id, { x: it.x, y: it.y, s: it.s, r: it.r }, true); if (q.mode === 'item') puff(e.clientX, e.clientY, 7) }
    if (!q.moved && q.mode === 'tree') { P.current.setSel(null); P.current.onSide?.('tree') }
    if (!q.moved && q.mode === 'part' && q.piece) { P.current.setSel(null); P.current.onSide?.('man'); puff(e.clientX, e.clientY, 8); return P.current.onGrab?.(q.piece) }
    if (!q.moved && (q.mode === 'pan' || q.mode === 'subject')) {
      P.current.setSel(null); if (q.mode === 'pan') return
      const s = P.current.scene, hand = P.current.part, k = q.what ?? ''; P.current.onSide?.('man'); puff(e.clientX, e.clientY, 10); Fig.current?.hop()
      // With a face piece in hand, tapping the head sends it there, whichever side we are looking at
      if (k === 'head' && hand && FACE.has(hand) && P.current.onAdj) return P.current.onAdj(hand, putAt(hand, s.man.adj[hand] ?? [0, 0, 1, 0, 0], s.man, s.man.a, q.from!))
      if (k.startsWith('ball') && P.current.onGrab) return P.current.onGrab(k as `ball${number}`)
      P.current.onPart?.(k === 'head' ? 'eyes' : 'body')
    }
  }
  const late = useLate(), crewN = p.crew?.pals.length ?? 0, mine = !!p.crew && focus !== 'crew' && !TREE_FOCUS.has(focus)
  const busy = drag !== null || g.current?.moved
  const gs = cur ? Math.max(cur.s * base(cur.k) * 92, cur.s * base(cur.k) * 50 + 34 / cam.z, 48 / cam.z) : 0, hold = useRef<number | null>(null)
  const orn = (still: boolean) => (i: Item) => <Orn still={still} key={i.id} i={i} sel={i.id === sel} name={p.nameOf(i.k)} tag={p.tagOf?.(i.id)} onDown={onItemDown} onKey={onKeyItem} />
  const partGrip = (e: React.PointerEvent) => { const [x, y] = toScene(e.clientX, e.clientY); if (!part) p.onBall?.(ball!, 1, true); down(e, { mode: part ? 'partgrip' : 'ballgrip', sx: 0, sy: 0, ox: pf!.x, oy: pf!.y, moved: true, adj: part ? scene.man.adj[part] ?? [0, 0, 1, 0, 0] : undefined, ball: ball ?? undefined, d0: Math.hypot(x - pf!.x, y - pf!.y), a0: Math.atan2(y - pf!.y, x - pf!.x) }) }
  const pg = pf ? Math.max(pf.r * 1.12, 24 / cam.z) : 0
  /** the handle never sits on the piece itself, so the middle always means «move» */
  const pd = Math.max(pg * 1.047, 48 / cam.z)
  /** The turn-and-size handle goes to the first corner that is on screen and clear of the wheel and the buttons. */
  const corner = (x: number, y: number, r: number, turn: number) => {
    if (busy && hold.current !== null) return hold.current + turn
    const rtl = document.documentElement.dir === 'rtl', [vw, vh] = vp, bad = (a: number) => { const X = (x + Math.cos(a) * r) * cam.z + cam.tx, Y = (y + Math.sin(a) * r) * cam.z + cam.ty, side = rtl ? vw - X : X, other = rtl ? X : vw - X; return Math.max(0, 26 - X, X - vw + 26, 26 - Y, Y - vh + 30) * 3 + (side < 80 && Y > vh - 250 ? 60 : 0) + (other < 50 && Y > vh * 0.3 ? 40 : 0) + (Y > vh - 88 && Math.abs(X - vw / 2) < 128 ? 80 : 0) }
    const a = [45, -45, 135, -135, 0, -90, 180, 90].map(d => ((d + (turn * 180) / Math.PI) * Math.PI) / 180), best = a.reduce((m, q) => (bad(q) < bad(m) - 0.5 ? q : m), a[0]); hold.current = best - turn; return best
  }
  // The ring says what is in hand, then steps back so the face stays clear; any touch brings it round again
  const [rest, setRest] = useState(false), nap = useRef(0), wake = useCallback(() => { setRest(false); clearTimeout(nap.current); nap.current = window.setTimeout(() => setRest(true), 2600) }, []); useEffect(() => { wake(); return () => clearTimeout(nap.current) }, [part, ball, wake])
  const ga = cur ? corner(cur.x * W, cur.y * H, gs, (cur.r * Math.PI) / 180) : 0, pa = pf ? corner(pf.x, pf.y, pd, 0) : 0
  return (
    <div className={'stage' + (r.frame ? ' framed' : '')} ref={box} onPointerDownCapture={wake} onPointerMoveCapture={wake} onPointerDown={bgDown} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div className="clip"><div className={'world' + (busy ? ' busy' : '')} style={{ width: W, height: H, transform: `translate(${cam.tx}px,${cam.ty}px) scale(${cam.z})` }}>
        <img className="bg" key={scene.bg} src={asset(`bg/${scene.bg}.webp`)} alt="" draggable={false} />{!r.frame && vp[0] / cam.z > 1601 ? ['l', 'r'].map(k => <img key={scene.bg + k} className={'bg ' + k} src={asset(`bg/${scene.bg}.webp`)} alt="" draggable={false} />) : null}
        {scene.bg === 'eve' ? <Fire z={cam.z} side={vp[0] / cam.z > 1601} year={skyYear(p.crew ? p.crew.pals.map(q => q.man) : hasMan ? [scene.man] : [], scene.items)} /> : null}
        {L.behind.map(orn(false))}
        {L.treeBack.map(orn(true))}
        {hasTree ? <div className="subject" role="img" aria-label={`${p.treeLabel}: ${p.nameOf(scene.tree.shape)}`} style={{ transform: `translate(${scene.tree.x * W}px,${scene.tree.y * H}px) scale(${scene.tree.s})` }}><Raw html={treeArt} cls="squish" key={squishT} /><Raw html={sparkle} /></div> : null}
        {L.treeFront.map(orn(false))}
        {p.crew?.pals.filter(q => q.id !== p.crew!.me && q.man.y <= scene.man.y).map(q => <Friend key={q.id} p={q} z={cam.z} bg={scene.bg} n={crewN} hue={p.crew!.hue(q.id)} away={p.crew!.away} />)}
        {L.manBack.map(orn(true))}
        {p.crew ? <svg className="txt mering" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true"><ellipse cx={scene.man.x * W} cy={scene.man.y * H - 6} rx={250 * scene.man.s} ry={62 * scene.man.s} style={{ stroke: p.crew.hue(p.crew.me), fill: p.crew.hue(p.crew.me) }} /></svg> : null}
        {L3 ? <Man3 m={scene.man} L={L3} mod={mod!} z={cam.z} bg={scene.bg} label={p.subjectLabel} /> : null}
        {L.manFront.map(orn(false))}
        {p.crew ? p.crew.pals.filter(q => q.id === p.crew!.me).map(q => <NameTag key={q.id} me p={q} n={crewN} z={cam.z} hue={p.crew!.hue(q.id)} />) : null}
        {p.crew?.pals.filter(q => q.id !== p.crew!.me && q.man.y > scene.man.y).map(q => <Friend key={q.id} p={q} z={cam.z} bg={scene.bg} n={crewN} dim={mine} hue={p.crew!.hue(q.id)} away={p.crew!.away} />)}
        {p.showSlots && drag ? <svg className="txt" viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{slotPts(scene.tree).map(([x, y], i) => <circle key={i} className="slot" cx={x * W} cy={y * H} r="13" />)}</svg> : null}
        {L.free.map(orn(false))}
        {block && r.frame ? <div className={focus === 'text' && p.onText ? 'grab' : ''}><TextLayer lines={block.lines} z={cam.z} /></div> : null}
        {focus === 'text' && block && p.onText ? <div className="tbox" style={{ left: block.x - 24, top: block.y - 6, width: block.w + 48, height: block.h + 12 }} /> : null}
        {r.frame ? <div className="mask" /> : null}
        {focus === 'text' ? <div className="safe" style={{ top: SAFE.top, bottom: SAFE.bottom }} /> : null}
        {cur && !r.frame ? <button className="grip" aria-hidden="true" tabIndex={-1} onPointerDown={grip} style={{ transform: `translate(${cur.x * W + Math.cos(ga) * gs}px,${cur.y * H + Math.sin(ga) * gs}px) scale(${1 / cam.z})` }}><svg viewBox="0 0 24 24" className="ico"><path d="M19 12a7 7 0 1 1-2.200-5.100M19.500 4v4.500H15" /></svg></button> : null}
        {pf && !r.frame && p.onAdj ? <><svg className="txt" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true"><circle className={'ring' + (pf.z < 0 ? ' behind' : '') + (rest && !busy ? ' rest' : '')} cx={pf.x} cy={pf.y} r={pg} strokeWidth={2.4 / cam.z} strokeDasharray={`${7 / cam.z} ${7 / cam.z}`} /></svg><button className={'grip' + (rest && !busy ? ' rest' : '')} aria-hidden="true" tabIndex={-1} onPointerDown={partGrip} style={{ transform: `translate(${pf.x + Math.cos(pa) * pd}px,${pf.y + Math.sin(pa) * pd}px) scale(${1 / cam.z})` }}><svg viewBox="0 0 24 24" className="ico"><path d="M19 12a7 7 0 1 1-2.200-5.100M19.500 4v4.500H15" /></svg></button></> : null}
        {p.children}
      </div></div>
      {hasMan && !mod && late ? <button className={'late ' + late} role="status" disabled={late === 'late'} onPointerDown={e => e.stopPropagation()} onClick={() => location.reload()}>{late === 'late' ? p.waiting[0] : p.waiting[1]}</button> : null}
      <Snow amount={scene.bg === 'room' ? 'none' : (scene.snow as 'light')} ledge={p.ledge ?? 0} />
    </div>
  )
}
