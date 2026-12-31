import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Socket } from 'socket.io-client'
import { DEFAULT_TEXT, LIMITS, type Item, type Man, type Scene } from '../shared/scene'
import { TOWN, type Snap, type WarInfo } from '../shared/war'
import type { MapId } from '../shared/maps'
import type { RaceInfo, RaceSnap } from '../shared/race'
import type { TrackId } from '../shared/track'
import type { RaceLine } from './race/line'
import type { Ack, Entry, Op, RoomItem, RoomState } from '../shared/protocol'
import { ls, shift, type Ctl } from './store'
import { crewStand, followMan, pinsIn, pinsOut, standAt, type Pal } from './art/scene'
import { newId } from './presets'

export const ROOMS_URL: string = import.meta.env.VITE_ROOMS_URL || ''
/** Free hosting naps when idle; a silent ping from the room screen starts the server before it is needed. */
export const wake = () => { void fetch(`${ROOMS_URL}/healthz`, { cache: 'no-store' }).catch(() => undefined) }
type Seat = { id: string; key: string; name: string }
const seatKey = (c: string) => `thaljati:seat:${c}`, sealKey = (c: string) => `thaljati:seal:${c}`, GONE = 'thaljati:gone'
/** Signed notes of rooms that were closed while I was in them. The server forgets when it sleeps; these remind it. */
const notes = (): string[] => { try { const l = JSON.parse(ls.get(GONE) ?? '[]'); return Array.isArray(l) ? l.filter(n => typeof n === 'string' && Date.now() - Number(n.split('.')[1]) < 8 * 3600e3).slice(-12) : [] } catch { return [] } }
const ss = { get: (k: string) => { try { return sessionStorage.getItem(k) } catch { return null } }, set: (k: string, v: string) => { try { sessionStorage.setItem(k, v) } catch { /* private mode */ } }, del: (k: string) => { try { sessionStorage.removeItem(k) } catch { /* ignore */ } } }
const read = (v: string | null): Seat | null => { try { return JSON.parse(v ?? 'null') } catch { return null } }
/** A seat belongs to a browser tab, so opening the invite in a second tab is a second person, never a hijack of the first. */
export const tabSeat = (c: string) => read(ss.get(seatKey(c)))
/** The last seat this browser had in the room, offered (not assumed) when a new tab opens it. */
export const oldSeat = (c: string) => read(ls.get(seatKey(c)))
const keepSeat = (c: string, s: Seat) => { ss.set(seatKey(c), JSON.stringify(s)); ls.set(seatKey(c), JSON.stringify(s)) }
const dropSeat = (c: string, id?: string) => { if (!id || tabSeat(c)?.id === id) ss.del(seatKey(c)); if (!id || oldSeat(c)?.id === id) ls.del(seatKey(c)) }
// A browser lock says whether another open tab is sitting on a seat right now (a duplicated tab copies sessionStorage, but not the lock)
let letGo: (() => void) | null = null, held = ''
export const claim = async (id: string): Promise<boolean> => {
  if (held === id) return true
  if (!navigator.locks) { held = id; return true }
  return new Promise(ok => { void navigator.locks.request(`thaljati-seat-${id}`, { ifAvailable: true }, l => { if (!l) { ok(false); return }; letGo?.(); held = id; ok(true); return new Promise<void>(r => { letGo = r }) }) })
}
export const seatBusy = async (id: string) => { try { return !!(await navigator.locks.query()).held?.some(l => l.name === `thaljati-seat-${id}`) } catch { return false } }
const release = () => { letGo?.(); letGo = null; held = '' }
export type Status = 'idle' | 'joining' | 'in' | 'lost' | 'ended' | 'elsewhere'
export type Cursor = { x: number; y: number; a?: number; t: number }
export type Float = { n: number; id: string; k: string }

