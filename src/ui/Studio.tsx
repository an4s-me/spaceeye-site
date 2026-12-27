import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as I from '../../shared/ids'
import { cleanScene, LIMITS, W, H, type Item, type Man, type Nudge, type Scene, type Tree } from '../../shared/scene'
import { DYEABLE } from '../art/items'
import { angleOf, follow, followMan, pin, ring, see } from '../art/scene'
import { wrapDeg } from '../art/spin'
import { ballsOf, bodySpots } from '../art/body'
import { freeBuild } from '../three/move'
import { BG_INK } from '../art/sky'
import { asset } from '../export'
import { GREET, nm, T, type Key, type Lang } from '../i18n'
import { keepPhoto, loadPicture } from '../photos'
import { dressAs, fromQuiz, newId, moodsFor, quizFor, starter, surprise, type Mode } from '../presets'
import type { Ctl } from '../store'
import { Crop } from './Crop'
import { hop, Layers } from './Layers'
import { Sizer } from './Sizer'
import { Spin, type SpinApi } from './Spin'
import { Dyes, GroupIco, HeadArt, Ico, ItemArt, ManArt, PartArt, Sheet, TreeArt } from './bits'
import { Pull, type Tall } from './Pull'
import { Stage, type StageApi } from './Stage'
import { calm, puff } from './Snow'

type Tab = string
/** Six sections that always fit side by side; what each one holds sits in a second, short row. */
type Group = { id: string; tabs: Tab[] }
const MAN_BAR: Group[] = [{ id: 'mood', tabs: ['mood'] }, { id: 'form', tabs: ['body', 'arms'] }, { id: 'face', tabs: ['eyes', 'mouth', 'nose', 'cheeks'] }, { id: 'wear', tabs: ['hat', 'outfit', 'scarf', 'glasses', 'feet', 'extra'] }, { id: 'deco', tabs: ['pins', 'hold', 'props'] }, { id: 'card', tabs: ['bg', 'text'] }]
const TREE_BAR: Group[] = [{ id: 'mood', tabs: ['mood'] }, { id: 'fir', tabs: ['shape', 'stand'] }, { id: 'hang', tabs: ['orn', 'garland', 'topper'] }, { id: 'glow', tabs: ['lights'] }, { id: 'under', tabs: ['tprops'] }, { id: 'card', tabs: ['bg', 'text'] }]
/** In a room the backdrop, the greeting and whole designs belong to the host, so those sections stay out of the wardrobe. */
const HOSTS = ['mood', 'props', 'bg', 'text']
const barOf = (half: 'man' | 'tree', shared: boolean): Group[] => { const l = half === 'man' ? MAN_BAR : TREE_BAR; return shared ? l.map(g => ({ ...g, tabs: g.tabs.filter(t => !HOSTS.includes(t)) })).filter(g => g.tabs.length) : l }
const PART: Record<string, readonly string[]> = { body: I.BODIES, eyes: I.EYES, mouth: I.MOUTHS, nose: I.NOSES, hat: I.HATS, scarf: I.SCARVES, glasses: I.GLASSES, arms: I.ARMS, buttons: I.BUTTONS, extra: I.EXTRAS, ears: I.EARS, outfit: I.OUTFITS, feet: I.FEET, cheeks: I.CHEEKS, hands: I.HANDS, shape: I.TREES, garland: I.GARLANDS, lights: I.LIGHTS, topper: I.TOPPERS, stand: I.STANDS }
/** The piece each drawer works on, and the drawer each piece belongs to. */
const HAND: Record<Tab, I.Adj> = { eyes: 'eyes', mouth: 'mouth', nose: 'nose', hat: 'hat', glasses: 'glasses', hold: 'hold', scarf: 'scarf', feet: 'feet', extra: 'extra', cheeks: 'cheeks' }
const HOME: Record<I.Adj, Tab> = { eyes: 'eyes', eyeL: 'eyes', eyeR: 'eyes', mouth: 'mouth', nose: 'nose', cheeks: 'cheeks', glasses: 'glasses', hat: 'hat', ears: 'hat', scarf: 'scarf', armL: 'arms', armR: 'arms', hold: 'hold', buttons: 'extra', extra: 'extra', feet: 'feet' }
const PROPS_MAN = [...I.PROPS, 'skateboard', 'boba', 'disco', 'polaroid', 'butterfly', 'football', 'balloon', 'coffee', 'laptop', 'camera', 'flowers', 'oud', 'broom', 'cane', 'jingles', 'star', 'flake', 'holly', 'heart', 'candle'] as string[]
const PROPS_TREE = [...I.PROPS, 'skateboard', 'oud', 'football', 'drum', 'horse', 'laptop', 'flowers', 'balloon', 'coffee', 'istikan'] as string[]
const GROUND = new Set<string>(I.PROPS)

