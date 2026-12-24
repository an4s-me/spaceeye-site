import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { BGS } from '../shared/ids'
import { cleanItem, cleanMan, cleanText, cleanTree, DEFAULT_MAN, DEFAULT_TREE, LIMITS, type Man } from '../shared/scene'
import { ROOM_TREE } from '../shared/scene'
import type { Ack, Member, Op, RoomItem, RoomState } from '../shared/protocol'

const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
export const MAX_MEMBERS = 6
export type Conf = { idleMs: number; maxMs: number; graceMs: number; hostMs: number; maxRooms: number }
export const CONF: Conf = { idleMs: 2 * 3600e3, maxMs: 8 * 3600e3, graceMs: 10 * 60e3, hostMs: 20e3, maxRooms: 2000 }

type Seat = Member & { key: Buffer; sid: string | null; offAt: number; seen: Map<string, Ack> }
export type Room = { code: string; bg: string; greet: number; hostId: string; rev: number; tree: RoomState['tree']; items: RoomItem[]; seats: Seat[]; born: number; touched: number }
export type Fail = { ok: false; err: string }
const no = (err: string): Fail => ({ ok: false, err })

/** In-memory authority for every room. No socket code here, so it can be tested directly. */
export class Rooms {
  rooms = new Map<string, Room>()
  constructor(public conf: Conf = CONF, private now = () => Date.now()) {}

  private code() { let c = ''; do { c = Array.from({ length: 8 }, () => ABC[randomInt(ABC.length)]).join('') } while (this.rooms.has(c)); return c }
  private seat(name: unknown, man: unknown, sid: string): { seat: Seat; key: string } | null {
    const n = cleanText(name, LIMITS.member); if (!n) return null
    const key = randomBytes(18).toString('base64url')
    return { key, seat: { id: randomBytes(6).toString('base64url'), name: n, online: true, inCard: true, man: cleanMan(man, DEFAULT_MAN), manRev: 0, key: Buffer.from(key), sid, offAt: 0, seen: new Map() } }
  }
  create(name: unknown, man: unknown, sid: string) {
    if (this.rooms.size >= this.conf.maxRooms) return no('rate')
    const s = this.seat(name, man, sid); if (!s) return no('name')
    const t = this.now(), r: Room = { code: this.code(), bg: 'shan', greet: 7, hostId: s.seat.id, rev: 0, tree: { ...DEFAULT_TREE, ...ROOM_TREE }, items: [], seats: [s.seat], born: t, touched: t }
    this.rooms.set(r.code, r)
    return { ok: true as const, room: r, seat: s.seat, key: s.key }
  }
  join(code: unknown, name: unknown, man: unknown, sid: string) {
    const r = this.find(code); if (!r) return no('room_not_found')
    if (r.seats.length >= MAX_MEMBERS) { const i = r.seats.findIndex(s => !s.online && this.now() - s.offAt > 60e3); if (i < 0) return no('room_full'); r.seats.splice(i, 1) }
    const s = this.seat(name, man, sid); if (!s) return no('name')
    r.seats.push(s.seat); this.touch(r)
    return { ok: true as const, room: r, seat: s.seat, key: s.key }
  }
  rejoin(code: unknown, id: unknown, key: unknown, sid: string) {
    const r = this.find(code); if (!r) return no('room_not_found')
    const s = r.seats.find(x => x.id === id), k = Buffer.from(typeof key === 'string' ? key : '')
    if (!s || k.length !== s.key.length || !timingSafeEqual(k, s.key)) return no('seat')
    const old = s.sid; s.sid = sid; s.online = true; s.offAt = 0; this.touch(r)
    return { ok: true as const, room: r, seat: s, key: key as string, old: old === sid ? null : old }
  }
  find(code: unknown) { const r = typeof code === 'string' ? this.rooms.get(code) : undefined; if (r && this.expired(r)) { this.rooms.delete(r.code); return undefined } return r }
  private expired(r: Room) { const t = this.now(); return t - r.touched > this.conf.idleMs || t - r.born > this.conf.maxMs }
  private touch(r: Room) { r.touched = this.now() }

