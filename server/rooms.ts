import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { BGS } from '../shared/ids'
import { cleanItem, cleanMan, cleanText, cleanTree, DEFAULT_MAN, DEFAULT_TREE, LIMITS } from '../shared/scene'
import { ROOM_TREE } from '../shared/scene'
import { TOWN, War, type Look } from '../shared/war'
import { isMap, MAPS, type MapId } from '../shared/maps'
import { Heat, Race, RIDES } from '../shared/race'
import { botLooks, Robots, skillOf } from '../shared/racer'
import { isTrack, TRACKS, type TrackId } from '../shared/track'
import { starterOf, type Ack, type Member, type Op, type RoomItem, type RoomState } from '../shared/protocol'

const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
export const MAX_MEMBERS = 6
export type Conf = { idleMs: number; maxMs: number; graceMs: number; hostMs: number; maxRooms: number }
export const CONF: Conf = { idleMs: 2 * 3600e3, maxMs: 8 * 3600e3, graceMs: 45 * 60e3, hostMs: 20e3, maxRooms: 2000 }

const hash = (k: string) => createHash('sha256').update(k).digest()
/** One person in one browser tab. The id is public, the key is known only to that tab, and neither has anything to do with the room code. */
type Seat = Member & { key: Buffer; sid: string | null; offAt: number; seen: Map<string, Ack> }
export type Room = { code: string; bg: string; greet: number; /** the host closed the door: nobody new comes in */ shut: boolean; hostId: string; rev: number; tree: RoomState['tree']; items: RoomItem[]; seats: Seat[]; born: number; touched: number; sealed: number; war: War | null; /** every man for himself, or red against blue */ mode: 'ffa' | 'team'; /** where the last round was, so chance does not go there twice running */ was: MapId | null; game: 'war' | 'race'; fill: boolean; skill: 0 | 1 | 2; heat: Heat | null; /** the last circuit */ ran: TrackId | null }
const NEW = { game: 'war' as const, fill: true, skill: 0 as const, heat: null, ran: null }
export type Fail = { ok: false; err: string }
const no = (err: string): Fail => ({ ok: false, err })

/** In-memory authority for every room. No socket code here, so it can be tested directly. */
export class Rooms {
  rooms = new Map<string, Room>()
  /** Rooms their host closed. A sealed copy on somebody's phone must not open them again. */
  private closed = new Map<string, number>()
  constructor(public conf: Conf = CONF, private now = () => Date.now(), private secret = randomBytes(32).toString('hex')) {}
  /** Two friends with one name would be impossible to tell apart on the card. */
  private freeName(r: Room | null, n: string, self = '') { let k = n, i = 2; const f = (v: string) => v.normalize('NFKC').replace(/[\s\u0640\u200c\u200d\p{M}]/gu, '').toLowerCase(); while (r?.seats.some(s => s.id !== self && f(s.name) === f(k))) k = `${[...n].slice(0, LIMITS.member - 2).join('')} ${i++}`; return k }

