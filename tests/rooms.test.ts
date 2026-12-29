import { hop, numberOf } from '../src/ui/Layers'
import { shift } from '../src/store'
import { backdrop, flood, tidy } from '../src/cut'
import { describe, expect, it } from 'vitest'
import { CONF, Rooms } from '../server/rooms'
import { cleanItem, cleanScene, cleanText, LIMITS } from '../shared/scene'
import * as I from '../shared/ids'
import { item, ITEM_KEYS } from '../src/art/items'
import { slots, topper, tree } from '../src/art/tree'
import { BG } from '../src/art/bg'
import { BOTH_MOODS, combine, dressAs, MOODS, starter, surprise, TREE_MOODS } from '../src/presets'
import { crewStand, follow, layers, onTree, plateW, slotPts } from '../src/art/scene'
import { manBox } from '../src/art/body'
import { frameArt } from '../src/art/photo'
import { DEFAULT_MAN, DEFAULT_TREE } from '../shared/scene'

const setup = (conf = {}) => {
  let t = 1e6; const R = new Rooms({ ...CONF, ...conf }, () => t)
  const a = R.create('يوسف', {}, 's1'); if (!a.ok) throw new Error()
  const b = R.join(a.room.code, 'سارة', {}, 's2'); if (!b.ok) throw new Error()
  return { R, a, b, room: a.room, tick: (ms: number) => { t += ms } }
}
const orn = (id: string, x = 0.5) => ({ id, k: 'ball', x, y: 0.5, s: 1, r: 0, f: false })

