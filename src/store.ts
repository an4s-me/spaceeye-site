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
    const own = loadDraft('both'); sweepPhotos(new Set([m, t, own].flatMap(s => s?.items.map(i => i.img ?? '') ?? [])))
    return { man: H(m), tree: H(t), both: H(own ?? combine(m, t)) }
  })
  const last = useRef({ key: '', t: 0 }), timer = useRef<Record<string, number>>({})
  const due = useRef(new Map<Mode, Scene>()), told = useRef(false)
  const write = (m: Mode) => { const s = due.current.get(m); clearTimeout(timer.current[m]); if (!s) return; due.current.delete(m); if (!ls.set(KEY(m), JSON.stringify(s)) && !told.current) { told.current = true; Full.current?.() } }
  const save = (m: Mode, s: Scene) => { due.current.set(m, s); clearTimeout(timer.current[m]); timer.current[m] = window.setTimeout(() => write(m), 180) }
  // a phone may close the page the moment it leaves the screen: nothing waits then
  useEffect(() => { const f = () => { for (const m of [...due.current.keys()]) write(m) }, h = () => { if (document.hidden) f() }; addEventListener('pagehide', f); document.addEventListener('visibilitychange', h); return () => { f(); removeEventListener('pagehide', f); document.removeEventListener('visibilitychange', h) } }, [])
  const patch = useCallback((m: Mode, f: (s: Scene) => Scene, key = '') => {
    const t = Date.now(), join = !!key && last.current.key === m + key && t - last.current.t < 900
    last.current = { key: m + key, t }
    setH(H => {
      const c = H[m], now = f(c.now)
      if (now === c.now) return H
      save(m, now)
      return { ...H, [m]: { past: join && c.past.length ? c.past : [...c.past.slice(-59), c.now], now, next: [] } }
    })
  }, [])
  const step = useCallback((m: Mode, d: -1 | 1) => {
    last.current.key = ''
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
    move: (id, p) => patch(m, s => ({ ...s, items: s.items.map(x => (x.id === id ? { ...x, ...p } : x)) }), 'mv' + id),
    remove: id => patch(m, s => ({ ...s, items: s.items.filter(x => x.id !== id) })),
    order: (id, d) => patch(m, s => ({ ...s, items: shift(s.items, id, d) })),
    undo: () => step(m, -1), redo: () => step(m, 1), canUndo: h[m].past.length > 0, canRedo: h[m].next.length > 0
  })
  /** Ready-made greetings follow the interface language; anything typed by hand is left alone. */
  const translate = (to: Lang) => (['man', 'tree', 'both'] as const).forEach(m => setH(H => { const s = H[m].now, i = GREET.findIndex(g => g.includes(s.text.greet)); if (i < 0) return H; const now = { ...s, text: { ...s.text, greet: GREET[i][to === 'ar' ? 0 : 1] } }; save(m, now); return { ...H, [m]: { ...H[m], now } } }))
  /** The first visit to «both» brings the person's own snowman and tree together; later it keeps its own draft. */
  const pair = () => { if (!ls.get(KEY('both'))) setH(H => ({ ...H, both: { past: [], now: combine(H.man.now, H.tree.now), next: [] } })) }
  /** Solo designs changed since they were last brought (or declined) in «both»? Only their looks count, not the angle they were left at. */
  const sig = () => { const f = (s: Scene) => JSON.stringify([{ ...s.man, a: 0 }, { ...s.tree, a: 0 }, s.items.map(i => ({ ...i, id: '' }))]), k = f(h.man.now) + f(h.tree.now); let n = 5381; for (let i = 0; i < k.length; i++) n = ((n * 33) ^ k.charCodeAt(i)) >>> 0; return String(n) }
  const seen = () => ls.set('thaljati:both-seen', sig()), stale = () => { const s = ls.get('thaljati:both-seen'); return s !== null && s !== sig() }
  return { ctl, translate, pair, seen, stale }
}
