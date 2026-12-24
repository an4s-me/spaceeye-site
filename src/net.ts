import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Socket } from 'socket.io-client'
import { DEFAULT_TEXT, type Item, type Man, type Scene } from '../shared/scene'
import type { Ack, Entry, Op, RoomItem, RoomMode, RoomState } from '../shared/protocol'
import { ls, shift, type Ctl } from './store'
import { newId } from './presets'

export const ROOMS_URL: string = import.meta.env.VITE_ROOMS_URL || ''
/** Free hosting naps when idle; a silent ping from the room screen starts the server before it is needed. */
export const wake = () => { void fetch(`${ROOMS_URL}/healthz`, { cache: 'no-store' }).catch(() => undefined) }
type Seat = { id: string; key: string; name: string }
const seatKey = (c: string) => `thaljati:seat:${c}`
export const savedSeat = (c: string): Seat | null => { try { return JSON.parse(ls.get(seatKey(c)) ?? 'null') } catch { return null } }
export type Status = 'idle' | 'joining' | 'in' | 'lost' | 'ended'
export type Cursor = { x: number; y: number; t: number }
export type Float = { n: number; id: string; k: string }

export const useRoom = (say: (k: string, extra?: string) => void) => {
  const [status, setStatus] = useState<Status>('idle'), [err, setErr] = useState(''), [state, setState] = useState<RoomState | null>(null), [you, setYou] = useState(''), [slow, setSlow] = useState(false)
  const [cursors, setCursors] = useState<Record<string, Cursor>>({}), [floats, setFloats] = useState<Float[]>([]), [undoN, setUndoN] = useState(0), [ovr, setOvr] = useState<Record<string, Partial<Item>>>({})
  const sock = useRef<Socket | null>(null), seat = useRef<(Seat & { code: string }) | null>(null), St = useRef(state), You = useRef(''), Say = useRef(say)
  Say.current = say
  // The ref is the truth and React follows it: several server events can land inside one render
  const put = useCallback((f: (s: RoomState) => RoomState) => { if (!St.current) return; St.current = f(St.current); setState(St.current) }, [])
  const set = (s: RoomState) => { St.current = s; setState(s) }

  const stop = useCallback((why: Status, e = '') => { const c = seat.current?.code; if (c) ls.del(seatKey(c)); seat.current = null; sock.current?.disconnect(); sock.current = null; setStatus(why); setErr(e); setCursors({}); if (why === 'idle') { St.current = null; setState(null) } }, [])
  const entered = (r: Extract<Entry, { ok: true }>, name: string) => { seat.current = { id: r.you, key: r.key, name, code: r.state.code }; ls.set(seatKey(r.state.code), JSON.stringify({ id: r.you, key: r.key, name })); You.current = r.you; setYou(r.you); set(r.state); setOvr({}); setStatus('in'); setErr(''); setSlow(false) }
  const sync = () => sock.current?.emit('sync', (r: { ok: boolean; state?: RoomState }) => { if (r.ok && r.state) set(r.state) })

  const open = async () => {
    if (sock.current) return sock.current
    const { io } = await import('socket.io-client')
    const s = io(ROOMS_URL || undefined, { transports: ['websocket', 'polling'], reconnectionDelay: 600, reconnectionDelayMax: 5000, timeout: 20000 })
    sock.current = s
    s.on('connect', () => {
      const q = seat.current; if (!q) return
      s.emit('rejoin', { code: q.code, id: q.id, key: q.key }, (r: Entry) => { if (r.ok) { entered(r, q.name); Say.current('back2') } else if (r.err === 'rate') setTimeout(() => s.disconnect().connect(), 3000); else stop('ended', r.err === 'seat' ? 'room_not_found' : r.err) })
    })
    s.on('disconnect', why => { if (seat.current && why !== 'io client disconnect') { setStatus('lost'); setCursors({}); if (why === 'io server disconnect') stop('ended', 'room_not_found') } })
    s.on('members', (m: { hostId: string; members: RoomState['members']; left?: string }) => {
      const p = St.current; if (!p) return
      m.members.forEach(x => { if (x.id !== You.current && !p.members.some(y => y.id === x.id)) Say.current('joined', x.name) })
      if (m.left) Say.current('left', m.left)
      if (m.hostId === You.current && p.hostId !== You.current) Say.current('hostNow')
      put(s2 => ({ ...s2, hostId: m.hostId, members: m.members })); setCursors(c => Object.fromEntries(Object.entries(c).filter(([k]) => m.members.some(x => x.id === k && x.online))))
    })
    s.on('man', (m: { id: string; man: Man; manRev: number }) => put(q => ({ ...q, members: q.members.map(x => (x.id === m.id && m.manRev > x.manRev ? { ...x, man: m.man, manRev: m.manRev } : x)) })))
    s.on('room', (p: Partial<RoomState>) => { if (p.revealed && !St.current?.revealed) Say.current('revealed'); put(q => ({ ...q, ...p })) })
    s.on('ev', (e: { t: string; rev: number; item?: RoomItem; id?: string; ids?: string[]; tree?: RoomState['tree'] }) => {
      const q = St.current; if (!q) return
      if (e.rev !== q.rev + 1) return void sync()
      put(z => {
        const n = { ...z, rev: e.rev }
        if (e.t === 'add') n.items = [...z.items.filter(i => i.id !== e.item!.id), e.item!]
        if (e.t === 'set') n.items = z.items.map(i => (i.id === e.item!.id ? e.item! : i))
        if (e.t === 'del') n.items = z.items.filter(i => i.id !== e.id)
        if (e.t === 'order') n.items = e.ids!.map(i => z.items.find(x => x.id === i)!).filter(Boolean)
        if (e.t === 'tree') n.tree = e.tree!
        return n
      })
    })
    s.on('cur', (c: { id: string; x: number; y: number }) => setCursors(q => ({ ...q, [c.id]: { x: c.x, y: c.y, t: Date.now() } })))
    s.on('react', (r: { id: string; k: string }) => { const n = Date.now() + Math.random(); setFloats(f => [...f.slice(-10), { n, ...r }]); setTimeout(() => setFloats(f => f.filter(x => x.n !== n)), 2600) })
    s.on('ended', () => stop('ended', 'ended'))
    s.on('replaced', () => { seat.current = null; stop('ended', 'room_not_found') })
    return s
  }
  const enter = async (ev: 'create' | 'join' | 'rejoin', body: Record<string, unknown>, name: string) => {
    setErr(''); setStatus('joining'); setSlow(false)
    const t = setTimeout(() => setSlow(true), 3500)
    try {
      const s = await open()
      if (!s.connected) await new Promise<void>((ok, no) => { const k = setTimeout(() => { s.off('connect', f); no(new Error('net')) }, 75000), f = () => { clearTimeout(k); ok() }; s.once('connect', f) })
      const r = await s.timeout(12000).emitWithAck(ev, body) as Entry
      if (r.ok) entered(r, name); else { if (ev === 'rejoin') ls.del(seatKey(String(body.code))); setStatus('idle'); setErr(r.err === 'name' ? 'name' : r.err) }
      return r.ok ? r.state.code : null
    } catch { sock.current?.disconnect(); sock.current = null; setStatus('idle'); setErr('net'); return null } finally { clearTimeout(t); setSlow(false) }
  }

  // ---------- tree edits: optimistic, one request in flight per item, safe to resend ----------
  const waiting = useRef(new Map<string, Op>()), fly = useRef(new Set<string>()), next = useRef(new Map<string, Partial<Item>>()), undo = useRef<(() => void)[]>([])
  const send = (op: Op, done: (a: Ack) => void, tries = 0) => {
    waiting.current.set(op.id, op); const s = sock.current; if (!s) return
    s.timeout(6000).emit('op', op, (e: Error | null, a: Ack) => {
      if (e || (!a.ok && (a.err === 'rate' || a.err === 'seat'))) { if (tries < 4 && waiting.current.has(op.id)) setTimeout(() => send(op, done, tries + 1), 700 + tries * 900); return }
      waiting.current.delete(op.id); done(a)
    })
  }
  const bump = (a: Ack, f: (s: RoomState) => RoomState) => put(s => { const n = f(s); return a.ok && a.rev ? { ...n, rev: Math.max(s.rev, a.rev) } : n })
  const drop = (id: string) => setOvr(o => { const { [id]: _, ...r } = o; return r })
  const pump = (id: string) => {
    const p = next.current.get(id), it = St.current?.items.find(i => i.id === id)
    if (!p || !it || fly.current.has(id) || it.rev === 0) return
    next.current.delete(id); fly.current.add(id)
    send({ id: newId(), t: 'set', item: id, rev: it.rev, p }, a => {
      fly.current.delete(id)
      if (a.ok) { bump(a, s => ({ ...s, items: s.items.map(i => (i.id === id ? a.item! : i)) })); if (next.current.has(id)) pump(id); else drop(id) }
      else { next.current.delete(id); drop(id); put(s => ({ ...s, items: a.item ? s.items.map(i => (i.id === id ? a.item! : i)) : s.items.filter(i => i.id !== id) })); Say.current('conflict') }
    })
  }
  const start = useRef<Record<string, Item>>({})
  const pushUndo = (f: () => void) => { undo.current = [...undo.current.slice(-30), f]; setUndoN(undo.current.length) }
  const rawAdd = (it: Item) => {
    put(s => ({ ...s, items: [...s.items, { ...it, rev: 0, by: You.current }] }))
    send({ id: newId(), t: 'add', item: it }, a => { if (a.ok) { bump(a, s => ({ ...s, items: s.items.some(i => i.id === it.id) ? s.items.map(i => (i.id === it.id && i.rev === 0 ? a.item! : i)) : [...s.items, a.item!] })); pump(it.id) } else { put(s => ({ ...s, items: s.items.filter(i => i.id !== it.id) })); if (a.err === 'limit') Say.current('e_limit') } })
  }
  const rawDel = (id: string) => { put(s => ({ ...s, items: s.items.filter(i => i.id !== id) })); send({ id: newId(), t: 'del', item: id }, a => bump(a, s => s)) }
  const rawSet = (id: string, p: Partial<Item>) => { setOvr(o => ({ ...o, [id]: { ...o[id], ...p } })); next.current.set(id, { ...next.current.get(id), ...p }); pump(id) }
  const lastSend = useRef(0)

  const scene = useMemo<Scene | null>(() => state && { v: 1, mode: 'tree', bg: state.bg, snow: 'light', credit: true, man: {} as Man, tree: state.tree, text: DEFAULT_TEXT, items: state.items.map(i => (ovr[i.id] ? { ...i, ...ovr[i.id] } : i)) }, [state, ovr])
  const live = status === 'in'
  const treeCtl: Ctl | null = scene && {
    scene, canUndo: undoN > 0, canRedo: false,
    patch: f => {
      if (!live) return; const n = f(scene), was = scene.tree, d = Object.fromEntries(Object.entries(n.tree).filter(([k, v]) => (was as unknown as Record<string, unknown>)[k] !== v))
      if (!Object.keys(d).length) return
      const back = Object.fromEntries(Object.keys(d).map(k => [k, (was as unknown as Record<string, unknown>)[k]])), go = (p: object) => { put(s => ({ ...s, tree: { ...s.tree, ...p } })); send({ id: newId(), t: 'tree', p }, a => bump(a, s => s)) }
      go(d); pushUndo(() => go(back))
    },
    add: i => { if (!live) return ''; const id = newId(); rawAdd({ ...i, id }); pushUndo(() => rawDel(id)); return id },
    move: (id, p, final) => {
      if (!live) return; const it = scene.items.find(i => i.id === id); if (!it) return
      start.current[id] ??= { id, k: it.k, x: it.x, y: it.y, s: it.s, r: it.r, f: it.f, c: it.c }
      const t = Date.now()
      if (final || t - lastSend.current > 110) { lastSend.current = t; rawSet(id, p) } else { setOvr(o => ({ ...o, [id]: { ...o[id], ...p } })) }
      if (final) { const a = start.current[id]; delete start.current[id]; pushUndo(() => rawSet(id, { x: a.x, y: a.y, s: a.s, r: a.r, f: a.f, ...(a.c ? { c: a.c } : {}) })) }
    },
    remove: id => { if (!live) return; const i = scene.items.find(x => x.id === id); if (!i) return; rawDel(id); pushUndo(() => rawAdd({ id: newId(), k: i.k, x: i.x, y: i.y, s: i.s, r: i.r, f: i.f, ...(i.c ? { c: i.c } : {}) })) },
    order: (id, d) => { if (!live) return; put(s => ({ ...s, items: shift(s.items, id, d) as RoomItem[] })); send({ id: newId(), t: 'order', item: id, d }, a => bump(a, s => s)) },
    undo: () => { const f = undo.current.pop(); setUndoN(undo.current.length); f?.() }
  }

  const mt = useRef(0), mp = useRef<Man | null>(null)
  const sendMan = (m: Man) => {
    put(s => ({ ...s, members: s.members.map(x => (x.id === You.current ? { ...x, man: m } : x)) })); mp.current = m
    if (!mt.current) mt.current = window.setTimeout(() => { mt.current = 0; if (mp.current) sock.current?.emit('man', mp.current) }, 220)
  }
  const curT = useRef(0)
  useEffect(() => { const t = setInterval(() => setCursors(c => { const n = Object.fromEntries(Object.entries(c).filter(([, v]) => Date.now() - v.t < 6000)); return Object.keys(n).length === Object.keys(c).length ? c : n }), 2000); return () => { clearInterval(t); sock.current?.disconnect(); sock.current = null } }, [])
  return {
    status, err, state, you, slow, cursors, floats, treeCtl, sendMan, setErr,
    create: (name: string, mode: RoomMode, man: Man) => enter('create', { name, mode, man }, name),
    join: (code: string, name: string, man: Man) => enter('join', { code, name, man }, name),
    resume: (code: string) => { const s = savedSeat(code); return s ? enter('rejoin', { code, id: s.id, key: s.key }, s.name) : Promise.resolve(null) },
    leave: () => { const s = sock.current; if (s?.connected) s.emit('leave', () => stop('idle')); setTimeout(() => stop('idle'), 400) },
    end: () => sock.current?.emit('end', () => undefined),
    consent: (v: boolean) => { put(s => ({ ...s, members: s.members.map(m => (m.id === You.current ? { ...m, inCard: v } : m)) })); sock.current?.emit('consent', v) },
    host: (p: Partial<Pick<RoomState, 'mode' | 'bg' | 'greet' | 'revealed'>>) => new Promise<Ack>(ok => sock.current?.emit('host', p, ok)),
    cursor: (x: number, y: number) => { const t = Date.now(); if (t - curT.current < 70) return; curT.current = t; sock.current?.volatile.emit('cur', { x, y }) },
    react: (k: string) => sock.current?.emit('react', k)
  }
}
export type RoomApi = ReturnType<typeof useRoom>