describe('rooms', () => {
  it('a room its host closed stays closed, whatever a phone still remembers', () => {
    const { R, a, b, room } = setup(), seal = R.seal(room); expect(R.end(room, b.seat)).toBe(false); expect(R.end(room, a.seat)).toBe(true)
    expect(R.revive(seal)).toMatchObject({ ok: false }); expect(R.rejoin(room.code, b.seat.id, b.key, 's9').ok).toBe(false)
  })
  it('an ornament sent again after a restart hangs once, and nobody else can take its name', () => {
    const { R, a, b, room } = setup(); expect(R.op(room, a.seat, { id: 'op-a1', t: 'add', item: orn('i1') }).ack.ok).toBe(true)
    expect(R.op(room, a.seat, { id: 'op-a2', t: 'add', item: orn('i1') })).toMatchObject({ ack: { ok: true, item: { id: 'i1' } } }); expect(room.items).toHaveLength(1); expect(room.rev).toBe(1)
    expect(R.op(room, b.seat, { id: 'op-b1', t: 'add', item: orn('i1') }).ack.ok).toBe(false); expect(room.items[0].by).toBe(a.seat.id)
  })
  it('codes are 8 unambiguous characters and never repeat', () => { const R = new Rooms(), s = new Set<string>(); for (let i = 0; i < 800; i++) { const r = R.create('a', {}, 's' + i); if (r.ok) { expect(r.room.code).toMatch(/^[2-9A-HJKMNP-Z]{8}$/); s.add(r.room.code) } } expect(s.size).toBe(800) })
  it('two people adding at once keep both ornaments', () => { const { R, a, b, room } = setup(); R.op(room, a.seat, { id: 'op-a1', t: 'add', item: orn('i1') }); R.op(room, b.seat, { id: 'op-b1', t: 'add', item: orn('i2') }); expect(room.items.map(i => i.id)).toEqual(['i1', 'i2']); expect(room.items[1].by).toBe(b.seat.id) })
  it('a resent operation is applied once', () => { const { R, a, room } = setup(); const o = { id: 'op-dup', t: 'add', item: orn('i1') }; const x = R.op(room, a.seat, o), y = R.op(room, a.seat, o); expect(y.ack).toBe(x.ack); expect(y.ev).toBeUndefined(); expect(room.items).toHaveLength(1); expect(room.rev).toBe(1) })
  it('the second of two simultaneous moves is refused with the current item', () => {
    const { R, a, b, room } = setup(); R.op(room, a.seat, { id: 'op-1a', t: 'add', item: orn('i1') }); R.op(room, a.seat, { id: 'op-2a', t: 'add', item: orn('i2', 0.2) })
    expect(R.op(room, a.seat, { id: 'op-3a', t: 'set', item: 'i1', rev: 1, p: { x: 0.3 } }).ack.ok).toBe(true)
    const c = R.op(room, b.seat, { id: 'op-3b', t: 'set', item: 'i1', rev: 1, p: { x: 0.9 } }).ack
    expect(c).toMatchObject({ ok: false, err: 'conflict', item: { x: 0.3, rev: 2 } }); expect(room.items[1].x).toBe(0.2)
  })
  it('moves cannot change owner, id or kind, and are clamped', () => { const { R, a, b, room } = setup(); R.op(room, a.seat, { id: 'op-1a', t: 'add', item: orn('i1') }); R.op(room, b.seat, { id: 'op-1b', t: 'set', item: 'i1', rev: 1, p: { x: 99, s: 50, k: 'bear', by: 'me', id: 'zz' } }); expect(room.items[0]).toMatchObject({ id: 'i1', k: 'ball', by: a.seat.id, x: 1.05, s: 3 }) })
  it('rejects unknown art, bad ops and overfull trees', () => { const { R, a, room } = setup(); expect(R.op(room, a.seat, { id: 'op-x1', t: 'add', item: { ...orn('q'), k: '<script>' } }).ack.ok).toBe(false); expect(R.op(room, a.seat, null).ack.ok).toBe(false); expect(R.op(room, a.seat, { id: 'op-x2', t: 'nuke' }).ack.ok).toBe(false); for (let i = 0; i < LIMITS.roomItems; i++) R.op(room, a.seat, { id: 'op-f' + i, t: 'add', item: orn('f' + i) }); expect(R.op(room, a.seat, { id: 'op-last', t: 'add', item: orn('zz') }).ack).toMatchObject({ err: 'limit' }) })
  it('only the host changes room settings', () => { const { R, a, b, room } = setup(); expect(R.hostSet(room, b.seat, { bg: 'night' })).toMatchObject({ err: 'host_only' }); expect(R.hostSet(room, a.seat, { bg: 'night', greet: 2 }).ok).toBe(true); expect(room).toMatchObject({ bg: 'night', greet: 2 }) })
  it('taking a seat again never touches the other seats or the room', () => { const { R, a, b, room } = setup(); const x = R.rejoin(room.code, a.seat.id, a.key, 's7'); expect(x.ok && x.old).toBe('s1'); expect(R.drop(room, a.seat, 's1')).toBe(false); expect(a.seat.online).toBe(true); expect(room.seats).toEqual([a.seat, b.seat]); expect(R.find(room.code)).toBe(room); expect(room.hostId).toBe(a.seat.id) })
  it('same name twice stays readable', () => { const { R, room } = setup(); const c = R.join(room.code, 'سارة', {}, 's3'); expect(c.ok && c.seat.name).toBe('سارة 2') })
  it('pins on a snowman belong to his owner and leave with him', () => { const { R, a, b, room } = setup(); R.op(room, b.seat, { id: 'op-p1', t: 'add', item: { ...orn('p1'), m: true, a: 20 } }); R.op(room, a.seat, { id: 'op-t1', t: 'add', item: { ...orn('t1'), t: true, a: 170 } }); expect(R.op(room, a.seat, { id: 'op-p2', t: 'set', item: 'p1', rev: 1, p: { x: 0.1 } }).ack.ok).toBe(false); expect(R.op(room, a.seat, { id: 'op-p3', t: 'del', item: 'p1' }).ack.ok).toBe(false); R.leave(room, b.seat); expect(room.items.map(i => i.id)).toEqual(['t1']) })
  it('a sealed room comes back after a restart, a forged one does not', () => {
    const A = new Rooms(CONF, undefined, 'secret-1'), h = A.create('يوسف', {}, 's1'); if (!h.ok) throw 0; A.op(h.room, h.seat, { id: 'op-s1', t: 'add', item: orn('i1') }); const token = A.seal(h.room); expect(token).not.toContain(h.key)
    const B = new Rooms(CONF, undefined, 'secret-1'), r = B.revive(token, h.seat.id, h.key); expect('code' in r && r.code).toBe(h.room.code); expect(B.rejoin(h.room.code, h.seat.id, h.key, 's2').ok).toBe(true); expect(B.find(h.room.code)!.items).toHaveLength(1)
    expect(B.revive(token)).toBe(B.find(h.room.code)); const C = new Rooms(CONF, undefined, 'secret-2'); expect(C.revive(token)).toMatchObject({ ok: false }); expect(C.revive('x.y')).toMatchObject({ ok: false }); expect(C.revive({})).toMatchObject({ ok: false })
  })
  // ---------- TH-QA-01, 02, 03 ----------
  it('TH-QA-01: an old page can neither start a round, be drawn into one, nor steer in one it finds running', () => {
    const R = new Rooms(), h = R.create('host', {}, 's1', false); if (!h.ok) throw 0; const r = h.room, a = R.join(r.code, 'a', {}, 's2'), b = R.join(r.code, 'b', {}, 's3'); if (!a.ok || !b.ok) throw 0
    R.ready(r, h.seat, true); expect(h.seat.ready).toBeFalsy(); R.ready(r, a.seat, true); R.ready(r, b.seat, true)
    for (const f of ['startWar', 'startRace'] as const) expect(R[f](r, h.seat)).toMatchObject({ err: 'old' }); expect(R.hostSet(r, h.seat, { game: 'race' })).toMatchObject({ err: 'old' }); expect(R.hostSet(r, h.seat, { bg: 'night' }).ok).toBe(true); expect(r.war).toBeNull(); expect(r.heat).toBeNull()
    // the others are not held back by his page: the first of them whose page is new opens and starts the games, and only the games
    expect(R.view(r).members[0].old).toBe(true); expect(R.startWar(r, b.seat)).toMatchObject({ err: 'host_only' }); expect(R.hostSet(r, a.seat, { bg: 'shan' })).toMatchObject({ err: 'host_only' }); expect(R.hostSet(r, a.seat, { mode: 'ffa' }).ok).toBe(true); expect(R.startWar(r, a.seat).ok).toBe(true); expect(r.war!.looks.map(l => l.id)).toEqual([a.seat.id, b.seat.id])
    // the same seat taken again by an old page, then by a new one
    expect(R.rejoin(r.code, b.seat.id, b.key, 's9', false).ok).toBe(true); expect(b.seat.old).toBe(true); expect(r.war!.f.find(f => f.id === b.seat.id)!.online).toBe(false); expect(R.rejoin(r.code, b.seat.id, b.key, 's10', true).ok).toBe(true); expect(b.seat.old).toBeUndefined(); expect(r.war!.f.find(f => f.id === b.seat.id)!.online).toBe(true)
    // the host reloads: the games are his again
    r.war = null; expect(R.rejoin(r.code, h.seat.id, h.key, 's11', true).ok).toBe(true); R.ready(r, h.seat, true); R.ready(r, a.seat, true); expect(R.startWar(r, a.seat)).toMatchObject({ err: 'host_only' }); expect(R.startWar(r, h.seat).ok).toBe(true)
  })
  it('TH-QA-02: a closed room is not opened again after a restart, by a member, a tampered copy or once a note is back; the host can bring a living one back', () => {
    let t = 1e12; const now = () => t, mk = () => new Rooms(CONF, now, 'same-secret'), A = mk(), h = A.create('h', {}, 's1'); if (!h.ok) throw 0; const g = A.join(h.room.code, 'g', {}, 's2'); if (!g.ok) throw 0; A.op(h.room, h.seat, { id: 'op-z1', t: 'add', item: orn('z1') }); const seal = A.seal(h.room), code = h.room.code
    // a restart with the room still open: a guest waits for the host, the host opens it, then the guest is in, and nothing is lost
    const B = mk(); expect(B.revive(seal, g.seat.id, g.key)).toMatchObject({ err: 'wait_host' }); expect(B.rejoin(code, g.seat.id, g.key, 'x')).toMatchObject({ err: 'room_not_found' }); expect(B.revive(seal, h.seat.id, g.key)).toMatchObject({ err: 'wait_host' }); expect(B.revive(seal, h.seat.id, h.key)).toHaveProperty('code', code); expect(B.rejoin(code, g.seat.id, g.key, 'x').ok).toBe(true); expect(B.find(code)!.items).toHaveLength(1)
    // closed, then a restart that forgets everything
    const note = A.receipt(h.room); expect(A.end(h.room, h.seat)).toBe(true); const C = mk(); expect(C.revive(seal, g.seat.id, g.key)).toMatchObject({ ok: false }); expect(C.find(code)).toBeUndefined()
    // anybody's note teaches the new server, and then not even the host's own seat opens it
    expect(C.recall([note])).toEqual([]); expect(C.revive(seal, h.seat.id, h.key)).toMatchObject({ err: 'room_not_found' }); expect(C.find(code)).toBeUndefined()
    // a note that comes late closes what was opened in between; a forged or foreign one does nothing
    const E = mk(); E.revive(seal, h.seat.id, h.key); const [c, b, s] = note.split('.'); expect(E.recall([`${c}.${b}.${s.slice(0, -2)}xx`, `${c}.${b}`, 'x', 5, null])).toEqual([]); expect(E.recall('x')).toEqual([]); expect(new Rooms(CONF, now, 'other').receipt(h.room)).not.toBe(note); expect(E.find(code)).toBeDefined(); expect(E.recall([note]).map(r => r.code)).toEqual([code]); expect(E.find(code)).toBeUndefined()
    // tampered copies: a guest who writes himself in as host, a flipped byte, no signature
    const D = mk(), [body, sig] = seal.split('.'), o = JSON.parse(Buffer.from(body, 'base64url').toString()); o.hostId = g.seat.id; const bad = Buffer.from(JSON.stringify(o)).toString('base64url'); for (const x of [`${bad}.${sig}`, `${body.slice(0, -3)}AAA.${sig}`, body, `${body}.`, `${body}.${sig}.${sig}`, '', null]) expect(D.revive(x, g.seat.id, g.key)).toMatchObject({ err: 'bad' }); expect(D.rooms.size).toBe(0)
    t += CONF.idleMs + 1; expect(mk().revive(seal, h.seat.id, h.key)).toMatchObject({ err: 'room_not_found' })
  })
  it('TH-QA-03: only the owner moves a pin forward or back; the shared tree stays everybody\'s', () => {
    const { R, a, b, room } = setup(); R.op(room, a.seat, { id: 'op-m1', t: 'add', item: { ...orn('m1'), m: true, a: 20 } }); R.op(room, a.seat, { id: 'op-m2', t: 'add', item: { ...orn('m2'), m: true, a: 20 } }); R.op(room, a.seat, { id: 'op-t1', t: 'add', item: orn('t1') }); const was = room.items.map(i => i.id), rev = room.rev
    for (const d of [1, -1, 200, 0]) { const x = R.op(room, b.seat, { id: `op-o${d + 300}`, t: 'order', item: 'm1', d }); expect(x.ack.ok).toBe(false); expect(x.ev).toBeUndefined() } expect(room.items.map(i => i.id)).toEqual(was); expect(room.rev).toBe(rev)
    expect(R.op(room, a.seat, { id: 'op-own', t: 'order', item: 'm1', d: 1 }).ack.ok).toBe(true); expect(room.items.map(i => i.id)).toEqual(['m2', 'm1', 't1']); expect(R.op(room, b.seat, { id: 'op-tree', t: 'order', item: 't1', d: -1 }).ack.ok).toBe(true)
  })
  it('rejoin needs the secret key', () => { const { R, a, room } = setup(); expect(R.rejoin(room.code, a.seat.id, 'guess', 's9')).toMatchObject({ err: 'seat' }); expect(R.rejoin(room.code, a.seat.id, a.key, 's9').ok).toBe(true) })
  it('keys and socket ids never reach other members', () => { const { R, a, room } = setup(); const j = JSON.stringify(R.view(room)); expect(j).not.toContain(a.key); expect(j).not.toContain('"sid"'); expect(j).not.toContain('"key"') })
  it('seventh person is refused', () => { const { R, room } = setup(); for (let i = 0; i < 4; i++) expect(R.join(room.code, 'n' + i, {}, 'q' + i).ok).toBe(true); expect(R.join(room.code, 'x', {}, 'q9')).toMatchObject({ err: 'room_full' }) })
  it('host leaves or vanishes: the role moves on', () => { const { R, a, b, room, tick } = setup(); R.drop(room, a.seat, 's1'); tick(5000); R.sweep(); expect(room.hostId).toBe(a.seat.id); tick(CONF.hostMs); R.sweep(); expect(room.hostId).toBe(b.seat.id); const s = setup(); s.R.leave(s.room, s.a.seat); expect(s.room.hostId).toBe(s.b.seat.id) })
  it('rooms expire when idle and when old', () => { const { R, room, tick } = setup(); tick(CONF.idleMs + 1); expect(R.join(room.code, 'x', {}, 'z')).toMatchObject({ err: 'room_not_found' }); const s = setup({ idleMs: 1e12 }); s.tick(CONF.maxMs + 1); expect(s.R.sweep().dead).toHaveLength(1) })
  it('a nameless newcomer pushes nobody out, and a full room makes way for the longest gone, the host last', () => {
    const { R, a, b, room, tick } = setup(), more = [1, 2, 3, 4].map(i => { const r = R.join(room.code, 'n' + i, {}, 'q' + i); if (!r.ok) throw 0; return r.seat })
    R.op(room, more[1], { id: 'op-p1', t: 'add', item: { ...orn('pin1'), m: true, a: 0 } })
    R.drop(room, a.seat, 's1'); tick(1000); R.drop(room, more[1], 'q2'); tick(1000); R.drop(room, b.seat, 's2'); tick(61e3)
    expect(R.join(room.code, '\u200b\u2060', {}, 'zz')).toMatchObject({ err: 'name' }); expect(room.seats).toHaveLength(6)
    const c = R.join(room.code, 'جديد', {}, 'z1'); expect(c.ok).toBe(true); expect(room.seats).toHaveLength(6); expect(room.seats.some(x => x === more[1])).toBe(false); expect(room.items).toHaveLength(0); expect(room.hostId).toBe(a.seat.id)
    const d = R.join(room.code, 'ثاني', {}, 'z2'); expect(d.ok).toBe(true); expect(room.seats).not.toContain(b.seat); expect(room.hostId).toBe(a.seat.id)
    const e = R.join(room.code, 'ثالث', {}, 'z3'); expect(e.ok).toBe(true); expect(room.seats).not.toContain(a.seat); expect(e.ok && room.hostId !== e.seat.id && room.seats.find(x => x.id === room.hostId)?.online).toBe(true)
    expect(R.join(room.code, 'رابع', {}, 'z4')).toMatchObject({ err: 'room_full' })
  })
  it('the host can show somebody out and shut the door; nobody else can', () => {
    const { R, a, b, room } = setup(); expect(R.kick(room, b.seat, a.seat.id)).toBeNull(); expect(R.kick(room, a.seat, a.seat.id)).toBeNull(); expect(R.hostSet(room, b.seat, { shut: true })).toMatchObject({ err: 'host_only' })
    expect(R.kick(room, a.seat, b.seat.id)).toBe(b.seat); expect(room.seats).toHaveLength(1); expect(R.rejoin(room.code, b.seat.id, b.key, 's2')).toMatchObject({ err: 'seat' })
    expect(R.hostSet(room, a.seat, { shut: true }).ok).toBe(true); expect(R.join(room.code, 'سارة', {}, 's3')).toMatchObject({ err: 'shut' }); expect(R.rejoin(room.code, a.seat.id, a.key, 's1b').ok).toBe(true)
    const S = new Rooms(CONF, () => 1e6, 'k'), T = new Rooms(CONF, () => 1e6, 'k'), r = S.create('a', {}, 's'); if (!r.ok) throw 0; S.hostSet(r.room, r.seat, { shut: true }); T.revive(S.seal(r.room), r.seat.id, r.key); expect(T.join(r.room.code, 'b', {}, 'x')).toMatchObject({ err: 'shut' })
  })
  it('an old sealed copy cannot bring a quiet room back', () => {
    let t = 1e6; const S = new Rooms(CONF, () => t, 'k'), r = S.create('a', {}, 's'); if (!r.ok) throw 0; const seal = S.seal(r.room)
    t += CONF.idleMs - 1000; expect(new Rooms(CONF, () => t, 'k').revive(seal, r.seat.id, r.key)).toHaveProperty('code', r.room.code); t += 2000; expect(new Rooms(CONF, () => t, 'k').revive(seal, r.seat.id, r.key)).toMatchObject({ ok: false })
  })
  it('one snowman cannot use up the whole tree', () => {
    const { R, a, b, room } = setup(); for (let i = 0; i < LIMITS.pins + 3; i++) R.op(room, b.seat, { id: 'op-pin' + i, t: 'add', item: { ...orn('pin-' + i), m: true, a: 0 } })
    expect(room.items).toHaveLength(LIMITS.pins); expect(R.op(room, b.seat, { id: 'op-t1', t: 'add', item: orn('onthetree') }).ack.ok).toBe(true); expect(R.op(room, b.seat, { id: 'op-t2', t: 'set', item: 'onthetree', rev: 1, p: { m: true, a: 0 } }).ack).toMatchObject({ err: 'limit' }); expect(R.op(room, a.seat, { id: 'op-t3', t: 'add', item: { ...orn('mine1'), m: true, a: 0 } }).ack.ok).toBe(true)
  })
  it('names that look the same are told apart', () => { const { R, room } = setup(); for (const n of ['ســارة', 'سا\u200cرة', 'سَارة']) { const c = R.join(room.code, n, {}, n); expect(c.ok && c.seat.name).toMatch(/ \d$/); if (c.ok) R.leave(room, c.seat) } expect(cleanText('👩\u200d🚀', 9)).toBe('👩\u200d🚀'); expect([...cleanText('a' + '\u0301'.repeat(40), 60)].length).toBeLessThan(6) })
  it('rooms do not leak into each other', () => { const { R, a, room } = setup(); const o = R.create('x', {}, 'o1'); if (!o.ok) throw 0; R.op(room, a.seat, { id: 'op-1a', t: 'add', item: orn('i1') }); expect(o.room.items).toHaveLength(0) })
})
describe('scene safety', () => {
  it('strips bidi overrides and trims by character', () => { expect(cleanText('a\u202eb\u0000c', 9)).toBe('a b c'); expect([...cleanText('ك'.repeat(90), 44)]).toHaveLength(44) })
  it('repairs corrupt or hostile drafts', () => { const s = cleanScene({ man: { hat: 'x" onload="', s: 1e9 }, items: [{ id: '../', k: 'ball' }, orn('ok'), orn('ok')], text: 5, bg: 'nope' }, 'man'); expect(s.man.hat).toBe('beanie'); expect(s.man.s).toBe(1.4); expect(s.items).toHaveLength(1); expect(s.bg).toBe('shan') })
  it('drops NaN geometry', () => expect(cleanItem({ ...orn('a'), x: NaN })!.x).toBe(0.5))
})
describe('catalogue', () => {
  const good = (s: string) => { expect(s.length).toBeGreaterThan(60); expect(s).not.toMatch(/NaN|undefined|Infinity/) }
  it('every item id is drawn', () => { expect(new Set(ITEM_KEYS)).toEqual(new Set(I.ITEMS)); I.ITEMS.forEach(k => good(item(k))) })
  it('every tree option draws and has snap points', () => { for (const shape of I.TREES) { expect(slots(shape).length).toBeGreaterThan(9); for (const lights of I.LIGHTS) for (const garland of I.GARLANDS) good(tree({ ...DEFAULT_TREE, shape, lights, garland })); for (const stand of I.STANDS) for (const snow of [0, 1, 2, 3]) for (const density of [0, 1, 2]) good(tree({ ...DEFAULT_TREE, shape, stand, snow, density })) } I.TOPPERS.filter(x => x !== 'none').forEach(k => good(topper(k))) })
  it('backdrops draw', () => I.BGS.forEach(k => good(BG[k]())))
  it('meets the promised counts', () => { const wear = [I.BODIES, I.EYES, I.MOUTHS, I.NOSES, I.CHEEKS, I.HATS, I.EARS, I.SCARVES, I.GLASSES, I.ARMS, I.HANDS, I.BUTTONS, I.EXTRAS, I.OUTFITS, I.FEET, I.HOLDABLE].reduce((a, l) => a + l.filter(x => x !== 'none').length, 0); expect(wear).toBeGreaterThanOrEqual(45); expect(I.ORNAMENTS.length + I.PROPS.length).toBeGreaterThanOrEqual(35); expect(MOODS.length).toBeGreaterThanOrEqual(6); console.log('wearables', wear, 'ornaments', I.ORNAMENTS.length, 'props', I.PROPS.length) })
  it('surprise is seeded, valid and varied', () => { const S = new Set<string>(); for (let i = 1; i < 120; i++) for (const m of ['man', 'tree', 'both'] as const) { const a = surprise(m, i); expect(cleanScene(a, m).man).toEqual(a.man); const strip = (s: typeof a) => JSON.stringify({ ...s, items: s.items.map(({ id: _, ...r }) => r) }); expect(strip(surprise(m, i))).toBe(strip(a)); S.add(strip(a)) } expect(S.size).toBeGreaterThan(330) })
  it('presets survive validation unchanged', () => [...MOODS, ...TREE_MOODS, ...BOTH_MOODS].forEach(p => { const s = p.make(); expect(cleanScene(JSON.parse(JSON.stringify(s)), s.mode)).toEqual(s) }))
  it('every shelf holds real items, and every name is translated', async () => { const { NAME } = await import('../src/i18n'); for (const l of Object.values(I.SETS)) { expect(l.length).toBeGreaterThan(5); l.forEach(k => expect(I.ITEMS as readonly string[]).toContain(k)) } for (const l of [I.ITEMS, I.OUTFITS, I.FEET, I.HATS, I.GLASSES, I.EARS, I.EXTRAS, I.BGS, I.TOPPERS, I.STANDS, I.LIGHTS, I.GARLANDS]) l.forEach(k => expect(NAME[k], k).toBeTruthy()) })
  it('frames for pictures are plain geometry', () => I.FRAMES.forEach(f => { const a = frameArt(f, 'pine'); good(a.clip.padEnd(61)); expect(a.box.every(Number.isFinite)).toBe(true) }))
})
describe('both together', () => {
  const m = starter('man', 'هلا'), t = starter('tree')
  it('keeps the outfit, the tree and every hung ornament', () => { const b = combine(m, t); expect(b.man.hat).toBe(m.man.hat); expect(b.tree.garland).toBe(t.tree.garland); expect(b.items.filter(i => i.t)).toHaveLength(t.items.filter(i => i.t).length); expect(b.text.greet).toBe('هلا'); b.items.filter(i => i.t).forEach(i => expect(onTree(b.tree, i.x, i.y)).toBe(true)) })
  it('moving and scaling the tree is reversible for its ornaments', () => { const a = t.tree, z = { ...a, x: 0.3, y: 0.7, s: 0.5 }; follow(follow(t.items, a, z), z, a).forEach((i, n) => { expect(i.x).toBeCloseTo(t.items[n].x, 6); expect(i.s).toBeCloseTo(t.items[n].s, 6) }) })
  it('dressing by personality keeps own pictures', () => { const s = { ...t, items: [...t.items, { id: 'pic1', k: 'photo', x: 0.5, y: 0.5, s: 1, r: 0, f: false, t: true, img: 'abcd1234', fr: 'ball' }] }; const d = dressAs(s, I.SETS.gamer, 4); expect(d.items.some(i => i.id === 'pic1')).toBe(true); expect(d.items.filter(i => i.t && i.k !== 'photo').every(i => I.SETS.gamer.includes(i.k))).toBe(true); expect(d.items.filter(i => i.t).length).toBeGreaterThan(9) })
  it('snap points sit on the boughs', () => I.TREES.forEach(shape => slotPts({ ...DEFAULT_TREE, shape }).forEach(([x, y]) => expect(onTree({ ...DEFAULT_TREE, shape }, x, y)).toBe(true))))
})
describe('fitting worn pieces', () => {
  it('fit values are clamped', () => { const s = cleanScene({ man: { adj: { hat: [999, 0, 99, 9999], nope: [1, 1, 1, 1], eyes: ['x', 0, 1, 0] } } }, 'man'); expect(s.man.adj).toEqual({ hat: [180, 0, 3, 180, 0] }) })
  it('rooms refuse pictures', () => { expect(cleanItem({ id: 'a', k: 'photo', img: 'abcd1234', x: 0.5, y: 0.5, s: 1, r: 0, f: false })).toBeNull(); expect(cleanItem({ id: 'a', k: 'photo', img: '../../x', x: 0.5, y: 0.5, s: 1, r: 0, f: false }, true)).toBeNull() })
})