  private code() { let c = ''; do { c = Array.from({ length: 8 }, () => ABC[randomInt(ABC.length)]).join('') } while (this.rooms.has(c)); return c }
  private seat(r: Room | null, name: unknown, man: unknown, sid: string, fits: boolean): { seat: Seat; key: string } | null {
    const n = cleanText(name, LIMITS.member); if (!n) return null
    const key = randomBytes(18).toString('base64url')
    return { key, seat: { id: randomBytes(6).toString('base64url'), name: this.freeName(r, n), online: true, inCard: true, man: cleanMan(man, DEFAULT_MAN), manRev: 0, key: hash(key), sid, offAt: 0, seen: new Map(), ...(fits ? {} : { old: true as const }) } }
  }
  create(name: unknown, man: unknown, sid: string, fits = true) {
    if (this.rooms.size >= this.conf.maxRooms) return no('rate')
    const s = this.seat(null, name, man, sid, fits); if (!s) return no('name')
    const t = this.now(), r: Room = { code: this.code(), bg: 'shan', greet: 7, shut: false, hostId: s.seat.id, rev: 0, tree: { ...DEFAULT_TREE, ...ROOM_TREE }, items: [], seats: [s.seat], born: t, touched: t, sealed: 0, war: null, mode: 'ffa', was: null, ...NEW }
    this.rooms.set(r.code, r)
    return { ok: true as const, room: r, seat: s.seat, key: s.key }
  }
  join(code: unknown, name: unknown, man: unknown, sid: string, fits = true) {
    const r = this.find(code); if (!r) return no('room_not_found')
    if (r.shut) return no('shut')
    const s = this.seat(r, name, man, sid, fits); if (!s) return no('name')
    // A full room makes way only for somebody who has been gone a while, the longest gone first and the host last
    if (r.seats.length >= MAX_MEMBERS) { const out = r.seats.filter(x => !x.online && this.now() - x.offAt > 60e3).sort((a, b) => +(a.id === r.hostId) - +(b.id === r.hostId) || a.offAt - b.offAt)[0]; if (!out) return no('room_full'); r.seats = r.seats.filter(x => x !== out); this.strip(r) }
    // the crown passes to someone who was already here, never to whoever just walked in
    if (!r.seats.some(x => x.id === r.hostId)) r.hostId = (r.seats.find(x => x.online) ?? r.seats[0] ?? s.seat).id
    if (r.mode === 'team') s.seat.team = r.seats.filter(x => x.team === 1).length * 2 < r.seats.length ? 1 : 0; r.seats.push(s.seat); this.touch(r)
    return { ok: true as const, room: r, seat: s.seat, key: s.key }
  }
  rejoin(code: unknown, id: unknown, key: unknown, sid: string, fits = true) {
    const r = this.find(code); if (!r) return no('room_not_found')
    const s = r.seats.find(x => x.id === id), k = hash(typeof key === 'string' ? key : '')
    if (!s || !timingSafeEqual(k, s.key)) return no('seat')
    const old = s.sid; s.sid = sid; s.online = true; s.offAt = 0; if (fits) delete s.old; else { s.old = true; s.ready = false }
    // an old page in a running round cannot see it, so its player counts as away there
    r.war?.online(s.id, fits); r.heat?.R.online(s.id, fits); r.heat?.back(s.id); this.touch(r)
    return { ok: true as const, room: r, seat: s, key: key as string, old: old === sid ? null : old }
  }
  find(code: unknown) { const r = typeof code === 'string' ? this.rooms.get(code) : undefined; if (r && this.expired(r)) { this.rooms.delete(r.code); return undefined } return r }
  private expired(r: Room) { const t = this.now(); return t - r.touched > this.conf.idleMs || t - r.born > this.conf.maxMs }
  private touch(r: Room) { r.touched = this.now() }