type Props = {
  mode: Mode; ctl: Ctl; lang: Lang; top: ReactNode; side?: ReactNode; startTab?: Tab; toast: (s: string) => void
  bring?: () => void; tagOf?: (id: string) => string | undefined; onPointer?: (x: number, y: number) => void; children?: ReactNode; shared?: boolean; /** where a shared tree is looked at from: private to this viewer */ onTurn?: (a: number) => void; crew?: Parameters<typeof Stage>[0]['crew']; crewPanel?: ReactNode; /** the row of members under the bar */ strip2?: ReactNode; /** bump to bring everyone back into view */ gather?: number
}
export const Studio = ({ mode, ctl, lang, top, side, startTab, toast, bring, tagOf, onPointer, children, shared, onTurn, crew, crewPanel, strip2, gather }: Props) => {
  const [half, setHalf] = useState<'man' | 'tree'>(mode === 'tree' ? 'tree' : 'man'), bar = barOf(half, !!shared), tabs = bar.flatMap(g => g.tabs)
  const t = T(lang), n = useCallback((k: string) => nm(lang, k), [lang])
  // Turning is shown live and stored once, when the wheel comes to rest. In a room everyone walks round the shared tree on their own.
  const [spin, setSpin] = useState<{ w: 'man' | 'tree'; a: number } | null>(null), [own, setOwn] = useState(0), who = mode === 'both' ? half : mode === 'tree' ? 'tree' : 'man', solo2 = !!shared, wheel = useRef<SpinApi | null>(null)
  const raw = ctl.scene, manA = spin?.w === 'man' ? spin.a : raw.man.a, treeA = spin?.w === 'tree' ? spin.a : solo2 ? own : raw.tree.a
  const scene = useMemo<Scene>(() => (manA === raw.man.a && treeA === raw.tree.a ? raw : { ...raw, man: { ...raw.man, a: manA }, tree: { ...raw.tree, a: treeA } }), [raw, manA, treeA]), Live = useRef(scene); Live.current = scene
  const turn = (a: number, done: boolean) => {
    if (!done) return setSpin({ w: who, a })
    setSpin(null)
    if (solo2 && who === 'tree') { setOwn(a); onTurn?.(a) } else ctl.patch(s => (s[who].a === a ? s : { ...s, [who]: { ...s[who], a } }), 'turn' + who)
  }
  const [tab, setTab] = useState<Tab>(startTab ?? tabs[0]), [sel, setSel] = useState<string | null>(null), [ask, setAsk] = useState<'reset' | 'quiz' | null>(null), [ans, setAns] = useState<string[]>([])
  const api = useRef<StageApi | null>(null), ghost = useRef<HTMLDivElement>(null), [gk, setGk] = useState<string | null>(null), strip = useRef<HTMLDivElement>(null), grid = useRef<HTMLDivElement>(null)
  const S = useRef(ctl); S.current = ctl
  const [lay, setLay] = useState(false), [near, setNear] = useState(false), [tall, setTall] = useState<Tall>('mid'), drawer = useRef<HTMLElement>(null), lastTab = useRef<Record<string, Tab>>({}), [shelf, setShelf] = useState(''), file = useRef<HTMLInputElement>(null), [pic, setPic] = useState<{ im: HTMLImageElement; alpha: boolean; swap: string | null } | null>(null), swap = useRef<string | null>(null)
  const cur0 = scene.items.find(i => i.id === sel), cur = cur0 ? see(cur0, scene) : undefined
  /** Positions come from the picture as it looks now; what is stored is the spot on the tree or the snowman. */
  const put = (id: string, p: Partial<Item>, final: boolean) => { const i = S.current.scene.items.find(q => q.id === id); if (!i) return; if (p.x === undefined && p.y === undefined) return S.current.move(id, p, final); const now = see(i, Live.current); S.current.move(id, { ...p, ...pin(Live.current, p.x ?? now.x, p.y ?? now.y, GROUND.has(i.k) || !!i.u) }, final) }
  const face = (h: 'man' | 'tree', k?: Tab) => { setHalf(h); setSel(null); const list = barOf(h, !!shared).flatMap(g => g.tabs); if (k) setTab(k); else if (!list.includes(tab)) setTab(h === 'man' ? 'outfit' : 'orn') }
  // Whatever is in hand: each drawer starts with its own piece, and touching any piece on him picks that one up
  const [grab, setGrab] = useState<{ tab: Tab; k: I.Adj | `ball${number}` } | null>(null), worn = (k: I.Adj) => { const m = scene.man; return k === 'hold' ? m.hold !== 'none' : k === 'glasses' ? m.glasses !== 'none' : k === 'hat' ? m.hat !== 'none' : k === 'ears' ? m.ears !== 'none' : k === 'scarf' ? m.scarf !== 'none' : k === 'feet' ? m.feet !== 'none' : k === 'extra' ? m.extra !== 'none' : k === 'cheeks' ? m.cheeks !== 'none' : k === 'buttons' ? m.buttons !== 'none' && m.outfit === 'none' : true }
  const held = half !== 'man' ? null : grab?.tab === tab ? grab.k : (HAND[tab] ?? null), ball = held?.startsWith('ball') ? Math.min(+held.slice(4), ballsOf(scene.man).length - 1) : null, part = held && ball === null && worn(held as I.Adj) ? (held as I.Adj) : null
  useEffect(() => { if (sel && !cur) setSel(null) }, [sel, cur])
  const open = () => setTall(h => (h === 'fold' ? 'mid' : h)), all = !!shared && tab === 'crew', look = (v: 'crew' | 'man' | 'tree') => { setLay(false); setGrab(null); setSel(null); open(); if (v === 'crew') setTab('crew'); else { setHalf(v); setTab(v === 'man' ? 'outfit' : 'orn') } }
  const go = (k: Tab, e?: React.MouseEvent) => { if (!(tabs.includes(k) || mode === 'both')) return; setTab(k); if (e) puff(e.clientX, (e.currentTarget as HTMLElement).getBoundingClientRect().top - 8, 8) }
  const group = bar.find(g => g.tabs.includes(tab)), pickTab = (k: Tab, e?: React.MouseEvent) => { setSel(null); setGrab(null); open(); setLay(false); go(k, e) }
  if (group) lastTab.current[half + group.id] = tab
  useEffect(() => { strip.current?.querySelector<HTMLElement>('[aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm() ? 'auto' : 'smooth' }); if (grid.current) grid.current.scrollLeft = 0; grid.current?.querySelector<HTMLElement>('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [tab])

  useEffect(() => { if (gather) { setSel(null); setTab('crew') } }, [gather])
  const patchMan = (p: Partial<Man>, key?: string) => ctl.patch(s => { const man = { ...s.man, ...p }; return { ...s, man, items: shared ? s.items : followMan(s.items, s.man, man) } }, key)
  const setAdj = (k: I.Adj, v: Nudge, key = 'adj' + k) => ctl.patch(s => { const { [k]: _, ...rest } = s.man.adj; return { ...s, man: { ...s.man, adj: v[0] || v[1] || v[2] !== 1 || v[3] || v[4] ? { ...rest, [k]: v } : rest } } }, key)
  const take = (k: I.Adj | `ball${number}` | null) => { if (!k) return setGrab(null); const to = k.startsWith('ball') ? 'body' : HOME[k as I.Adj]; setSel(null); if (half !== 'man') setHalf('man'); setTab(to); setGrab({ tab: to, k }) }
  // ---- building him from any number of balls ----
  const N = ballsOf(scene.man).length, near2 = (v: number) => Math.round(v * 100) / 100
  const shape = (f: (b: { balls: number[]; tall: number[]; hd: number }) => { balls: number[]; tall: number[]; hd: number }, key?: string) => { const b = freeBuild(S.current.scene.man), n = f({ balls: [...b.balls], tall: [...b.tall], hd: b.hd }); patchMan({ balls: n.balls.map(near2), tall: n.tall.map(near2), hd: near2(n.hd) }, key) }
  const count = (n: number) => { n = Math.min(5, Math.max(1, n)); shape(b => { while (b.balls.length > n) { b.balls.shift(); b.tall.shift() } while (b.balls.length < n) { b.balls.unshift(Math.min(1.35, b.balls[0] * 1.2)); b.tall.unshift(1) } const big = Math.max(...b.balls); return big > 1.36 ? { ...b, balls: b.balls.map(v => (v * 1.3) / big) } : b }); setGrab({ tab: 'body', k: 'ball0' }) }
  const ballSize = useRef<{ balls: number[]; hd: number }>({ balls: [], hd: 1 })
  const patchTree = (p: Partial<Tree>, key?: string) => ctl.patch(s => {
    const next = { ...s.tree, ...p }
    if (!p.shape || p.shape === s.tree.shape) return { ...s, tree: next, items: shared ? s.items : follow(s.items, s.tree, next) }
    // Carry decorations over to the nearest snap points of the new silhouette
    type Q = { a: number; y: number }
    const near = (p: Q, q: Q) => Math.hypot((wrapDeg(p.a - q.a) / 180) * 0.7 * s.tree.s, (p.y - q.y) * 1.78), old = ring(s.tree), free = ring(next)
    const items = s.items.map(i => {
      if (!i.t) return i
      const me = { a: angleOf(i, s), y: i.y }; if (!old.some(o => near(o, me) < 0.05) || !free.length) return i
      let b = 0; free.forEach((f, q) => { if (near(f, me) < near(free[b], me)) b = q })
      const { a, x, y } = free.splice(b, 1)[0]; return { ...i, a, x, y }
    })
    return { ...s, tree: next, items: shared ? s.items : items }
  }, key)
  const setBg = (bg: string) => ctl.patch(s => ({ ...s, bg, text: s.text.color === BG_INK[s.bg]?.ink ? { ...s.text, color: BG_INK[bg].ink } : s.text }))
  const patchText = (p: Partial<Scene['text']>, key?: string) => ctl.patch(s => ({ ...s, text: { ...s.text, ...p } }), key)
  /** Swap the design but keep the words the person already wrote. */
  const wear = (f: Scene) => { setSel(null); ctl.patch(s => cleanScene({ ...f, credit: s.credit, text: { ...s.text, color: s.text.greet || s.text.name || s.text.cap ? (s.text.color === BG_INK[s.bg].ink ? BG_INK[f.bg].ink : s.text.color) : BG_INK[f.bg].ink } }, mode)); burst() }
  const burst = () => { const b = document.querySelector('.stage')?.getBoundingClientRect(); if (b) puff(b.left + b.width / 2, b.top + b.height * 0.72, 26) }

  const place = (k: string, at?: [number, number], more: Partial<Item> = {}) => {
    let x: number, y: number, s = 1
    const hang = half === 'tree' && !GROUND.has(k) && tab === 'orn', wearIt = half === 'man' && !GROUND.has(k) && tab === 'pins', look = Live.current, shown = look.items.map(i => see(i, look)).filter(i => i.z > 0), T = scene.tree, small = mode === 'both' ? 0.72 : 1
    if (at) { x = at[0] / W; y = at[1] / H } else if (hang) {
      // the side facing us fills first
      const free = ring(T).filter(p => p.z > 0.3).map(p => [p.vx, p.vy]).filter(([a, b]) => !shown.some(i => Math.hypot(i.x - a, (i.y - b) * 1.78) < 0.045 * T.s))
      const c = free.length ? free[(scene.items.length * 7) % free.length] : [T.x + (Math.random() - 0.5) * 0.3 * T.s, T.y - (0.2 + (Math.random() - 0.5) * 0.2) * T.s]; x = c[0]; y = c[1]
    } else if (wearIt) { const sp = bodySpots(look.man).map(([a, b]) => [look.man.x + a / W, look.man.y + b / H]), f = sp.filter(([a, b]) => !shown.some(i => Math.hypot(i.x - a, (i.y - b) * 1.78) < 0.05 * look.man.s)), c = f.length ? f[0] : sp[scene.items.length % sp.length]; x = c[0]; y = c[1]
    } else { const spots = shared ? [[0.5, 0.735], [0.39, 0.73], [0.61, 0.73], [0.45, 0.765], [0.55, 0.765]] : mode === 'both' ? [[0.49, 0.835], [0.1, 0.845], [0.9, 0.85], [0.35, 0.875], [0.65, 0.875], [0.5, 0.895]] : [[0.16, 0.775], [0.85, 0.782], [0.13, 0.86], [0.87, 0.868], [0.34, 0.885], [0.66, 0.89], [0.5, 0.9]], u = scene.items.filter(i => !i.t && i.y > 0.7).length; [x, y] = spots[u % spots.length]; s = small; if (k === 'lamp') y -= 0.07; if (k === 'pinelet') y -= 0.05 }
    if (hang) { s = 0.72 * T.s; if (at) for (const { vx: px, vy: py } of ring(T).filter(p => p.z > 0.3)) if (Math.hypot(px - x, (py - y) * 1.78) < 0.035) { x = px; y = py; break } }
    if (wearIt) s = 0.62 * look.man.s
    const P0 = pin(look, x, y, !(hang || wearIt || (at && !GROUND.has(k))))
    const id = ctl.add({ k, s, r: 0, f: false, ...more, x: P0.x, y: P0.y, ...(P0.t ? { t: true, a: P0.a } : P0.m ? { m: true, a: P0.a } : {}) })
    if (id === null) return toast(t('e_limit'))
    if (id) setSel(at || k === 'photo' ? id : null)
    const b = document.querySelector('.world')?.getBoundingClientRect(); if (b) puff(b.left + (x * b.width), b.top + y * b.height, 9)
  }
  useEffect(() => { document.querySelector<HTMLElement>('.shelves [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm() ? 'auto' : 'smooth' }) }, [shelf, tab])
  // ---- the person's own pictures ----
  const askPic = (id: string | null) => { if (!id && scene.items.filter(i => i.k === 'photo').length >= LIMITS.photos) return toast(t('photoMax')); swap.current = id; file.current!.value = ''; file.current!.click() }
  const gotPic = async (f?: File) => { if (!f) return; try { const im = await loadPicture(f); if (!im.naturalWidth) throw new Error(); setPic({ im, alpha: /png|webp|gif|svg/.test(f.type), swap: swap.current }) } catch { toast(t('photoBad')) } }
  const hangPic = (data: string, fr: string) => {
    const img = newId(), to = pic!.swap; setPic(null)
    const kept = keepPhoto(img, data); if (!kept) return toast(t('photoBad')); if (kept === 'visit') toast(t('photoVisit'))
    if (to) return ctl.move(to, { img, fr }, true)
    place('photo', undefined, { img, fr })
  }
  // Drag a swatch up out of the drawer straight onto the scene
  const tileDrag = (k: string) => (e: React.PointerEvent) => {
    if (e.button > 0) return
    const sx = e.clientX, sy = e.clientY; let live = false
    const mv = (v: PointerEvent) => {
      if (!live) { const dx = v.clientX - sx, dy = v.clientY - sy; if (Math.hypot(dx, dy) < 12) return; if (v.pointerType !== 'mouse' && (Math.abs(dx) > Math.abs(dy) || dy > 0)) return off(); live = true; setGk(k) }
      v.preventDefault(); if (ghost.current) ghost.current.style.transform = `translate(${v.clientX - 44}px,${v.clientY - 60}px)`
    }
    const up = (v: PointerEvent) => {
      off(); if (!live) return
      setGk(null); const stop = (c: Event) => { c.stopPropagation(); c.preventDefault() }
      window.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', stop, true), 60)
      if (api.current?.inside(v.clientX, v.clientY)) place(k, api.current.toScene(v.clientX, v.clientY - 16))
    }
    const off = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cx) }, cx = () => { off(); setGk(null) }
    window.addEventListener('pointermove', mv, { passive: false }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cx)
  }

  /** A copy lands right beside the first one and stays on the same surface: the tree, his body, or loose. */
  const copyIt = () => {
    if (!cur0) return; const { id: _, ...r } = cur0, L = Live.current, down = Math.min(0.96, r.y + 0.012)
    const at: Partial<Item> = r.t || r.m ? { a: wrapDeg(angleOf(cur0, L) + (r.t ? 16 : 22) * Math.min(1.6, Math.max(0.7, r.s))), y: down } : { x: Math.min(1, r.x + 0.06), y: Math.min(0.96, r.y + 0.025) }, id = ctl.add({ ...r, ...at })
    if (id === null) toast(t('e_limit')); else if (id) setSel(id)
  }
  const nudge = (p: Partial<Item>) => cur && put(cur.id, p, true)
  const onKeyItem = (e: React.KeyboardEvent, id: string) => {
    const i0 = S.current.scene.items.find(q => q.id === id); if (!i0) return
    const i = see(i0, Live.current), d = e.shiftKey ? 0.03 : 0.008, m = (p: Partial<Item>) => { e.preventDefault(); setSel(id); put(id, p, true) }
    if (e.key === 'ArrowLeft') m({ x: i.x - d }); else if (e.key === 'ArrowRight') m({ x: i.x + d }); else if (e.key === 'ArrowUp') m({ y: i.y - d * 0.56 }); else if (e.key === 'ArrowDown') m({ y: i.y + d * 0.56 })
    else if (e.key === '+' || e.key === '=') m({ s: Math.min(3, i.s * 1.1) }); else if (e.key === '-') m({ s: Math.max(0.25, i.s / 1.1) }); else if (e.key === '[' || e.code === 'BracketLeft') m({ r: i.r - 8 }); else if (e.key === ']' || e.code === 'BracketRight') m({ r: i.r + 8 })
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); S.current.remove(id) } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(sel === id ? null : id) } else if (e.key === 'Escape') setSel(null)
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).closest?.('input,textarea')) return; /* by its place on the keyboard when the letters are not Latin ones */ const is = (l: string) => e.key.toLowerCase() === l || (e.code === 'Key' + l.toUpperCase() && !/^[a-z]$/i.test(e.key)); if (is('z')) { e.preventDefault(); if (e.shiftKey) S.current.redo?.(); else S.current.undo() } if (is('y')) { e.preventDefault(); S.current.redo?.() } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [])

  const parts = (part: string) => PART[part].map(id => half === 'man'
    ? <Tile l={lang} key={part + id} id={id} on={(scene.man as unknown as Record<string, string>)[part] === id} act={() => patchMan({ [part]: id })}>{id === 'none' ? <None /> : <PartArt part={part} id={id} m={scene.man} />}</Tile>
    : <Tile l={lang} key={part + id} id={id} on={(scene.tree as unknown as Record<string, string>)[part] === id} act={() => patchTree({ [part]: id })}>{id === 'none' ? <None /> : <TreeArt part={part} id={id} c={scene.tree.garC} />}</Tile>)
  const dots = (v: number, m: number) => Array.from({ length: m }, (_, i) => <u key={i} className={i < v ? 'on' : ''} />)
  const dye = (k: 'hatC' | 'scarfC' | 'accent' | 'garC' | 'outfitC') => <Dyes key={k} v={k === 'garC' ? scene.tree.garC : scene.man[k]} on={c => (k === 'garC' ? patchTree({ garC: c }) : patchMan({ [k]: c }))} label={t('color')} name={n} />

  let head: ReactNode = null, body: ReactNode = null, flow = 'grid'
  switch (tab) {
    case 'mood':
      flow = 'moods'
      head = <div className="acts"><button className="felt gold" onClick={() => wear(surprise(mode, Math.floor(Math.random() * 1e9)))}>{t('surprise')}</button><button className="felt" onClick={() => { setAns([]); setAsk('quiz') }}>{t('quiz')}</button>{bring ? <button className="felt quiet" onClick={bring}>{t('bring')}</button> : null}<button className="felt quiet" onClick={() => setAsk('reset')}>{t('reset')}</button></div>
      body = moodsFor(mode).map(m => { const f = MOOD_ART(mode, m.id, m.make); return <button key={m.id} className="mood" data-k={m.id} onClick={() => wear(m.make())}><span className="pic" style={{ backgroundImage: `url(${asset(`bg/${f.bg}-t.webp`)})` }}>{mode === 'tree' ? <TreeArt part="shape" id={f.tree.shape} c={f.tree.garC} /> : <ManArt m={{ ...f.man, x: 0.5, y: 0.5, s: 1 }} />}{mode === 'both' ? <span className="mini"><TreeArt part="shape" id={f.tree.shape} c={f.tree.garC} /></span> : null}</span><b>{t(m.label)}</b></button> })
      break
    case 'body': {
      flow = 'build'; const B = freeBuild(scene.man), i = ball ?? B.balls.length - 1, top = ball === null, rng = (l: Key, v: number, lo: number, hi: number, on: (v: number) => void) => <label className="rng"><span>{t(l)}</span><input type="range" min={lo} max={hi} step="0.01" value={v} onChange={e => on(+e.target.value)} /><output>{Math.round(v * 100)}%</output></label>
      head = <Step t={t} label={t('balls')} a="less" b="more" dn={() => count(N - 1)} up={() => count(N + 1)} v={N + 1} />
      body = <>
        <div className="pile" role="group" aria-label={t('balls')}><button aria-pressed={top} aria-label={t('headBall')} onClick={() => setGrab(null)} style={{ width: 24 + 30 * B.hd, height: 24 + 28 * B.hd }}><i /></button>{B.balls.map((_, q) => q).reverse().map(q => <button key={q} aria-pressed={ball === q} aria-label={`${t('ballN')} ${q + 1}`} onClick={() => take(`ball${q}`)} style={{ width: 20 + 44 * B.balls[q], height: 18 + 36 * B.balls[q] * B.tall[q] }} />)}</div>
        <div className="rngs">{top ? rng('headBall', B.hd, 0.6, 1.6, v => shape(b => ({ ...b, hd: v }), 'hd')) : <>{rng('wide', B.balls[i], 0.35, 1.5, v => shape(b => { b.balls[i] = v; return b }, 'bw' + i))}{rng('high', B.tall[i], 0.6, 1.5, v => shape(b => { b.tall[i] = v; return b }, 'bt' + i))}</>}
          <div className="tint"><span>{t('snowCol')}</span><Dyes v={scene.man.snowC} on={c => patchMan({ snowC: c })} label={t('snowCol')} name={n} own={t('natural')} /></div></div>
        <div className="rowt"><b>{t('readyBuild')}</b><div>{PART.body.map(id => <Tile l={lang} key={id} id={id} on={!scene.man.balls.length && scene.man.body === id} act={() => patchMan({ body: id, balls: [], tall: [], hd: 1, w: 1, h: 1 })}><PartArt part="body" id={id} m={scene.man} /></Tile>)}</div></div></>
      break
    }
    case 'outfit': head = dye('outfitC'); body = parts('outfit'); break
    case 'feet': head = dye('accent'); body = parts('feet'); break
    case 'hat': head = dye('hatC'); body = <>{parts('hat')}<hr />{PART.ears.filter(e => e !== 'none').map(id => <Tile l={lang} key={id} id={id} on={scene.man.ears === id} act={() => patchMan({ ears: scene.man.ears === id ? 'none' : id })}><PartArt part="ears" id={id} m={scene.man} /></Tile>)}</>; break
    case 'scarf': head = dye('scarfC'); body = parts('scarf'); break
    case 'glasses': head = dye('accent'); body = parts('glasses'); break
    case 'arms': head = scene.man.hands === 'mitten' ? dye('scarfC') : null; body = <>{parts('arms')}<hr />{parts('hands')}</>; break
    case 'hold': body = I.HOLDABLE.map(id => <Tile l={lang} key={id} id={id} on={scene.man.hold === id} act={() => patchMan({ hold: id })}>{id === 'none' ? <None /> : <ItemArt k={id} />}</Tile>); break
    case 'extra': head = dye('accent'); body = <>{parts('extra')}<hr />{parts('buttons').slice(1)}</>; break
    case 'eyes': case 'nose': { const k = tab === 'eyes' ? 'eyeC' : 'noseC'; head = <Dyes v={scene.man[k]} on={c => patchMan({ [k]: c })} label={t('color')} name={n} own={t('natural')} />; body = parts(tab); break }
    case 'mouth': case 'cheeks': case 'topper': body = parts(tab); break
    case 'shape': head = <><Step t={t} label={t('snowOn')} a="less" b="more" dn={() => patchTree({ snow: Math.max(0, scene.tree.snow - 1) })} up={() => patchTree({ snow: Math.min(3, scene.tree.snow + 1) })} v={dots(scene.tree.snow, 3)} /><Step t={t} label={t('dense')} a="less" b="more" dn={() => patchTree({ density: Math.max(0, scene.tree.density - 1) })} up={() => patchTree({ density: Math.min(2, scene.tree.density + 1) })} v={dots(scene.tree.density + 1, 3)} /></>; body = parts('shape'); break
    case 'garland': case 'stand': head = dye('garC'); body = parts(tab); break
    case 'lights': body = parts('lights'); break
    case 'orn': case 'pins': case 'props': case 'tprops': {
      const list = shelf ? I.SETS[shelf] : tab === 'orn' || tab === 'pins' ? I.ORNAMENTS : half === 'man' ? PROPS_MAN : PROPS_TREE
      head = <div className="shelves" role="group" aria-label={t('shelf')}>{shelf && tab === 'orn' && !shared ? <button className="felt gold" onClick={() => { ctl.patch(s => dressAs(s, I.SETS[shelf], Math.floor(Math.random() * 1e6))); burst() }}>{t('dress')}</button> : null}<button aria-pressed={!shelf} onClick={() => setShelf('')}>{t('all2')}</button>{Object.keys(I.SETS).map(k => <button key={k} data-s={k} aria-pressed={shelf === k} onClick={() => { setShelf(shelf === k ? '' : k); if (grid.current) grid.current.scrollLeft = grid.current.scrollTop = 0 }}>{t(`s_${k}` as Key)}</button>)}</div>
      body = <>{shared ? null : <button className="tile mine" data-k="photo" onClick={() => askPic(null)}><Ico n="photo" /><em>{t('photo')}</em></button>}{list.map(k => <Tile l={lang} key={k} id={k} act={() => place(k)} dn={tileDrag(k)}><ItemArt k={k} /></Tile>)}</>
      break
    }
    case 'bg': head = <div className="seg" role="group" aria-label={t('fall')}><span>{t('fall')}</span>{I.SNOWS.map(k => <button key={k} aria-pressed={scene.snow === k} onClick={() => ctl.patch(s => ({ ...s, snow: k }))}>{t(`f_${k}` as Key)}</button>)}</div>; body = I.BGS.map(k => <Tile l={lang} key={k} id={k} wide on={scene.bg === k} act={() => setBg(k)}><img className="art photo" src={asset(`bg/${k}-t.webp`)} alt="" draggable={false} /><em>{n(k)}</em></Tile>); break
    case 'text': flow = 'words'; body = <Words {...{ scene, patchText, t, n, lang }} />; break
  }
  // The piece in hand: what it is, which one of a pair, and a way home
  const kin: I.Adj[] = tab === 'eyes' ? ['eyes', 'eyeL', 'eyeR'] : tab === 'arms' ? ['armL', 'armR'] : tab === 'hat' && scene.man.ears !== 'none' ? ['hat', 'ears'] : tab === 'extra' && worn('buttons') ? ['extra', 'buttons'] : []
  if (half === 'man' && (part || kin.length)) head = <>{kin.length ? <div className="seg kin" role="group" aria-label={t('whichOne')}>{kin.filter(worn).map(k => <button key={k} data-g={k} aria-pressed={part === k} onClick={() => take(k)}>{t(`p_${k}` as Key)}</button>)}</div> : null}{part && scene.man.adj[part] ? <button className="link unadj" onClick={() => setAdj(part, [0, 0, 1, 0, 0], '')}>{t('unadj')}</button> : null}{head}</>
  // A selected decoration takes over the drawer header, so its tools are always under the thumb
  if (cur && tab !== 'text') head = <div className="tools" role="toolbar" aria-label={n(cur.k)}>
    <button className="rb hot" aria-label={t('del')} title={t('del')} onClick={e => { const keys = e.currentTarget.matches(':focus-visible'); ctl.remove(cur.id); setSel(null); if (keys) setTimeout(() => (strip.current?.querySelector<HTMLElement>('[aria-selected=true]') ?? grid.current?.querySelector<HTMLElement>('button'))?.focus()) }}><Ico n="trash" /></button>
    <button className="rb" aria-label={t('smaller')} title={t('smaller')} onClick={() => nudge({ s: Math.max(0.25, cur.s / 1.15) })}><Ico n="minus" /></button>
    <button className="rb" aria-label={t('bigger')} title={t('bigger')} onClick={() => nudge({ s: Math.min(3, cur.s * 1.15) })}><Ico n="plus" /></button>
    <button className="rb" aria-label={t('rot')} title={t('rot')} onClick={() => nudge({ r: ((cur.r + 15 + 180) % 360) - 180 })}><Ico n="rot" /></button>
    <button className="rb" aria-label={t('flip')} title={t('flip')} onClick={() => nudge({ f: !cur.f })}><Ico n="flip" /></button>
    <button className="rb" aria-label={t('dup')} title={t('dup')} onClick={copyIt}><Ico n="copy" /></button>
    <button className="lb" data-a="front" disabled={!hop(cur.id, 1, false, scene)} onClick={() => ctl.order(cur.id, hop(cur.id, 1, false, scene))}><Ico n="up" />{t('front')}</button>
    <button className="lb" data-a="back" disabled={!hop(cur.id, -1, false, scene)} onClick={() => ctl.order(cur.id, hop(cur.id, -1, false, scene))}><Ico n="down" />{t('back')}</button>
    {GROUND.has(cur.k) ? null : <button className="lb" data-a="stick" aria-pressed={!cur.u} title={t('sticky')} onClick={() => { const { x, y } = cur; if (cur.u) S.current.move(cur.id, { u: false, bk: false, ...pin(Live.current, x, y) }, true); else S.current.move(cur.id, { u: true, t: undefined, m: undefined, a: undefined, x, y }, true) }}><Ico n="magnet" />{t(cur.u ? 'freeIt' : 'sticky')}</button>}
    {cur.k === 'photo' ? <><button className="rb" aria-label={t('swapPic')} title={t('swapPic')} onClick={() => askPic(cur.id)}><Ico n="photo" /></button><div className="seg" role="group" aria-label={t('frame')}>{I.FRAMES.map(f => <button key={f} aria-pressed={cur.fr === f} onClick={() => nudge({ fr: f })}>{t(`fr_${f}` as Key)}</button>)}</div></> : null}
    {DYEABLE.has(cur.k) || (cur.k === 'photo' && cur.fr !== 'none') ? <Dyes v={cur.c ?? ''} on={c => nudge({ c })} label={t('color')} name={n} /> : null}
  </div>

  const Q = quizFor(mode)[ans.length]
  const pieces = half === 'man' || mode === 'both' ? (['hat', 'glasses', 'nose', 'eyes', 'cheeks', 'mouth', 'ears', 'scarf', 'extra', 'buttons', 'armL', 'armR', 'hold', 'feet'] as I.Adj[]).filter(worn).map(k => ({ k, on: !scene.man.off.includes(k), art: k === 'hold' ? <ItemArt k={scene.man.hold} /> : k === 'armL' || k === 'armR' ? <PartArt part="arms" id={scene.man.arms} m={scene.man} /> : <PartArt part={k} id={(scene.man as unknown as Record<string, string>)[k]} m={scene.man} /> })) : []
  // One slider for whatever is in hand: a decoration, a worn piece, the snowman, the tree or the words
  const words = tab === 'text' && !!(scene.text.greet || scene.text.name || scene.text.cap)
  const size: { k: string; v: number; lo: number; hi: number; set: (v: number) => void } | null = cur && tab !== 'text' && tab !== 'bg' ? { k: n(cur.k), v: cur.s, lo: 0.25, hi: 3, set: v => ctl.move(cur.id, { s: v }, false) }
    : words ? { k: t('t_text'), v: scene.text.size, lo: 0.7, hi: 1.5, set: v => patchText({ size: v }, 'ts') } : tab === 'text' || tab === 'bg' ? null
    : part ? { k: t(`p_${part}` as Key), v: scene.man.adj[part]?.[2] ?? 1, lo: 0.3, hi: 3, set: v => { const a = scene.man.adj[part] ?? [0, 0, 1, 0, 0]; setAdj(part, [a[0], a[1], Math.abs(v - 1) < 0.02 ? 1 : near2(v), a[3], a[4]]) } }
    : shared ? null : half === 'man' ? { k: t('sideMan'), v: scene.man.s, lo: 0.4, hi: 1.35, set: v => patchMan({ s: v }, 'sz') } : { k: t('sideTree'), v: scene.tree.s, lo: 0.4, hi: 1.12, set: v => patchTree({ s: v }, 'tz') }
  // One steady camera: the whole figure, the whole tree, or both. It only moves in close when asked to.
  const wholeOf = shared ? (half === 'man' ? 'me' : 'orn') : mode === 'both' ? 'both' : mode === 'tree' ? (tab === 'tprops' ? 'tprops' : 'orn') : tab === 'props' ? 'props' : 'me'
  const framed = tab === 'text' || tab === 'bg', full = tall === 'full' && !lay, focus = framed ? tab : all ? 'crew' : near || (full && innerHeight < 760 && !!HAND[tab]) ? (cur ? (cur.m ? 'pins' : cur.t ? 'orn' : mode === 'both' ? 'both' : 'props') : tab) : wholeOf
  const pad = all || full ? { t: 8, r: 6, b: 26, l: 6 } : { t: mode === 'both' && !shared ? (innerHeight < 700 ? 44 : 58) : 8, r: 12, b: innerHeight < 700 ? 52 : 70, l: 12 }
  const size0 = useRef(1), Size = useRef(size); Size.current = size
  const endSize = (v: number) => { if (cur) ctl.move(cur.id, { s: v }, true) }
  return (
    <main className={'studio ' + mode + (shared ? ' shared' : '')} data-tab={tab} data-tall={lay && tall === 'fold' ? 'mid' : tall}>
      <header className="bar">{top}{all ? strip2 : null}</header>
      <section className="view">
        <Stage scene={scene} focus={focus} pad={pad} sel={tab === 'text' || tab === 'bg' ? null : sel} setSel={setSel} api={api} ledge={18}
          onItem={put} crew={crew} spinning={!!spin} onSpin={(dx, ph) => wheel.current?.drag(dx, ph)}
          onSubject={mode !== 'tree' && !shared ? (x, y) => patchMan({ x, y }, 'pos') : undefined} onTreeMove={mode !== 'man' && !shared ? (x, y) => patchTree({ x, y }, 'tpos') : undefined} onText={tabs.includes('text') ? (x, y) => patchText({ x, y }, 'txt') : undefined}
          onPart={p => { setGrab(null); if (mode === 'both') face('man', p); else go(p) }} onSide={mode === 'both' ? h => { if (h !== half) face(h) } : undefined} part={part} onGrab={take} ball={ball} onBall={(i, k, st) => { if (st) ballSize.current = freeBuild(S.current.scene.man); else shape(b => { b.balls[i] = Math.min(1.5, Math.max(0.35, (ballSize.current.balls[i] ?? 1) * k)); return b }, 'bs' + i) }} onAdj={(k, v) => setAdj(k, v)} onSize={(k, st) => { const z = Size.current; if (!z) return; if (st) size0.current = z.v; else z.set(Math.min(z.hi, Math.max(z.lo, size0.current * k))) }}
          onKeyItem={onKeyItem} nameOf={n} tagOf={tagOf} onPointer={onPointer} showSlots={mode !== 'man' && !!cur && !GROUND.has(cur.k)} subjectLabel={t('sideMan')} treeLabel={t('sideTree')} waiting={[t('figLate'), t('figFail')]}>{children}</Stage>
        {framed || all || full ? null : <Spin key={who} a={who === 'man' ? manA : treeA} on={turn} label={`${t('spin')}: ${t(who === 'man' ? 'sideMan' : 'sideTree')}`} left={t('spinL')} right={t('spinR')} hint={t('spinHint')} api={wheel} />}
        {size && !all && !full ? <Sizer label={`${t('size')}: ${size.k}`} v={size.v} lo={size.lo} hi={size.hi} on={size.set} end={endSize} /> : null}
        {mode === 'both' && !shared ? <div className="sides" role="group"><button aria-pressed={half === 'man'} aria-label={t('sideMan')} title={t('sideMan')} onClick={() => face('man')}><ItemArt k="minisnow" /></button><button aria-pressed={half === 'tree'} aria-label={t('sideTree')} title={t('sideTree')} onClick={() => face('tree')}><ItemArt k="pinelet" /></button></div> : null}
        {all ? null : <>{full ? null : <div className="float">{framed ? null : <button className="rb" data-a="near" aria-pressed={near} aria-label={t(near ? 'whole' : 'closer')} title={t(near ? 'whole' : 'closer')} onClick={() => setNear(!near)}><Ico n={near ? 'whole' : 'zoom'} /></button>}<button className="rb" data-a="layers" aria-pressed={lay} aria-label={t('layers')} title={t('layers')} onClick={() => setLay(!lay)}><Ico n="layers" /></button></div>}
          <div className="steps" role="group" aria-label={t('undo')}><button data-a="undo" aria-label={t('undo')} title={t('undo')} disabled={!ctl.canUndo} onClick={ctl.undo}><Ico n="undo" /></button>{ctl.redo ? <button data-a="redo" aria-label={t('redo')} title={t('redo')} disabled={!ctl.canRedo} onClick={ctl.redo}><Ico n="redo" /></button> : null}</div>
          <Pull el={drawer} v={tall} set={v => { setLay(false); setTall(v) }} open={t('unfold')} fold={t('fold')} /></>}
        {side}
      </section>
      <section className="drawer" ref={drawer}>
        {shared ? <div className="looks" role="group" aria-label={t('looks')}>{([['crew', 'lookAll', 'crowd'], ['man', 'lookMe', ''], ['tree', 'lookTree', '']] as const).map(([k, l, i]) => <button key={k} data-look={k} aria-pressed={k === 'crew' ? all : !all && half === k} onClick={() => look(k)}>{i ? <Ico n={i} /> : <ItemArt k={k === 'man' ? 'minisnow' : 'pinelet'} />}<b>{t(l)}</b></button>)}</div> : null}
        {all ? crewPanel : <>
        {group && group.tabs.length > 1 ? <div className="subs"><div className="tabs" role="tablist" aria-label={t(`b_${group.id}` as Key)} ref={strip} onKeyDown={e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const l = group.tabs, k = l[(l.indexOf(tab) + (lang === 'ar' ? -d : d) + l.length) % l.length]; pickTab(k); setTimeout(() => strip.current?.querySelector<HTMLElement>('[aria-selected=true]')?.focus()) }}>
          {group.tabs.map(k => <button key={k} role="tab" id={'tab-' + k} aria-controls="panel" aria-selected={tab === k} tabIndex={tab === k ? 0 : -1} data-t={k} onClick={e => pickTab(k, e)}>{t(`t_${k}` as Key)}</button>)}
        </div></div> : null}
        {lay ? <Layers scene={scene} sel={sel} piece={part} pieces={pieces} t={t} name={n} text={[scene.text.greet, scene.text.name, scene.text.cap].filter(Boolean).join(' ')} onText={() => { setLay(false); setTab('text') }} close={() => setLay(false)}
          pick={i => { const h = i.t ? 'tree' : i.m ? 'man' : half; if ((mode === 'both' || shared) && h !== half) face(h); setGrab(null); setSel(sel === i.id ? null : i.id); if (i.z < 0.2 && i.a !== undefined) setTimeout(() => wheel.current?.to(wrapDeg(-i.a!)), 0) }} pickPiece={k => take(k as I.Adj)} set={(id, p) => ctl.move(id, p, true)} order={(id, d) => ctl.order(id, d)}
          togglePiece={k => patchMan({ off: scene.man.off.includes(k) ? scene.man.off.filter(q => q !== k) : [...scene.man.off, k] })} depth={(k, d) => { const a = scene.man.adj[k as I.Adj] ?? [0, 0, 1, 0, 0]; setAdj(k as I.Adj, [a[0], a[1], a[2], a[3], Math.max(-12, Math.min(60, a[4] + d))]) }} /> : null}
        <div id="panel" role={group && group.tabs.length > 1 ? 'tabpanel' : 'group'} aria-labelledby={group && group.tabs.length > 1 ? 'tab-' + tab : 'grp-' + group?.id} className={'panel ' + flow}>
          {head ? <div className="head">{head}</div> : null}
          <div className="opts" ref={grid}>{body}</div>
        </div>
        <nav className="groups" aria-label={t('sections')}>{bar.map(g => <button key={g.id} id={'grp-' + g.id} data-grp={g.id} aria-pressed={g === group} onClick={e => pickTab(g === group ? tab : g.tabs.includes(lastTab.current[half + g.id]) ? lastTab.current[half + g.id] : g.tabs[0], e)}><GroupIco n={g.id} /><b>{t(`b_${g.id}` as Key)}</b></button>)}</nav></>}
      </section>
      <input ref={file} type="file" accept="image/*" hidden data-photo onChange={e => gotPic(e.target.files?.[0])} />
      {pic ? <Crop pic={pic.im} alpha={pic.alpha} frame={pic.swap ? scene.items.find(i => i.id === pic.swap)?.fr : undefined} t={t} onDone={hangPic} onClose={() => setPic(null)} /> : null}
      {gk ? <div className="ghost" ref={ghost}><ItemArt k={gk} /></div> : null}
      {ask === 'reset' ? <Sheet label={t('resetQ')} onClose={() => setAsk(null)} cls="small"><h2>{t('resetQ')}</h2><p>{t('resetB')}</p><div className="row"><button className="felt" onClick={() => { setAsk(null); setSel(null); ctl.patch(() => { const b = starter(mode); return { ...b, items: [] } }) }}>{t('yesReset')}</button><button className="felt quiet" onClick={() => setAsk(null)}>{t('cancel')}</button></div></Sheet> : null}
      {ask === 'quiz' && Q ? <Sheet label={t('quiz')} onClose={() => setAsk(null)} cls="quiz"><div className="dots" aria-hidden="true">{dots(ans.length + 1, 3)}</div><h2>{t(Q.q)}</h2>
        <div className={'qopts k-' + Q.kind}>{Q.o.map((o: string) => <button key={o} className="qo" aria-label={n(o)} onClick={() => { const a = [...ans, o]; if (a.length < 3) setAns(a); else { setAsk(null); wear(fromQuiz(mode, a)) } }}>{Q.kind === 'bg' ? <img className="art photo" src={asset(`bg/${o}-t.webp`)} alt="" /> : Q.kind === 'item' ? <ItemArt k={o} /> : Q.kind === 'lights' ? <TreeArt part="lights" id={o} c="cran" /> : <HeadArt m={{ ...scene.man, eyes: o, glasses: 'none', mouth: o === 'cool' ? 'smirk' : 'curve' }} />}<b>{n(o)}</b></button>)}</div>
        <button className="link" onClick={() => setAsk(null)}>{t('skip')}</button></Sheet> : null}
    </main>
  )
}
const Tile = ({ l, id, on, act, children, wide, dn }: { l: Lang; id: string; on?: boolean; act: () => void; children: ReactNode; wide?: boolean; dn?: (e: React.PointerEvent) => void }) => (
  <button className={'tile' + (wide ? ' wide' : '')} aria-pressed={on} aria-label={nm(l, id)} title={nm(l, id)} onClick={act} onPointerDown={dn} data-k={id}>{children}</button>
)
const None = () => <span className="nothing" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 6v28M8 13l24 14M32 13L8 27" /></svg></span>
const Step = ({ t, label, dn, up, a, b, v }: { t: (k: Key) => string; label: string; dn: () => void; up: () => void; a: Key; b: Key; v: ReactNode }) => <div className="step" role="group" aria-label={label}><span>{label}</span><button className="rb" aria-label={`${label}: ${t(a)}`} onClick={dn}><Ico n="minus" /></button><i>{v}</i><button className="rb" aria-label={`${label}: ${t(b)}`} onClick={up}><Ico n="plus" /></button></div>
const moodCache = new Map<string, Scene>()
const MOOD_ART = (mode: Mode, id: string, make: () => Scene) => { const k = mode + id; let s = moodCache.get(k); if (!s) { s = make(); moodCache.set(k, s) } return s }