describe('layers', () => {
  const it0 = (id: string, k: string, o: object = {}) => ({ id, k, x: 0.5, y: 0.5, s: 1, r: 0, f: false, ...o }), T = { t: true, a: 0 }
  const sc = cleanScene({ items: [it0('aaaa', 'ball', T), it0('bbbb', 'bear', { y: 0.9 }), it0('cccc', 'ball', T), it0('dddd', 'ball', T)] }, 'both')
  it('one step passes exactly the next piece of the same group, whatever sits between', () => { expect(hop('aaaa', 1, false, sc)).toBe(2); expect(hop('aaaa', 1, true, sc)).toBe(3); expect(hop('dddd', 1, false, sc)).toBe(0); expect(hop('dddd', -1, true, sc)).toBe(-3); expect(shift(sc.items, 'aaaa', 2).map(i => i.id)).toEqual(['bbbb', 'cccc', 'aaaa', 'dddd']) })
  it('identical copies keep their own number after reordering', () => { const n = (l: typeof sc.items) => Object.fromEntries(l.map(i => [i.id, numberOf(i, l)])); expect(n(shift(sc.items, 'aaaa', 3))).toEqual(n(sc.items)); expect(new Set(['aaaa', 'cccc', 'dddd'].map(k => n(sc.items)[k])).size).toBe(3) })
  it('hidden pieces leave the picture and the card, and come back', () => { const hid = { ...sc, items: sc.items.map(i => (i.id === 'aaaa' ? { ...i, h: true } : i)) }; expect(layers(hid).treeFront).toHaveLength(2); expect(cleanScene(JSON.parse(JSON.stringify(hid)), 'both').items[0].h).toBe(true) })
  it('order survives turning the tree', () => { const f = (a: number) => layers({ ...sc, tree: { ...sc.tree, a } }).treeFront.map(i => i.id); expect(f(0)).toEqual(f(30)) })
  it('loose and behind-everything flags only exist on loose pieces', () => { expect(cleanItem(it0('eeee', 'ball', { ...T, u: true, bk: true }))).not.toHaveProperty('u'); expect(cleanItem(it0('eeee', 'ball', { u: true, bk: true }))).toMatchObject({ u: true, bk: true }) })
})
describe('the group stands apart', () => {
  const kinds = [DEFAULT_MAN, { ...DEFAULT_MAN, balls: [1, 0.85, 0.7, 0.6, 0.5], tall: [1, 1, 1, 1, 1] }, { ...DEFAULT_MAN, w: 1.22, h: 0.82 }, { ...DEFAULT_MAN, body: 'tiny' }, { ...DEFAULT_MAN, balls: [1.5, 1.5], tall: [1.4, 1.4], hd: 1.6 }, { ...DEFAULT_MAN, outfit: 'puffer', hat: 'top' }]
  it('no bodies or name cards collide for 2 to 6 people of any build, and all fit the card', () => { for (let n = 1; n <= 6; n++) for (let turn = 0; turn < 6; turn++) { const men = Array.from({ length: n }, (_, i) => kinds[(i + turn) % 6]), P = crewStand(men); const box = men.map((m, i) => { const b = manBox(m), [x, y, s] = P[i], w = Math.max(b.w * 0.8 * s, plateW(n) / 2); return [x - w, y + b.top * s, x + w, y + 64] }); box.forEach((a, i) => { expect(a[0]).toBeGreaterThan(-30); expect(a[2]).toBeLessThan(1110); expect(a[3]).toBeLessThan(1650); box.slice(i + 1).forEach(b => expect(Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 12 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 12, `${n} people, turn ${turn}, ${a} / ${b}`).toBe(false)) }) } })
})
describe('cut-out', () => {
  const W0 = 60, H0 = 60, d = new Uint8ClampedArray(W0 * H0 * 4); for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) { const i = (y * W0 + x) * 4, on = Math.hypot(x - 30, y - 30) < 16; d.set(on ? [200, 40, 40, 255] : [235 + (x >> 3), 240, 245, 255], i) }
  it('removes a plain, slightly shaded backdrop and keeps the subject whole', () => { const px = { w: W0, h: H0, d }, b = backdrop(px); expect(b.share).toBeGreaterThan(0.95); const s: number[] = []; for (let x = 0; x < W0; x++) s.push(x); const a = tidy(flood(px, s, b.c), W0, H0); expect(a[30 * W0 + 30]).toBe(255); expect(a[2 * W0 + 2]).toBe(0); let n = 0; a.forEach(v => { if (v > 127) n++ }); expect(Math.abs(n - Math.PI * 256)).toBeLessThan(110) })
})