  /** A snowman takes his pins with him. The revision bump makes everyone fetch a fresh copy. */
  private strip(r: Room) { const n = r.items.length; r.items = r.items.filter(i => !i.m || r.seats.some(x => x.id === i.by)); if (r.items.length !== n) r.rev++ }
  leave(r: Room, s: Seat) { r.war?.quit(s.id); r.heat?.R.quit(s.id); r.seats = r.seats.filter(x => x !== s); this.strip(r); this.touch(r); return s.id === r.hostId ? this.handoff(r) : null }
  drop(r: Room, s: Seat, sid: string) { if (s.sid !== sid) return false; s.sid = null; s.online = false; s.offAt = this.now(); r.war?.online(s.id, false); r.heat?.R.online(s.id, false); r.heat?.back(s.id); return true }
  handoff(r: Room) { const n = r.seats.find(x => x.online && x.id !== r.hostId) ?? (r.seats.some(x => x.id === r.hostId) ? null : r.seats[0]); if (n) r.hostId = n.id; return n ? n.id : null }
  /** Periodic housekeeping: expiry, absent members, host handoff. Returns what changed. */
  sweep() {
    const dead: Room[] = [], changed: Room[] = [], t = this.now()
    for (const r of this.rooms.values()) {
      if (this.expired(r)) { dead.push(r); this.rooms.delete(r.code); continue }
      const n = r.seats.length; r.seats = r.seats.filter(s => s.online || t - s.offAt < this.conf.graceMs)
      if (r.seats.length !== n) this.strip(r)
      // An empty room waits for someone to open the link again, until it expires
      if (!r.seats.length) continue
      const h = r.seats.find(s => s.id === r.hostId)
      const moved = !h || (!h.online && t - h.offAt > this.conf.hostMs && r.seats.some(s => s.online)) ? this.handoff(r) : null
      if (moved) this.touch(r) // so that everybody soon holds a copy that names the new host
      if (moved || r.seats.length !== n) changed.push(r)
    }
    for (const [c, born] of this.closed) if (t - born > this.conf.maxMs) this.closed.delete(c)
    return { dead, changed }
  }
  /** The host shows somebody out. His seat and key are gone; the door can be shut behind him. */
  kick(r: Room, s: Seat, id: unknown) { const x = s.id === r.hostId && id !== s.id ? r.seats.find(q => q.id === id) : undefined; if (x) this.leave(r, x); return x ?? null }
  /** The host ends it for everybody, for good. */
  end(r: Room, s: Seat) { if (s.id !== r.hostId) return false; this.rooms.delete(r.code); this.closed.set(r.code, r.born); return true }
  /** A signed note that this room was closed. Everybody who was in keeps one and shows it when he comes back, so a server that forgot everything learns it again. */
  receipt(r: { code: string; born: number }) { const b = `${r.code}.${r.born}`; return `${b}.${this.sign('closed:' + b)}` }
  /** Takes such notes back. Returns rooms that somebody had opened again in the meantime; they are closed now. */
  recall(notes: unknown): Room[] {
    const out: Room[] = []; if (!Array.isArray(notes)) return out
    for (const n of notes.slice(0, 12)) { const [code, born, sig, more] = typeof n === 'string' ? n.split('.') : [], want = this.sign(`closed:${code}.${born}`), t = Number(born); if (!sig || more !== undefined || sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want)) || this.now() - t > this.conf.maxMs) continue
      this.closed.set(code, t); const r = this.rooms.get(code); if (r && r.born === t) { this.rooms.delete(code); out.push(r) } }
    return out
  }
  // ---------- surviving a restart ----------
  // The host machine sleeps when nobody is connected and forgets everything. Members keep a sealed copy of the room; only this server can have written it.
  private sign(b: string) { return createHmac('sha256', this.secret).update(b).digest('base64url') }
  seal(r: Room) { r.sealed = this.now(); const { code, bg, greet, shut, hostId, rev, tree, items, born } = r, b = Buffer.from(JSON.stringify({ at: r.sealed, code, bg, greet, shut, hostId, rev, tree, items, born, seats: r.seats.map(({ id, name, inCard, man, manRev, key }) => ({ id, name, inCard, man, manRev, key: key.toString('base64url') })) })).toString('base64url'); return b + '.' + this.sign(b) }
  /** Brings a room back after a restart. The server has no lasting memory of its own, so it cannot know whether the host closed the room meanwhile. Only the host's own seat, proved with its key, may open it again: whoever closes a room gives that up. */
  revive(token: unknown, id?: unknown, key?: unknown): Room | Fail {
    const [b, sig, more] = typeof token === 'string' ? token.split('.') : [], want = b ? this.sign(b) : ''
    if (!b || !sig || more !== undefined || sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return no('bad')
    const o = JSON.parse(Buffer.from(b, 'base64url').toString()) as Omit<Room, 'seats' | 'touched' | 'sealed' | 'war' | 'mode' | 'was' | 'game' | 'fill' | 'skill' | 'heat' | 'ran'> & { at?: number; seats: (Member & { key: string })[] }, t = this.now()
    const live = this.find(o.code); if (live) return live
    if (this.closed.has(o.code)) return no('room_not_found')
    // a copy older than a room may lie quiet is as gone as the room itself
    if (t - o.born > this.conf.maxMs || t - (o.at ?? o.born) > this.conf.idleMs || this.rooms.size >= this.conf.maxRooms) return no('room_not_found')
    const h = o.seats.find(s => s.id === o.hostId), k = hash(typeof key === 'string' ? key : ''); if (!h || id !== h.id || !timingSafeEqual(k, Buffer.from(h.key, 'base64url'))) return no('wait_host')
    const dy = ROOM_TREE.y - o.tree.y; if (dy) { o.tree = { ...o.tree, ...ROOM_TREE }; o.items = o.items.map(i => (i.t ? { ...i, y: i.y + dy } : i)) }
    const { at: _at, ...kept } = o, r: Room = { ...kept, shut: o.shut === true, war: null, mode: 'ffa', was: null, ...NEW, touched: t, sealed: t, seats: o.seats.map(s => ({ ...s, key: Buffer.from(s.key, 'base64url'), online: false, sid: null, offAt: t, seen: new Map() })) }
    this.rooms.set(r.code, r); return r
  }
  setMan(r: Room, s: Seat, man: unknown) { s.man = cleanMan(man, s.man); s.manRev++; this.touch(r); return { id: s.id, man: s.man, manRev: s.manRev } }
  // ---------- snow war ----------
  private starter(r: Room) { return starterOf({ hostId: r.hostId, members: r.seats }) }
  ready(r: Room, s: Seat, v: unknown) { s.ready = v === true && !s.old; this.touch(r) }
  /** Host only, two or more ready people who are really here. Everyone fights as the snowman he dressed, pins and all. */
  startWar(r: Room, s: Seat): Ack {
    if (s.old) return no('old'); if (s.id !== this.starter(r)) return no('host_only')
    if (this.busy(r)) return no('war_on')
    const go = r.seats.filter(x => x.ready && x.online && !x.old); if (go.length < 2) return no('war_two')
    const looks: Look[] = go.map(x => ({ id: x.id, name: x.name, man: { ...x.man, a: 0 }, pins: r.items.filter(i => i.m && i.by === x.id && !i.h).map(({ rev: _r, by: _b, ...i }) => i) }))
    if (r.mode === 'team') { const side = go.map(x => x.team ?? 0), n = () => side.filter(v => v).length; for (let i = go.length - 1; i >= 0 && Math.abs(go.length - 2 * n()) > 1; i--) if (side[i] === (2 * n() > go.length ? 1 : 0)) side[i] = side[i] ? 0 : 1; looks.forEach((l, i) => { l.team = side[i]; go[i].team = side[i] }) }
    const map = this.pickMap(r, go); r.was = map; r.war = new War(randomBytes(5).toString('base64url'), looks, Math.random, map); r.seats.forEach(x => { x.ready = false }); this.touch(r); return { ok: true }
  }
  busy(r: Room) { return (!!r.war && r.war.phase !== 'done') || (!!r.heat && r.heat.R.phase !== 'done') }
  // ---------- the race ----------
  /** One ready person is enough when robots fill the grid; they are drawn and named as robots. */
  startRace(r: Room, s: Seat): Ack {
    if (s.old) return no('old'); if (s.id !== this.starter(r)) return no('host_only')
    if (this.busy(r)) return no('war_on')
    const go = r.seats.filter(x => x.ready && x.online && !x.old); if (go.length < (r.fill ? 1 : 2)) return no(r.fill ? 'race_one' : 'war_two')
    const looks = go.map(x => ({ id: x.id, name: x.name, man: { ...x.man, a: 0 }, pins: r.items.filter(i => i.m && i.by === x.id && !i.h).map(({ rev: _r, by: _b, ...i }) => i), ride: x.ride ?? 0 }))
    const track = this.pickTrack(r, go), R = new Race({ id: randomBytes(5).toString('base64url'), looks: [...looks, ...(r.fill ? botLooks(MAX_MEMBERS - go.length, go[0].ride ?? 0) : [])], track }); R.mind = new Robots(skillOf(r.skill)).drive; r.ran = track; r.heat = new Heat(R); r.seats.forEach(x => { x.ready = false }); this.touch(r); return { ok: true }
  }
  private pickTrack(r: Room, go: Seat[]): TrackId { const n = new Map<string, number>(); go.forEach(x => { if (x.track) n.set(x.track, (n.get(x.track) ?? 0) + 1) }); const top = Math.max(0, ...n.values()), l = [...n].filter(q => q[1] === top).map(q => q[0]), one = l.length ? l[randomInt(l.length)] : 'any'; if (isTrack(one)) return one; const rest = TRACKS.filter(m => m !== r.ran); return rest[randomInt(rest.length)] }
  track(r: Room, s: Seat, v: unknown) { s.track = isTrack(v) || v === 'any' ? v : ''; this.touch(r) }
  ride(r: Room, s: Seat, v: unknown) { s.ride = Number.isInteger(v) && (v as number) >= 0 && (v as number) < RIDES ? (v as number) : 0; this.touch(r) }
  /** The map most of those who play asked for. Equal votes are settled by lot; no votes, or a vote for chance, draw any map but the last one. */
  private pickMap(r: Room, go: Seat[]): MapId { const n = new Map<string, number>(); go.forEach(x => { if (x.vote) n.set(x.vote, (n.get(x.vote) ?? 0) + 1) }); const top = Math.max(0, ...n.values()), l = [...n].filter(q => q[1] === top).map(q => q[0]), one = l.length ? l[randomInt(l.length)] : 'any'; if (isMap(one)) return one; const rest = MAPS.filter(m => m !== r.was); return rest[randomInt(rest.length)] }
  vote(r: Room, s: Seat, v: unknown) { s.vote = isMap(v) || v === 'any' ? v : ''; this.touch(r) }
  side(r: Room, s: Seat, v: unknown) { s.team = v === 1 ? 1 : 0; this.touch(r) }
  rename(r: Room, s: Seat, v: unknown): Ack { const n = cleanText(v, LIMITS.member); if (!n) return no('name'); s.name = this.freeName(r, n, s.id); this.touch(r); return { ok: true } }
  consent(r: Room, s: Seat, v: unknown) { s.inCard = v === true; this.touch(r) }
  hostSet(r: Room, s: Seat, p: Record<string, unknown>): Ack {
    const games = ['game', 'fill', 'skill', 'mode'].some(k => k in p), rest = ['bg', 'greet', 'shut'].some(k => k in p)
    if (games && s.old) return no('old'); if ((games && s.id !== this.starter(r)) || ((rest || !games) && s.id !== r.hostId)) return no('host_only')
    if (typeof p.bg === 'string' && (BGS as readonly string[]).includes(p.bg)) r.bg = p.bg
    if (Number.isInteger(p.greet) && (p.greet as number) >= -1 && (p.greet as number) < 10) r.greet = p.greet as number
    if (typeof p.shut === 'boolean') r.shut = p.shut
    if (p.game === 'war' || p.game === 'race') r.game = p.game
    if (typeof p.fill === 'boolean') r.fill = p.fill
    if (p.skill === 0 || p.skill === 1 || p.skill === 2) r.skill = p.skill
    if ((p.mode === 'ffa' || p.mode === 'team') && p.mode !== r.mode) { r.mode = p.mode; if (r.mode === 'team') r.seats.forEach((x, i) => { x.team ??= (i % 2) as 0 | 1 }) }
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
        // the same piece sent again after a cut line or a restart is the same piece, not an error
        const twin = r.items.find(i => i.id === it.id); if (twin) return { ack: twin.by === s.id ? { ok: true, rev: r.rev, item: twin } : no('exists') }
        if (r.items.length >= LIMITS.roomItems || (it.m && r.items.filter(i => i.m && i.by === s.id).length >= LIMITS.pins)) return { ack: no('limit') }
        const item: RoomItem = { ...it, rev: 1, by: s.id }; r.items.push(item)
        return { ack: { ok: true, rev: ++r.rev, item }, ev: { t: 'add', item, rev: r.rev } }
      }
      case 'set': {
        if (idx < 0) return { ack: { ok: false, err: 'gone', item: null } }
        const c = r.items[idx]; if (c.m && c.by !== s.id) return { ack: no('bad') }; if (c.rev !== o.rev) return { ack: { ok: false, err: 'conflict', item: c } }
        const p = (o.p ?? {}) as Record<string, unknown>, it = cleanItem({ ...c, ...p, id: c.id, k: c.k }); if (!it) return { ack: no('bad') }
        if (it.m && !c.m && r.items.filter(i => i.m && i.by === s.id).length >= LIMITS.pins) return { ack: { ok: false, err: 'limit', item: c } }
        const item: RoomItem = { ...it, rev: c.rev + 1, by: it.m ? s.id : c.by }; r.items[idx] = item
        return { ack: { ok: true, rev: ++r.rev, item }, ev: { t: 'set', item, rev: r.rev } }
      }
      case 'del': if (idx < 0) return { ack: { ok: true, rev: r.rev } }; if (r.items[idx].m && r.items[idx].by !== s.id) return { ack: no('bad') }; r.items.splice(idx, 1); return { ack: { ok: true, rev: ++r.rev }, ev: { t: 'del', id: o.item, rev: r.rev } }
      case 'order': { const d = Number.isInteger(o.d) ? Math.max(-200, Math.min(200, o.d)) : 0, j = Math.max(0, Math.min(r.items.length - 1, idx + d)); if (idx < 0) return { ack: { ok: true, rev: r.rev } }; if (r.items[idx].m && r.items[idx].by !== s.id) return { ack: no('bad') }; if (j === idx) return { ack: { ok: true, rev: r.rev } }; const [mv] = r.items.splice(idx, 1); r.items.splice(j, 0, mv); return { ack: { ok: true, rev: ++r.rev }, ev: { t: 'order', ids: r.items.map(i => i.id), rev: r.rev } } }
      case 'tree': r.tree = { ...cleanTree({ ...r.tree, ...(o.p && typeof o.p === 'object' ? o.p : {}) }, r.tree), ...ROOM_TREE, a: 0 }; return { ack: { ok: true, rev: ++r.rev }, ev: { t: 'tree', tree: r.tree, rev: r.rev } }
      default: return { ack: no('bad') }
    }
  }
  /** What members may see. Seat keys and socket ids never leave the server. */
  view(r: Room): RoomState {
    return { code: r.code, bg: r.bg, greet: r.greet, shut: r.shut, hostId: r.hostId, rev: r.rev, tree: r.tree, items: r.items, members: r.seats.map(({ id, name, online, inCard, man, manRev, ready, vote, team, track, ride, old }) => ({ id, name, online, inCard, man, manRev, ready: !!ready, ...(vote ? { vote } : {}), ...(team !== undefined ? { team } : {}), ...(track ? { track } : {}), ...(ride ? { ride } : {}), ...(old ? { old } : {}) })), mode: r.mode, game: r.game, fill: r.fill, skill: r.skill, race: r.heat && r.heat.R.phase !== 'done' ? r.heat.R.state() : null, lastRace: r.heat?.R.phase === 'done' ? r.heat.R.state() : null, war: r.war && r.war.phase !== 'done' ? r.war.info() : null, last: r.war?.phase === 'done' ? r.war.info() : null, town: TOWN }
  }
}
/** Token bucket. */
export class Bucket { private n: number; private t = Date.now(); constructor(private cap: number, private per: number) { this.n = cap } take(k = 1) { const t = Date.now(); this.n = Math.min(this.cap, this.n + ((t - this.t) / 1000) * this.per); this.t = t; if (this.n < k) return false; this.n -= k; return true } get full() { return this.n + ((Date.now() - this.t) / 1000) * this.per >= this.cap } }
