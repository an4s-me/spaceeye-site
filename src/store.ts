import { useCallback, useEffect, useRef, useState } from 'react'
import { cleanScene, LIMITS, type Item, type Scene } from '../shared/scene'
import { combine, newId, starter, type Mode } from './presets'
import { sweepPhotos } from './photos'
import { GREET, type Lang } from './i18n'

const KEY = (m: string) => `thaljati:v1:${m}`
export const ls = {
  get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } },
  /** False when the browser would not keep it: private mode, or its storage is full. Play goes on either way. */
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); return true } catch { return false } },
  del: (k: string) => { try { localStorage.removeItem(k) } catch { /* ignore */ } }
}
/** The last draft that could be read is kept beside the newest one, so a half-written or damaged save costs a few minutes and not the whole design. */
const loadDraft = (m: Mode): Scene | null => {
  for (const k of [KEY(m), KEY(m) + ':bak']) { const s = ls.get(k); if (!s) continue; try { const o = JSON.parse(s) as unknown; if (!o || typeof o !== 'object' || !('items' in o)) continue; if (k === KEY(m)) ls.set(k + ':bak', s); return cleanScene(o, m) } catch { /* the copy before it, then */ } }
  return null
}

/** What a studio needs from whoever owns the scene (solo draft, room snowman or shared tree). */
export type Ctl = {
  scene: Scene
  patch: (f: (s: Scene) => Scene, key?: string) => void
  add: (i: Omit<Item, 'id'>) => string | null
  move: (id: string, p: Partial<Item>, final: boolean) => void
  remove: (id: string) => void
  /** moves an item this many places towards the front (+) or the back (-) */
  order: (id: string, d: number) => void
  undo: () => void
  redo?: () => void
  canUndo: boolean
  canRedo: boolean
}
type Hist = { past: Scene[]; now: Scene; next: Scene[] }
const MODES = ['man', 'tree', 'both'] as const

/** One press is one step back, however long the finger rests on the way. Counted for the whole page, so no control has to remember to say so. */
const press = { n: 0, ids: new Set<number>(), up: 0 }
if (typeof window !== 'undefined') {
  const off = (e: PointerEvent) => { press.ids.delete(e.pointerId); if (!press.ids.size) press.up = Date.now() }
  addEventListener('pointerdown', e => { if (e.isPrimary) press.ids.clear(); if (!press.ids.size) press.n++; press.ids.add(e.pointerId) }, true)
  addEventListener('pointerup', off, true); addEventListener('pointercancel', off, true)
}

export const shift = (items: Item[], id: string, d: number) => {
  const i = items.findIndex(x => x.id === id), j = Math.max(0, Math.min(items.length - 1, i + d))
  if (i < 0 || j === i) return items
  const a = [...items], [m] = a.splice(i, 1); a.splice(j, 0, m)
  return a
}