/** What the battle view needs from the line. */
export type WarLine = { onSnap: (f: ((s: Snap) => void) | null) => void; steer: (n: number, x: number, y: number, /** how many slides he has asked for so far, and which way when he stands still */ dash?: number, a?: number) => void; toss: (a: number, /** 1: a snowball even if he holds something */ hand?: 0 | 1, /** where a lobbed thing should come down */ far?: number) => void; /** uses the power in the pocket */ power: () => void; quit: () => void; /** the town is drawn on this screen */ here: () => void; ping: () => number }

export const useRoom = (say: (k: string, extra?: string) => void) => {
  const [status, setStatus] = useState<Status>('idle'), [err, setErr] = useState(''), [state, setState] = useState<RoomState | null>(null), [you, setYou] = useState(''), [slow, setSlow] = useState(false)
  const [cursors, setCursors] = useState<Record<string, Cursor>>({}), [floats, setFloats] = useState<Float[]>([]), [undoN, setUndoN] = useState(0), [war, setWar] = useState<WarInfo | null>(null), snapTo = useRef<((s: Snap) => void) | null>(null), [race, setRace] = useState<RaceInfo | null>(null), raceTo = useRef<((s: RaceSnap, w: number) => void) | null>(null), RaceNow = useRef<RaceInfo | null>(null), rtt = useRef(80), slides = useRef(0), pows = useRef(0), [ovr, setOvr] = useState<Record<string, Partial<Item>>>({})
  const sock = useRef<Socket | null>(null), seat = useRef<(Seat & { code: string }) | null>(null), St = useRef(state), WarNow = useRef<WarInfo | null>(null), You = useRef(''), Say = useRef(say), seated = useRef(false), resend = useRef(() => {}), forget = useRef(() => {})
  Say.current = say; WarNow.current = war; RaceNow.current = race
  // The ref is the truth and React follows it: several server events can land inside one render
  const put = useCallback((f: (s: RoomState) => RoomState) => { if (!St.current) return; St.current = f(St.current); setState(St.current) }, [])
  /** The server's whole picture, with whatever of mine it has not confirmed yet laid over it: my newest outfit, and tree edits still on their way. */
  const set = (s0: RoomState) => {
    let { items, tree } = s0
    for (const { op } of waiting.current.values()) {
      if (op.t === 'add' && !items.some(i => i.id === op.item.id)) items = [...items, { ...op.item, rev: 0, by: You.current }]
      else if (op.t === 'del') items = items.filter(i => i.id !== op.item)
      else if (op.t === 'order') items = shift(items, op.item, op.d) as RoomItem[]
      else if (op.t === 'tree') tree = { ...tree, ...op.p }
    }
    const s = { ...s0, items, tree, members: withMine(s0.members) }; St.current = s; setState(s)
  }
  const own = useRef(new Map<string, { v: unknown }>()), asleep = useRef(''), withMine = (l: RoomState['members']) => { const m = mine.current, w = wish.current, o = own.current; return m || w || o.size ? l.map(x => (x.id === You.current ? { ...x, ...w, ...(m ? { man: m } : {}), ...Object.fromEntries([...o].map(([k, q]) => [k, q.v])) } : x)) : l }

  /** My newest design until the server says it has it, and the number of the change it belongs to. */
  const mine = useRef<Man | null>(null), mt = useRef(0), mseq = useRef(0), stale = useRef(false), /** my name and «show me on the card», likewise */ wish = useRef<{ name?: string; inCard?: boolean } | null>(null)
  type Wait = { op: Op; done: (a: Ack) => void; tries: number; out: boolean }
  const waiting = useRef(new Map<string, Wait>()), fly = useRef(new Set<string>()), next = useRef(new Map<string, Partial<Item>>()), undo = useRef<(() => void)[]>([])

  const stop = useCallback((why: Status, e = '') => { const c = seat.current?.code; if (c) { dropSeat(c, seat.current!.id); ls.del(sealKey(c)) } release(); seat.current = null; seated.current = false; forget.current(); sock.current?.disconnect(); sock.current = null; setStatus(why); setErr(e); setCursors({}); /* a round belongs to its room and does not follow anybody into the next */ setWar(null); setRace(null); if (why === 'idle') { St.current = null; setState(null) } }, [])
  const entered = (r: Extract<Entry, { ok: true }>, name: string) => { seat.current = { id: r.you, key: r.key, name, code: r.state.code }; keepSeat(r.state.code, { id: r.you, key: r.key, name }); void claim(r.you); You.current = r.you; setYou(r.you); stale.current = waiting.current.size > 0; set(r.state)
    // a round that ended while this phone was asleep still has its result to show
    const was = WarNow.current, same = r.state.town === TOWN, now = same ? r.state.war : null, last = same ? r.state.last : null, over = was && last?.id === was.id ? last : null
    const live = !!now && now.phase !== 'done', going = !!same && !!r.state.race && r.state.race.phase !== 'done'; setWar(q => now ?? (going ? null : over ?? (q?.phase === 'done' ? q : null))); if (!now && !over && was && was.phase !== 'done') Say.current('warLost')
    const rw = RaceNow.current, rn = same ? r.state.race : null, rl = same ? r.state.lastRace : null, ro = rw && rl?.id === rw.id ? rl : null; setRace(q => rn ?? (live ? null : ro ?? (q?.phase === 'done' ? q : null))); if (!rn && !ro && rw && rw.phase !== 'done') Say.current('warLost')
     setOvr({}); setStatus('in'); setErr(''); setSlow(false); seated.current = true; resend.current() }
  const syncT = useRef(0), sync = () => sock.current?.emit('sync', (r: { ok: boolean; err?: string; state?: RoomState }) => { if (r.ok && r.state) set(r.state); else if (r.err === 'rate' && !syncT.current) syncT.current = window.setTimeout(() => { syncT.current = 0; sync() }, 900) })

  /** Shown at once here; if the server says no, its own picture of the room comes back. My own choices on their way to the server. A list of members sent before it heard them must not undo them on this screen: a "ready" that flickers off for one trip swallows the tap on "start". */
  const pick = (k: 'track' | 'ride' | 'ready' | 'vote' | 'team', ev: string, v: unknown) => { const q = { v }; own.current.set(k, q); put(s => ({ ...s, members: withMine(s.members) })); sock.current?.emit(ev, v, (a?: { ok: boolean }) => { if (own.current.get(k) === q) own.current.delete(k); if (a && !a.ok) setTimeout(sync, 900) }) }
  const pushWish = () => { const w = wish.current, s = sock.current; if (!w || !s?.connected || !seated.current) return; for (const k of ['name', 'inCard'] as const) { const v = w[k]; if (v === undefined) continue; s.timeout(6000).emit(k === 'name' ? 'name' : 'consent', v, (e: Error | null, a?: { ok: boolean; err?: string }) => { const n = wish.current; if (!n || n[k] !== v) return; if (e || (a && !a.ok && a.err !== 'name')) { setTimeout(pushWish, 1200); return } const { [k]: _, ...rest } = n; wish.current = Object.keys(rest).length ? rest : null }) } }
  const want = (w: { name?: string; inCard?: boolean }) => { wish.current = { ...wish.current, ...w }; put(s => ({ ...s, members: withMine(s.members) })); pushWish() }

  const open = async () => {
    if (sock.current) return sock.current
    const { io } = await import('socket.io-client')
    const s = io(ROOMS_URL || undefined, { transports: ['websocket', 'polling'], reconnectionDelay: 600, reconnectionDelayMax: 5000, timeout: 10000, auth: (cb: (a: object) => void) => cb({ town: TOWN, gone: notes() }) })
    sock.current = s
    // Some networks refuse or swallow WebSocket lines, and the library alone would knock on that same door for ever. Each failed try is followed by one through the other door: plain requests first, moved to a WebSocket only once that is seen to work.
    s.on('connect_error', () => { const o = s.io.opts; o.transports = [...(o.transports as string[])].reverse() as typeof o.transports })
    s.on('connect', () => {
      const q = seat.current; if (!q) return
      s.emit('rejoin', { code: q.code, id: q.id, key: q.key, seal: ls.get(sealKey(q.code)) ?? undefined }, (r: Entry) => { if (r.ok) { entered(r, q.name); Say.current('back2') } else if (r.err === 'wait_host') { if (asleep.current !== q.code) { asleep.current = q.code; Say.current('roomAsleep') } setTimeout(() => { if (sock.current === s && s.connected && !seated.current) s.disconnect().connect() }, 5000) } else if (r.err === 'rate') setTimeout(() => s.disconnect().connect(), 3000); else stop('ended', r.err === 'seat' ? 'room_not_found' : r.err) })
    })
    s.on('disconnect', why => { seated.current = false; own.current.clear(); if (seat.current && why !== 'io client disconnect') { setStatus('lost'); setCursors({}); if (why === 'io server disconnect') stop('ended', 'room_not_found') } })
    s.on('members', (m: { hostId: string; members: RoomState['members']; left?: string }) => {
      const p = St.current; if (!p) return
      m.members.forEach(x => { if (x.id !== You.current && !p.members.some(y => y.id === x.id)) Say.current('joined', x.name) })
      m.members.forEach(x => { const o = p.members.find(y => y.id === x.id); if (o && x.id !== You.current && o.online !== x.online) Say.current(x.online ? 'cameBack' : 'dropped', x.name) })
      if (m.left) Say.current('left', m.left)
      if (m.hostId === You.current && p.hostId !== You.current) Say.current('hostNow')
      put(s2 => ({ ...s2, hostId: m.hostId, members: withMine(m.members) })); setCursors(c => Object.fromEntries(Object.entries(c).filter(([k]) => m.members.some(x => x.id === k && x.online))))
    })
    s.on('man', (m: { id: string; man: Man; manRev: number }) => put(q => ({ ...q, members: q.members.map(x => (x.id === m.id && m.manRev > x.manRev ? { ...x, man: m.man, manRev: m.manRev } : x)) })))
    s.on('room', (p: Partial<RoomState>) => { put(q => ({ ...q, ...p })) })
    s.on('ev', (e: { t: string; rev: number; item?: RoomItem; id?: string; ids?: string[]; tree?: RoomState['tree'] }) => {
      const q = St.current; if (!q) return
      if (e.rev !== q.rev + 1) return void sync()
      put(z => {
        const n = { ...z, rev: e.rev }
        if (e.t === 'add') n.items = [...z.items.filter(i => i.id !== e.item!.id), e.item!]
        if (e.t === 'set') n.items = z.items.map(i => (i.id === e.item!.id ? e.item! : i))
        if (e.t === 'del') n.items = z.items.filter(i => i.id !== e.id)
        if (e.t === 'order') n.items = [...e.ids!.map(i => z.items.find(x => x.id === i)!).filter(Boolean), ...z.items.filter(i => i.rev === 0 && !e.ids!.includes(i.id))]
        if (e.t === 'tree') n.tree = e.tree!
        return n
      })
    })
    s.on('cur', (c: { id: string; x: number; y: number; a?: number }) => setCursors(q => ({ ...q, [c.id]: { x: c.x, y: c.y, a: c.a, t: Date.now() } })))
    s.on('react', (r: { id: string; k: string }) => { const n = Date.now() + Math.random(); setFloats(f => [...f.slice(-10), { n, ...r }]); setTimeout(() => setFloats(f => f.filter(x => x.n !== n)), 2600) })
    // a new round of one game puts away the finished table of the other, or that table would stay in front of it
    s.on('war', (w: WarInfo) => { if (St.current?.town !== TOWN) return; setWar(w); if (w.phase !== 'done') setRace(null); if (w.phase !== 'done' && !w.looks.some(l => l.id === You.current)) Say.current('warOn') })
    s.on('race', (w: RaceInfo) => { if (St.current?.town !== TOWN) return; setRace(w); if (w.phase !== 'done') setWar(null); if (w.phase !== 'done' && !w.looks.some(l => l.id === You.current)) Say.current('raceOn') })
    s.on('race:snap', (q: RaceSnap, w: number) => raceTo.current?.(q, w))
    s.on('war:snap', (q: Snap) => snapTo.current?.(q))
    s.on('gone', (n: string) => { if (typeof n === 'string') ls.set(GONE, JSON.stringify([...notes(), n].slice(-12))) })
    s.on('ended', (why?: string) => stop('ended', why === 'out' ? 'out' : 'ended'))
    s.on('lostwar', () => { setWar(null); setRace(null); Say.current('warLost') })
    // Someone opened this very seat in another tab. Nothing is lost: step aside and offer to take it back.
    s.on('replaced', () => { seat.current = null; seated.current = false; forget.current(); release(); sock.current = null; s.disconnect(); setStatus('elsewhere'); setCursors({}) })
    s.on('seal', (t: string) => { const c = seat.current?.code; if (c && typeof t === 'string') ls.set(sealKey(c), t) })
    return s
  }
  const enter = async (ev: 'create' | 'join' | 'rejoin', body: Record<string, unknown>, name: string) => {
    setErr(''); setStatus('joining'); setSlow(false)
    const t = setTimeout(() => setSlow(true), 3500)
    try {
      const s = await open()
      if (!s.connected) await new Promise<void>((ok, no) => { const k = setTimeout(() => { s.off('connect', f); no(new Error('net')) }, 75000), f = () => { clearTimeout(k); ok() }; s.once('connect', f) })
      const r = await s.timeout(12000).emitWithAck(ev, body) as Entry
      if (r.ok) entered(r, name); else { if (ev === 'rejoin' && (r.err === 'seat' || r.err === 'room_not_found')) dropSeat(String(body.code), String(body.id)); /* «too many tries» is about the line, not about my place */ setStatus('idle'); setErr(r.err === 'name' ? 'name' : r.err) }
      return r.ok ? r.state.code : null
    } catch { sock.current?.disconnect(); sock.current = null; setStatus('idle'); setErr('net'); return null } finally { clearTimeout(t); setSlow(false) }
  }

  // ---------- tree edits: optimistic, one request in flight per item, safe to resend ----------
  /** Sent only from a seat. No answer, or a line that dropped, means it is sent again under the same id; the server applies an id once. */
  const fire = (id: string) => {
    const w = waiting.current.get(id), s = sock.current; if (!w || w.out || !s?.connected || !seated.current) return; w.out = true
    s.timeout(6000).emit('op', w.op, (e: Error | null, a: Ack) => {
      w.out = false; if (waiting.current.get(id) !== w) return
      if (e || (!a.ok && (a.err === 'rate' || a.err === 'seat'))) { setTimeout(() => fire(id), Math.min(5000, 500 + w.tries++ * 700)); return }
      waiting.current.delete(id); w.done(a); if (stale.current && !waiting.current.size) { stale.current = false; sync() }
    })
  }
  const send = (op: Op, done: (a: Ack) => void) => { waiting.current.set(op.id, { op, done, tries: 0, out: false }); fire(op.id) }
  resend.current = () => { for (const w of waiting.current.values()) w.out = false; for (const id of [...waiting.current.keys()]) fire(id); for (const id of [...next.current.keys()]) pump(id); if (mine.current) pushMan(); pushWish() }
  forget.current = () => { waiting.current.clear(); fly.current.clear(); next.current.clear(); undo.current = []; setUndoN(0); clearTimeout(mt.current); mt.current = 0; mine.current = null; wish.current = null }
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
  const pending = (t: Op['t'], id: string) => [...waiting.current.values()].some(w => w.op.t === t && 'item' in w.op && w.op.item === id)
  const rawAdd = (it: Item) => {
    put(s => ({ ...s, items: [...s.items.filter(i => i.id !== it.id), { ...it, rev: 0, by: You.current }] }))
    send({ id: newId(), t: 'add', item: it }, a => {
      if (!a.ok) { put(s => ({ ...s, items: s.items.filter(i => i.id !== it.id) })); if (a.err === 'limit') Say.current('e_limit'); return }
      // taken off again before the answer came: it stays off. Otherwise it goes where the room has it, after everything hung before it.
      if (pending('del', it.id)) return bump(a, s => s)
      bump(a, s => { const got = a.item!, i = s.items.findIndex(q => q.id === it.id); if (i >= 0 && pending('order', it.id)) return { ...s, items: s.items.map(q => (q.id === it.id ? got : q)) }; const l = s.items.filter(q => q.id !== it.id), n = l.findIndex(q => q.rev === 0); return { ...s, items: n < 0 ? [...l, got] : [...l.slice(0, n), got, ...l.slice(n)] } })
      pump(it.id)
    })
  }
  const rawDel = (id: string) => { next.current.delete(id); drop(id); put(s => ({ ...s, items: s.items.filter(i => i.id !== id) })); send({ id: newId(), t: 'del', item: id }, a => bump(a, s => s)) }
  const rawOrder = (id: string, d: number) => { put(s => ({ ...s, items: shift(s.items, id, d) as RoomItem[] })); send({ id: newId(), t: 'order', item: id, d }, a => bump(a, s => s)) }
  const rawSet = (id: string, p: Partial<Item>) => { setOvr(o => ({ ...o, [id]: { ...o[id], ...p } })); next.current.set(id, { ...next.current.get(id), ...p }); pump(id) }
  const lastSend = useRef(0)

  const mk = useRef({ k: '', t: 0 })
  /** Sent again until the server says yes, so a tunnel or a lift never undresses anybody. */
  const pushMan = () => {
    clearTimeout(mt.current); mt.current = 0; const m = mine.current, n = mseq.current, s = sock.current; if (!m || !s?.connected || !seated.current) return
    s.timeout(6000).emit('man', m, (e: Error | null, a?: { ok: boolean }) => { if (mseq.current !== n) return; if (!e && a?.ok) mine.current = null; else if (!mt.current) mt.current = window.setTimeout(pushMan, 700) })
  }
  const sendMan = (m: Man) => { mine.current = m; mseq.current++; put(s => ({ ...s, members: withMine(s.members) })); if (!mt.current) mt.current = window.setTimeout(pushMan, 220) }
  // Everyone stands in the same scene. `pals` are the snowmen on their spots; `scene` is that place seen from my seat, with my own snowman and pins in hand.
  const view = useMemo(() => {
    if (!state) return null
    const spots = crewStand(state.members.map(m => m.man)), items = state.items.map(i => (ovr[i.id] ? { ...i, ...ovr[i.id] } : i))
    const pals: Pal[] = state.members.map((m, n) => { const man = standAt(m.man, spots[n] ?? spots[0]); return { id: m.id, name: m.name, online: m.online, man, pins: pinsOut(items.filter(i => i.m && i.by === m.id), man) } })
    const me = pals.find(p => p.id === you) ?? pals[0]
    const scene: Scene = { v: 1, mode: 'both', bg: state.bg, snow: 'light', credit: true, man: me.man, tree: state.tree, text: DEFAULT_TEXT, items: [...items.filter(i => !i.m), ...me.pins] }
    return { pals, me, scene }
  }, [state, ovr, you])
  const scene = view?.scene, live = status === 'in'
  /** What is stored for a decoration: pins on me go back to the neutral pose, everything else as is. */
  const keep = (i: Item): Item => (i.m ? pinsIn([i], view!.me.man)[0] : i)
  const mineRaw = () => St.current?.members.find(m => m.id === You.current)?.man
  const roomCtl: Ctl | null = scene ? {
    scene, canUndo: undoN > 0, canRedo: false,
    patch: (f, key) => {
      if (!live) return; const n = f(scene)
      if (n.man !== scene.man) {
        const was = mineRaw()!, now: Man = { ...n.man, x: was.x, y: was.y, s: was.s }, t = Date.now(), join = !!key && mk.current.k === key && t - mk.current.t < 900
        const old = St.current!.items.filter(i => i.m && i.by === You.current), H = { x: 0.5, y: 0.775, s: 1 }
        mk.current = { k: key ?? '', t }; sendMan(now)
        followMan(old, { ...was, ...H }, { ...now, ...H }).forEach((i, q) => { if (i !== old[q]) rawSet(i.id, { x: i.x, y: i.y, a: i.a }) })
        if (!join) pushUndo(() => { sendMan(was); old.forEach(i => St.current?.items.some(x => x.id === i.id) && rawSet(i.id, { x: i.x, y: i.y, a: i.a })) })
      }
      if (n.tree === scene.tree) return
      const was = scene.tree, d = Object.fromEntries(Object.entries(n.tree).filter(([k, v]) => k !== 'a' && (was as unknown as Record<string, unknown>)[k] !== v))
      if (!Object.keys(d).length) return
      const back = Object.fromEntries(Object.keys(d).map(k => [k, (was as unknown as Record<string, unknown>)[k]])), go = (p: object) => { put(s => ({ ...s, tree: { ...s.tree, ...p } })); send({ id: newId(), t: 'tree', p }, a => bump(a, s => s)) }
      go(d); pushUndo(() => go(back))
    },
    add: i => { if (!live) return ''; const id = newId(); rawAdd(keep({ ...i, id })); pushUndo(() => rawDel(id)); return id },
    move: (id, p, final) => {
      if (!live) return; const it = scene.items.find(i => i.id === id); if (!it) return
      start.current[id] ??= keep(it)
      const n = keep({ ...it, ...p }), q: Partial<Item> = { x: n.x, y: n.y, s: n.s, r: n.r, f: n.f, t: !!n.t, m: !!n.m, h: !!n.h, u: !!n.u, bk: !!n.bk, ...(n.a === undefined ? {} : { a: n.a }), ...(n.c ? { c: n.c } : {}) }
      const t = Date.now()
      if (final || t - lastSend.current > 110) { lastSend.current = t; rawSet(id, q) } else setOvr(o => ({ ...o, [id]: { ...o[id], ...q } }))
      if (final) { const a = start.current[id]; delete start.current[id]; pushUndo(() => rawSet(id, { x: a.x, y: a.y, s: a.s, r: a.r, f: a.f, t: !!a.t, m: !!a.m, h: !!a.h, u: !!a.u, bk: !!a.bk, ...(a.a === undefined ? {} : { a: a.a }), ...(a.c ? { c: a.c } : {}) })) }
    },
    remove: id => { if (!live) return; const i = scene.items.find(x => x.id === id); if (!i) return; const k = keep(i); rawDel(id); /* the same name again, so the steps before this one still find it */ pushUndo(() => { const r = k as RoomItem; rawAdd({ id, k: r.k, x: r.x, y: r.y, s: r.s, r: r.r, f: r.f, ...(r.t ? { t: true, a: r.a } : r.m ? { m: true, a: r.a } : {}), ...(r.c ? { c: r.c } : {}), ...(r.u ? { u: true } : {}), ...(r.bk ? { bk: true } : {}) }) }) },
    order: (id, d) => { if (!live) return; const l = St.current!.items, i = l.findIndex(q => q.id === id), j = Math.max(0, Math.min(l.length - 1, i + d)); if (i < 0 || j === i) return; rawOrder(id, j - i); pushUndo(() => rawOrder(id, i - j)) },
    undo: () => { mk.current.k = ''; const f = undo.current.pop(); setUndoN(undo.current.length); f?.() }
  } : null

  const curT = useRef(0)
  /** One steady object, so the battle view is never rebuilt by a render. */
  const line = useMemo<WarLine>(() => ({ onSnap: f => { snapTo.current = f }, steer: (n, x, y, d = 0, a = 0) => { const s = sock.current; if (!s) return; const q = [n, Math.round(x * 100) / 100, Math.round(y * 100) / 100, d, Math.round(a)] as const; if (d !== slides.current) { slides.current = d; s.emit('war:in', ...q) } else s.volatile.emit('war:in', ...q) }, toss: (a, hand = 0, far = 0) => sock.current?.emit('war:throw', Math.round(a * 10) / 10, hand, Math.round(far)), power: () => { sock.current?.emit('war:power', ++pows.current) }, quit: () => sock.current?.emit('war:quit'), here: () => sock.current?.emit('war:here'), ping: () => rtt.current }), [])
  const raceLine = useMemo<RaceLine>(() => ({ onSnap: f => { raceTo.current = f }, send: (c, l) => sock.current?.volatile.emit('race:in', c, l), here: () => sock.current?.emit('race:here'), quit: () => sock.current?.emit('race:quit'), ping: () => rtt.current }), [])
  const going = (war && war.phase !== 'done' ? war.id : '') + (race && race.phase !== 'done' ? race.id : '')
  useEffect(() => { if (!going) return; const f = () => { const t = performance.now(); sock.current?.volatile.emit('t', () => { rtt.current += (Math.min(900, performance.now() - t) - rtt.current) * 0.4 }) }; f(); const i = setInterval(f, 1000); return () => clearInterval(i) }, [going])
  useEffect(() => { const t = setInterval(() => setCursors(c => { const n = Object.fromEntries(Object.entries(c).filter(([, v]) => Date.now() - v.t < 6000)); return Object.keys(n).length === Object.keys(c).length ? c : n }), 2000); return () => { clearInterval(t); sock.current?.disconnect(); sock.current = null } }, [])
  return {
    status, err, state, you, slow, cursors, floats, roomCtl, pals: view?.pals ?? [], setErr, /** puts away what was said about the last room */ clear: () => { setStatus('idle'); setErr('') },
    create: (name: string, man: Man) => enter('create', { name, man }, name),
    join: (code: string, name: string, man: Man) => enter('join', { code, name, man }, name),
    resume: (code: string, s = tabSeat(code)) => (s ? enter('rejoin', { code, id: s.id, key: s.key, seal: ls.get(sealKey(code)) ?? undefined }, s.name) : Promise.resolve(null)),
    rename: (n: string) => { const name = n.trim(); if (!name) return; ls.set('thaljati:name', name); if (seat.current) { seat.current.name = name; keepSeat(seat.current.code, { id: seat.current.id, key: seat.current.key, name }) } want({ name }) },
    leave: () => { const s = sock.current; let gone = false; const end = () => { if (gone) return; gone = true; if (sock.current === s) stop('idle') /* never the line of the room opened after this one */ }; if (s?.connected) s.emit('leave', end); setTimeout(end, 400) },
    end: () => sock.current?.emit('end', () => undefined),
    kick: (id: string) => new Promise<Ack>(ok => sock.current?.emit('kick', id, ok)),
    consent: (v: boolean) => want({ inCard: v }),
    host: (p: Partial<Pick<RoomState, 'bg' | 'greet' | 'shut' | 'mode' | 'game' | 'fill' | 'skill'>>) => new Promise<Ack>(ok => sock.current?.emit('host', p, ok)),
    cursor: (x: number, y: number, a?: number) => { const t = Date.now(); if (t - curT.current < 70) return; curT.current = t; sock.current?.volatile.emit('cur', { x, y, a }) },
    war, line, closeWar: () => setWar(null), race, raceLine, closeRace: () => setRace(null),
    track: (v: TrackId | 'any' | '') => pick('track', 'track', v),
    ride: (v: number) => pick('ride', 'ride', v),
    startRace: () => new Promise<Ack>(ok => sock.current?.emit('race:start', ok)),
    ready: (v: boolean) => pick('ready', 'ready', v),
    vote: (v: MapId | 'any' | '') => pick('vote', 'vote', v),
    side: (v: 0 | 1) => pick('team', 'side', v),
    startWar: () => new Promise<Ack>(ok => sock.current?.emit('war:start', ok)),
    react: (k: string) => sock.current?.emit('react', k),
    /** What is pinned on my own snowman comes in with him. */
    pinUp: (l: Item[]) => { if (St.current?.items.some(i => i.by === You.current)) return; for (const i of l.slice(0, LIMITS.pins)) rawAdd({ ...i, id: newId() }) }
  }
}
export type RoomApi = ReturnType<typeof useRoom>