type WP = { scene: Scene; patchText: (p: Partial<Scene['text']>, key?: string) => void; t: (k: Key) => string; n: (k: string) => string; lang: Lang }
const Words = ({ scene, patchText, t, n, lang }: WP) => {
  const x = scene.text, cut = (v: string, m: number) => [...v.replace(/\s/g, ' ')].slice(0, m).join('')
  const field = (k: 'greet' | 'name' | 'cap', ph: Key) => <label className={'fld ' + k}><span>{t(k)}</span><input dir={x[k] ? 'auto' : undefined} value={x[k]} maxLength={LIMITS[k] * 2} placeholder={t(ph)} enterKeyHint="done" onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} onChange={e => patchText({ [k]: cut(e.target.value, LIMITS[k]) }, 'w' + k)} /><small aria-hidden="true">{LIMITS[k] - [...x[k]].length}</small></label>
  return <div className="wordbox">
    <div className="ready" role="group" aria-label={t('ready')}>{GREET.map((g, i) => <button key={i} dir="auto" aria-pressed={x.greet === g[0] || x.greet === g[1]} onClick={() => patchText({ greet: g[lang === 'ar' ? 0 : 1] })}>{g[lang === 'ar' ? 0 : 1]}</button>)}</div>
    {field('greet', 'greetP')}<div className="two">{field('name', 'nameP')}{field('cap', 'capP')}</div>
    <div className="fonts" role="group" aria-label={t('font')}>{I.FONTS.map(f => <button key={f} aria-pressed={x.font === f} className={'f-' + f} onClick={() => patchText({ font: f })}>{t(`f_${f}` as Key)}</button>)}</div>
    <Dyes v={x.color} on={c => patchText({ color: c })} label={t('color')} name={n} />
    <div className="tset">
      <div className="seg" role="group" aria-label={t('align')}>{(['right', 'center', 'left'] as const).map(a => <button key={a} aria-pressed={x.align === a} onClick={() => patchText({ align: a })}>{t(`al_${a}` as Key)}</button>)}</div>
      <div className="seg" role="group" aria-label={t('place')}><button onClick={() => patchText({ x: 0.5, y: 0.165 })}>{t('p_top')}</button><button onClick={() => patchText({ x: 0.5, y: 0.8 })}>{t('p_low')}</button></div>
      <button className="link" onClick={() => patchText({ greet: '', name: '', cap: '' })}>{t('clear')}</button></div>
    <p className="hint">{t('textHint')}</p>
  </div>
}