/** Two independent local drafts, each with its own undo history. */
export const useDrafts = (lang: Lang, full?: () => void) => {
  const Full = useRef(full); Full.current = full
  const L = lang === 'ar' ? 0 : 1
  const [h, setH] = useState<Record<Mode, Hist>>(() => {
    const H = (now: Scene): Hist => ({ past: [], now, next: [] }), m = loadDraft('man') ?? starter('man', GREET[0][L]), t = loadDraft('tree') ?? starter('tree', GREET[2][L])
    const both = loadDraft('both'); sweepPhotos(new Set([m, t, both].flatMap(s => s?.items.map(i => i.img ?? '') ?? [])))
    return { man: H(m), tree: H(t), both: H(both ?? combine(m, t)) }
  })
  /** Scenes the person has really worked on. Until then «both» is only a preview of the other two, whatever the browser agreed to store. */
  const own = useRef(new Set<Mode>(MODES.filter(m => ls.get(KEY(m)))))
  const last = useRef({ key: '', t: 0, n: 0, open: false }), timer = useRef<Record<string, number>>({})
  const due = useRef(new Map<Mode, Scene>()), told = useRef(false)
  const write = (m: Mode) => { const s = due.current.get(m); clearTimeout(timer.current[m]); if (!s) return; due.current.delete(m); if (!ls.set(KEY(m), JSON.stringify(s)) && !told.current) { told.current = true; Full.current?.() } }
  const save = (m: Mode, s: Scene) => { due.current.set(m, s); clearTimeout(timer.current[m]); timer.current[m] = window.setTimeout(() => write(m), 180) }
  // a phone may close the page the moment it leaves the screen: nothing waits then
  useEffect(() => { const f = () => { for (const m of [...due.current.keys()]) write(m) }, h = () => { if (document.hidden) f() }; addEventListener('pagehide', f); document.addEventListener('visibilitychange', h); return () => { f(); removeEventListener('pagehide', f); document.removeEventListener('visibilitychange', h) } }, [])
  const patch = useCallback((m: Mode, f: (s: Scene) => Scene, key = '', /** still under the finger */ open = false) => {
    const t = Date.now(), L = last.current, same = !!key && L.key === m + key, one = L.n === press.n
    // the same press always joins; small steps from the keyboard or a slider join while they follow quickly; two separate taps on a piece stay two steps
    const join = same && (L.open || (one && (press.ids.size > 0 || t - press.up < 150)) || (t - L.t < 900 && (one || !key.startsWith('mv'))))
    last.current = { key: m + key, t, n: press.n, open }; own.current.add(m)
    setH(H => {
      const c = H[m], now = f(c.now)
      if (now === c.now) return H
      save(m, now)
      return { ...H, [m]: { past: join && c.past.length ? c.past : [...c.past.slice(-59), c.now], now, next: [] } }
    })
  }, [])
  const step = useCallback((m: Mode, d: -1 | 1) => {
    last.current.key = ''; own.current.add(m)
    setH(H => {
      const c = H[m]
      if (d < 0 ? !c.past.length : !c.next.length) return H
      const n: Hist = d < 0 ? { past: c.past.slice(0, -1), now: c.past[c.past.length - 1], next: [c.now, ...c.next] } : { past: [...c.past, c.now], now: c.next[0], next: c.next.slice(1) }
      save(m, n.now)
      return { ...H, [m]: n }
    })
  }, [])
  const ctl = (m: Mode): Ctl => ({
    scene: h[m].now, patch: (f, k) => patch(m, f, k),
    add: i => { if (h[m].now.items.length >= LIMITS.items) return null; const id = newId(); patch(m, s => ({ ...s, items: [...s.items, { ...i, id }] })); return id },
    move: (id, p, final) => patch(m, s => ({ ...s, items: s.items.map(x => (x.id === id ? { ...x, ...p } : x)) }), 'mv' + id, !final),
    remove: id => patch(m, s => ({ ...s, items: s.items.filter(x => x.id !== id) })),
    order: (id, d) => patch(m, s => ({ ...s, items: shift(s.items, id, d) })),
    undo: () => step(m, -1), redo: () => step(m, 1), canUndo: h[m].past.length > 0, canRedo: h[m].next.length > 0
  })
  /** Ready-made greetings follow the interface language, in the steps behind and ahead too; anything typed by hand is left alone. */
  const translate = (to: Lang) => setH(H => {
    const tr = (s: Scene): Scene => { const g = GREET.find(q => q.includes(s.text.greet)); return g ? { ...s, text: { ...s.text, greet: g[to === 'ar' ? 0 : 1] } } : s }, n = { ...H }
    for (const m of MODES) { const c = H[m]; n[m] = { past: c.past.map(tr), now: tr(c.now), next: c.next.map(tr) }; if (own.current.has(m)) save(m, n[m].now) }
    return n
  })
  /** «both» brings the person's own snowman and tree together until it has a draft of its own. True when it has just done so. */
  const pair = () => { if (own.current.has('both')) return false; setH(H => ({ ...H, both: { past: [], now: combine(H.man.now, H.tree.now), next: [] } })); return true }
  // The same site in another tab: take over what was made there instead of writing an old copy over it
  useEffect(() => {
    const f = (e: StorageEvent) => {
      const m = MODES.find(q => e.key === KEY(q)); if (!m || !e.newValue || due.current.has(m)) return
      try { const now = cleanScene(JSON.parse(e.newValue), m); own.current.add(m); last.current.key = ''; setH(H => (JSON.stringify(H[m].now) === JSON.stringify(now) ? H : { ...H, [m]: { past: [...H[m].past.slice(-59), H[m].now], now, next: [] } })) } catch { /* not a scene */ }
    }
    addEventListener('storage', f); return () => removeEventListener('storage', f)
  }, [])
  /** Solo designs changed since they were last brought (or declined) in «both»? Only their looks count, not the angle they were left at. */
  const sig = () => { const f = (s: Scene) => JSON.stringify([{ ...s.man, a: 0 }, { ...s.tree, a: 0 }, s.items.map(i => ({ ...i, id: '' }))]), k = f(h.man.now) + f(h.tree.now); let n = 5381; for (let i = 0; i < k.length; i++) n = ((n * 33) ^ k.charCodeAt(i)) >>> 0; return String(n) }
  const seen = () => ls.set('thaljati:both-seen', sig()), stale = () => { const s = ls.get('thaljati:both-seen'); return s !== null && s !== sig() }
  return { ctl, translate, pair, seen, stale }
}