  /** A snowman takes his pins with him. The revision bump makes everyone fetch a fresh copy. */
  private strip(r: Room) { const n = r.items.length; r.items = r.items.filter(i => !i.m || r.seats.some(x => x.id === i.by)); if (r.items.length !== n) r.rev++ }
  leave(r: Room, s: Seat) { r.seats = r.seats.filter(x => x !== s); this.strip(r); if (!r.seats.length) { this.rooms.delete(r.code); return null } return s.id === r.hostId ? this.handoff(r) : null }
  drop(r: Room, s: Seat, sid: string) { if (s.sid !== sid) return false; s.sid = null; s.online = false; s.offAt = this.now(); return true }
  handoff(r: Room) { const n = r.seats.find(x => x.online && x.id !== r.hostId) ?? (r.seats.some(x => x.id === r.hostId) ? null : r.seats[0]); if (n) r.hostId = n.id; return n ? n.id : null }
  /** Periodic housekeeping: expiry, absent members, host handoff. Returns what changed. */
  sweep() {
    const dead: Room[] = [], changed: Room[] = [], t = this.now()
    for (const r of this.rooms.values()) {
      if (this.expired(r)) { dead.push(r); this.rooms.delete(r.code); continue }
      const n = r.seats.length; r.seats = r.seats.filter(s => s.online || t - s.offAt < this.conf.graceMs)
      if (!r.seats.length) { this.rooms.delete(r.code); continue }
      if (r.seats.length !== n) this.strip(r)
      const h = r.seats.find(s => s.id === r.hostId)
      const moved = !h || (!h.online && t - h.offAt > this.conf.hostMs && r.seats.some(s => s.online)) ? this.handoff(r) : null
      if (moved || r.seats.length !== n) changed.push(r)
    }
    return { dead, changed }
  }
  setMan(r: Room, s: Seat, man: unknown) { s.man = cleanMan(man, s.man); s.manRev++; this.touch(r); return { id: s.id, man: s.man, manRev: s.manRev } }
  rename(r: Room, s: Seat, v: unknown): Ack { const n = cleanText(v, LIMITS.member); if (!n) return no('name'); s.name = n; this.touch(r); return { ok: true } }
  consent(r: Room, s: Seat, v: unknown) { s.inCard = v === true; this.touch(r) }
  hostSet(r: Room, s: Seat, p: Record<string, unknown>): Ack {
    if (s.id !== r.hostId) return no('host_only')
    if (typeof p.bg === 'string' && (BGS as readonly string[]).includes(p.bg)) r.bg = p.bg
    if (Number.isInteger(p.greet) && (p.greet as number) >= -1 && (p.greet as number) < 10) r.greet = p.greet as number
    this.touch(r); return { ok: true }
  }
  /** Shared tree edits. Idempotent by op id; `set` carries the item revision it was based on. */
  op(r: Room, s: Seat, raw: unknown): { ack: Ack; ev?: object } {
    const o = (raw && typeof raw === 'object' ? raw : {}) as Op & Record<string, unknown>
    if (typeof o.id !== 'string' || !/^[\w-]{4,40}$/.test(o.id)) return { ack: no('bad') }
    const seen = s.seen.get(o.id); if (seen) return { ack: seen }
    const res = this.apply(r, s, o)
    s.seen.set(o.id, res.ack); if (s.seen.size > 200) s.seen.delete(s.seen.keys().next().value!)
    if (res.ack.ok) this.touch(r)
    return res
  }
  private apply(r: Room, s: Seat, o: Op): { ack: Ack; ev?: object } {
    const idx = 'item' in o && typeof o.item === 'string' ? r.items.findIndex(i => i.id === o.item) : -1
    switch (o.t) {
      case 'add': {
        const it = cleanItem(o.item); if (!it) return { ack: no('bad') }
        if (r.items.length >= LIMITS.roomItems) return { ack: no('limit') }
        if (r.items.some(i => i.id === it.id)) return { ack: no('exists') }
        const item: RoomItem = { ...it, rev: 1, by: s.id }; r.items.push(item)
        return { ack: { ok: true, rev: ++r.rev, item }, ev: { t: 'add', item, rev: r.rev } }
      }
      case 'set': {
        if (idx < 0) return { ack: { ok: false, err: 'gone', item: null } }
        const c = r.items[idx]; if (c.m && c.by !== s.id) return { ack: no('bad') }; if (c.rev !== o.rev) return { ack: { ok: false, err: 'conflict', item: c } }
        const p = (o.p ?? {}) as Record<string, unknown>, it = cleanItem({ ...c, ...p, id: c.id, k: c.k }); if (!it) return { ack: no('bad') }
        const item: RoomItem = { ...it, rev: c.rev + 1, by: it.m ? s.id : c.by }; r.items[idx] = item
        return { ack: { ok: true, rev: ++r.rev, item }, ev: { t: 'set', item, rev: r.rev } }
      }
      case 'del': if (idx < 0) return { ack: { ok: true, rev: r.rev } }; if (r.items[idx].m && r.items[idx].by !== s.id) return { ack: no('bad') }; r.items.splice(idx, 1); return { ack: { ok: true, rev: ++r.rev }, ev: { t: 'del', id: o.item, rev: r.rev } }
      case 'order': { const j = idx + (o.d === 1 ? 1 : -1); if (idx < 0 || j < 0 || j >= r.items.length) return { ack: { ok: true, rev: r.rev } }; [r.items[idx], r.items[j]] = [r.items[j], r.items[idx]]; return { ack: { ok: true, rev: ++r.rev }, ev: { t: 'order', ids: r.items.map(i => i.id), rev: r.rev } } }
      case 'tree': r.tree = { ...cleanTree({ ...r.tree, ...(o.p && typeof o.p === 'object' ? o.p : {}) }, r.tree), ...ROOM_TREE, a: 0 }; return { ack: { ok: true, rev: ++r.rev }, ev: { t: 'tree', tree: r.tree, rev: r.rev } }
      default: return { ack: no('bad') }
    }
  }
  /** What members may see. Seat keys and socket ids never leave the server. */
  view(r: Room): RoomState {
    return { code: r.code, bg: r.bg, greet: r.greet, hostId: r.hostId, rev: r.rev, tree: r.tree, items: r.items, members: r.seats.map(({ id, name, online, inCard, man, manRev }) => ({ id, name, online, inCard, man, manRev })) }
  }
}
/** Token bucket. */
export class Bucket { private n: number; private t = Date.now(); constructor(private cap: number, private per: number) { this.n = cap } take(k = 1) { const t = Date.now(); this.n = Math.min(this.cap, this.n + ((t - this.t) / 1000) * this.per); this.t = t; if (this.n < k) return false; this.n -= k; return true } get full() { return this.n + ((Date.now() - this.t) / 1000) * this.per >= this.cap } }
