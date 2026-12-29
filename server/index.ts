import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import express from 'express'
import compression from 'compression'
import { Server, type Socket } from 'socket.io'
import { Bucket, CONF, Rooms, type Room } from './rooms'
import { REACTIONS } from '../shared/ids'
import { normCode } from '../shared/protocol'
import type { RaceEvent } from '../shared/race'
import { TOWN } from '../shared/war'

const PORT = Number(process.env.PORT ?? 8787), DIST = resolve(process.env.DIST_DIR ?? 'dist')
const ORIGINS = (process.env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean)
const ms = (k: string, d: number) => (Number(process.env[k]) > 0 ? Number(process.env[k]) * 1000 : d)
const rooms = new Rooms({ ...CONF, idleMs: ms('ROOM_IDLE_S', CONF.idleMs), hostMs: ms('HOST_AWAY_S', CONF.hostMs), graceMs: ms('MEMBER_AWAY_S', CONF.graceMs) }, undefined, process.env.ROOM_SECRET || undefined)
const FAST = process.env.TEST_FAST === '1', MAX_LINES = 3000

/** One line of JSON per event, for the host's log. Room codes are shortened; names, keys and designs are never written. */
const log = (event: string, d: Record<string, unknown> = {}, level: 'info' | 'error' = 'info') => console[level === 'error' ? 'error' : 'log'](JSON.stringify({ t: new Date().toISOString(), level, event, ...d }))
const tag = (r: Room) => r.code.slice(0, 3)
/** Those in a room whose page knows this town. Everything about a round goes only to them. */
const town = (r: Room) => `${r.code}/town`
const did = { made: 0, wars: 0, races: 0, bad: 0 }

const app = express()
app.disable('x-powered-by'); app.set('trust proxy', 1); app.use(compression())
app.use((_q, r, n) => {
  r.setHeader('X-Content-Type-Options', 'nosniff'); r.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin'); r.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  r.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; worker-src 'self' blob:; connect-src 'self' blob: data: ws: wss:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'")
  n()
})
app.get('/healthz', (q, r) => { const o = q.headers.origin; if (o && ORIGINS.includes(o)) r.setHeader('Access-Control-Allow-Origin', o); r.setHeader('Cache-Control', 'no-store'); r.json({ ok: true, up: Math.round(process.uptime()) }) })
if (existsSync(DIST)) {
  app.use('/assets', express.static(join(DIST, 'assets'), { immutable: true, maxAge: '365d' }))
  app.use(express.static(DIST, { maxAge: '1h', setHeaders: (r, p) => { if (p.endsWith('.html')) r.setHeader('Cache-Control', 'no-cache') } }))
}
app.use((_q, r) => { r.status(404).type('text').send('Not found') })

const http = createServer(app)
const io = new Server(http, { cors: ORIGINS.length ? { origin: ORIGINS } : undefined, maxHttpBufferSize: 90_000, pingInterval: 15_000, pingTimeout: 12_000, serveClient: false,
  allowRequest: (q, cb) => { if (io.engine.clientsCount > MAX_LINES) return cb('busy', false); const o = q.headers.origin; let same = !o; try { same = same || new URL(o!).host === q.headers.host } catch { /* malformed origin */ } cb(null, same || ORIGINS.includes(o!)) } })

const byIp = new Map<string, { make: Bucket; join: Bucket }>()
// The host's own edge writes cf-connecting-ip. Elsewhere only the last hop of x-forwarded-for is the proxy's word; the ones before it are whatever the visitor typed.
const ipOf = (s: Socket) => { const cf = s.handshake.headers['cf-connecting-ip'], f = s.handshake.headers['x-forwarded-for']; return (typeof cf === 'string' ? cf : '') || (typeof f === 'string' ? f.split(',').at(-1)!.trim() : '') || s.handshake.address }
// One phone company can put a whole neighbourhood behind one address, so an address may do a lot more than a person would
const limits = (s: Socket) => { const ip = ipOf(s); let b = byIp.get(ip); if (!b) { if (byIp.size >= 20_000) byIp.delete(byIp.keys().next().value!); b = { make: new Bucket(FAST ? 500 : 40, 0.4), join: new Bucket(FAST ? 500 : 120, 2.5) }; byIp.set(ip, b) } return b }
type Cb = (r: unknown) => void
const fn = (c: unknown): Cb => (typeof c === 'function' ? (c as Cb) : () => undefined)
const ob = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {})
const str = (v: unknown) => (typeof v === 'string' ? v : '')

io.on('connection', s => {
  // Whatever a stranger sends, one bad message ends in a polite no for him and never in a stop for everybody else.
  const on = (ev: string, f: (...a: any[]) => void) => s.on(ev, (...a: unknown[]) => { try { f(...a) } catch (e) { if (++did.bad < 50 || did.bad % 500 === 0) log('message.failed', { ev, err: e instanceof Error ? e.message : 'unknown', n: did.bad }, 'error'); fn(a[a.length - 1])({ ok: false, err: 'bad' }) } })
  let room: Room | null = null, me = ''
  for (const r of rooms.recall(s.handshake.auth?.gone)) { io.to(r.code).emit('ended'); io.in(r.code).socketsLeave([r.code, town(r)]); log('room.closed', { room: tag(r), by: 'note' }) }
  const ops = new Bucket(40, 14), cur = new Bucket(30, 22), pad = new Bucket(80, 60), full = new Bucket(12, 1.5), fun = new Bucket(6, 1.2), /** changes that send the whole list of members to everyone */ list = new Bucket(12, 1.5), once = new Bucket(FAST ? 500 : 20, 0.3)
  /** A page from before the last update keeps its room and its tree, and only stays out of the town. */
  const fits = s.handshake.auth?.town === TOWN, seen = (r: Room) => (fits ? rooms.view(r) : { ...rooms.view(r), war: null, last: null, race: null, lastRace: null })
  /** Every action re-checks that this socket still owns a seat in a live room. */
  const seat = () => { if (!room || rooms.find(room.code) !== room) return null; return room.seats.find(x => x.id === me && x.sid === s.id) ?? null }
  /** The one door to everything that belongs to a round: a living seat, held by this very line, on a page that knows the same maps and rules. */
  const game = (ev: string, f: (x: NonNullable<ReturnType<typeof seat>>, ...a: any[]) => void) => on(ev, (...a) => { const cb = fn(a[a.length - 1]), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!fits || x.old) return cb({ ok: false, err: 'old' }); f(x, ...a) })
  const members = () => { if (room) io.to(room.code).emit('members', { hostId: room.hostId, members: rooms.view(room).members }) }
  const enter = (r: ReturnType<Rooms['join']> | ReturnType<Rooms['rejoin']>, cb: Cb) => {
    if (!r.ok) return cb(r)
    if (room && (room !== r.room || me !== r.seat.id)) quit() // one line, one seat
    room = r.room; me = r.seat.id; void s.join(fits ? [room.code, town(room)] : room.code)
    if ('old' in r && r.old) { const o = io.sockets.sockets.get(r.old); o?.emit('replaced'); o?.disconnect(true) }
    cb({ ok: true, you: me, key: r.key, state: seen(room) }); members()
  }
  const quit = () => { const x = seat(); if (!room || !x) return; const r = room; void s.leave(r.code); void s.leave(town(r)); rooms.leave(r, x); room = null; if (rooms.rooms.has(r.code)) io.to(r.code).emit('members', { hostId: r.hostId, members: rooms.view(r).members, left: x.name }) }

  on('create', (p, c) => { const cb = fn(c), q = ob(p); if (!once.take() || !limits(s).make.take()) return cb({ ok: false, err: 'rate' }); const a = rooms.create(q.name, q.man, s.id, fits); if (a.ok) { did.made++; log('room.made', { room: tag(a.room), rooms: rooms.rooms.size }) } enter(a, cb) })
  on('join', (p, c) => { const cb = fn(c), q = ob(p); if (!once.take() || !limits(s).join.take()) return cb({ ok: false, err: 'rate' }); enter(rooms.join(normCode(str(q.code)), q.name, q.man, s.id, fits), cb) })
  // The same seat opened twice: the newer socket gets it, the older one is told and nothing is deleted
  on('rejoin', (p, c) => { const cb = fn(c), q = ob(p); if (!limits(s).join.take(0.3)) return cb({ ok: false, err: 'rate' }); if (q.seal && !rooms.find(normCode(str(q.code)))) { const v = rooms.revive(q.seal, q.id, q.key); /* a page from before knows only one word for "try again in a moment" */ if ('err' in v && v.err === 'wait_host') return cb({ ok: false, err: fits ? 'wait_host' : 'rate' }) } enter(rooms.rejoin(normCode(str(q.code)), q.id, q.key, s.id, fits), cb) })
  on('sync', c => { const cb = fn(c); if (!seat()) return cb({ ok: false, err: 'seat' }); if (!full.take()) return cb({ ok: false, err: 'rate' }); cb({ ok: true, state: seen(room!) }) })
  on('man', (m, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take()) return cb({ ok: false, err: 'rate' }); const r = rooms.setMan(room!, x, m); s.to(room!.code).emit('man', r); cb({ ok: true }) })
  on('name', (v, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!list.take()) return cb({ ok: false, err: 'rate' }); const a = rooms.rename(room!, x, v); if (a.ok) members(); cb(a) })
  on('consent', (v, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!list.take()) return cb({ ok: false, err: 'rate' }); rooms.consent(room!, x, v); members(); cb({ ok: true }) })
  on('host', (p, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take()) return cb({ ok: false, err: 'rate' }); const a = rooms.hostSet(room!, x, ob(p)); if (a.ok) { const { bg, greet, shut, mode, game, fill, skill } = room!; io.to(room!.code).emit('room', { bg, greet, shut, mode, game, fill, skill }); if (ob(p).mode) members() } cb(a) })
  on('op', (o, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take()) return cb({ ok: false, err: 'rate' }); const { ack, ev } = rooms.op(room!, x, o); cb(ack); if (ev) s.to(room!.code).emit('ev', ev) })
  // Presence is ephemeral: never stored, dropped when the line is busy
  on('cur', p => { const x = seat(); if (!x || !cur.take()) return; const q = ob(p), a = Number(q.x), b = Number(q.y); if (a >= -0.3 && a <= 1.3 && b >= 0 && b <= 1) s.to(room!.code).volatile.emit('cur', { id: me, x: a, y: b, ...(typeof q.a === 'number' && Math.abs(q.a) <= 180 ? { a: q.a } : {}) }) })
  on('react', k => { const x = seat(); if (!x || !fun.take() || !(REACTIONS as readonly unknown[]).includes(k)) return; io.to(room!.code).emit('react', { id: me, k }) })
  // The snow war. Players only send wishes (which way, where to throw); positions, hits, pickups and the result are worked out here.
  game('ready', (x, v, c) => { const cb = fn(c); if (!list.take()) return cb({ ok: false, err: 'rate' }); rooms.ready(room!, x, v); members(); cb({ ok: true }) })
  game('vote', (x, v, c) => { const cb = fn(c); if (!list.take()) return cb({ ok: false, err: 'rate' }); rooms.vote(room!, x, v); members(); cb({ ok: true }) })
  game('side', (x, v, c) => { const cb = fn(c); if (!list.take()) return cb({ ok: false, err: 'rate' }); rooms.side(room!, x, v); members(); cb({ ok: true }) })
  game('war:start', (x, c) => { const cb = fn(c); if (!ops.take(4)) return cb({ ok: false, err: 'rate' }); const a = rooms.startWar(room!, x); if (a.ok) { did.wars++; log('war.started', { room: tag(room!), war: room!.war!.id, map: room!.war!.map, mode: room!.mode, players: room!.war!.looks.length }); io.to(town(room!)).emit('war', room!.war!.info()); members(); play(room!) } cb(a) })
  game('war:in', (x, n, a, b, d, w) => { if (pad.take()) room!.war?.steer(x.id, n, a, b, d, w) })
  game('war:throw', (x, a, hand, far) => { if (pad.take()) room!.war?.throwAt(x.id, a, hand, far) })
  game('war:power', (x, n) => { if (pad.take()) room!.war?.power(x.id, n) })
  game('war:here', (x) => { if (pad.take()) room!.war?.here(x.id) })
  game('war:quit', (x) => { if (pad.take()) room!.war?.quit(x.id) })
  // The race. A player sends numbered wishes for his own kart; the referee in here moves everybody.
  game('track', (x, v, c) => { const cb = fn(c); if (!list.take()) return cb({ ok: false, err: 'rate' }); rooms.track(room!, x, v); members(); cb({ ok: true }) })
  game('ride', (x, v, c) => { const cb = fn(c); if (!list.take()) return cb({ ok: false, err: 'rate' }); rooms.ride(room!, x, v); members(); cb({ ok: true }) })
  game('race:start', (x, c) => { const cb = fn(c); if (!ops.take(4)) return cb({ ok: false, err: 'rate' }); const a = rooms.startRace(room!, x); if (a.ok) { did.races++; const R = room!.heat!.R; log('race.started', { room: tag(room!), race: R.info.id, track: R.info.track, players: R.info.looks.filter(l => !l.bot).length, robots: R.info.looks.filter(l => l.bot).length }); io.to(town(room!)).emit('race', R.state()); members(); race(room!) } cb(a) })
  game('race:in', (x, n, l) => { if (pad.take()) room!.heat?.push(x.id, n, l) })
  game('race:here', (x) => { if (pad.take()) room!.heat?.R.here(x.id) })
  game('race:quit', (x) => { if (pad.take()) room!.heat?.R.quit(x.id) })
  on('t', c => { if (pad.take()) fn(c)(1) })
  on('leave', c => { quit(); fn(c)({ ok: true }) })
  on('kick', (id, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!list.take()) return cb({ ok: false, err: 'rate' }); const y = rooms.kick(room!, x, id); if (!y) return cb({ ok: false, err: 'host_only' }); const o = y.sid ? io.sockets.sockets.get(y.sid) : undefined; o?.emit('ended', 'out'); void o?.leave(room!.code); void o?.leave(town(room!)); log('member.out', { room: tag(room!) }); members(); cb({ ok: true }) })
  on('end', c => { const cb = fn(c), x = seat(); if (!x || !room || !rooms.end(room, x)) return cb({ ok: false, err: 'host_only' }); const code = room.code; log('room.closed', { room: tag(room) }); const note = rooms.receipt(room); io.to(code).emit('gone', note); cb({ ok: true }); io.to(code).emit('ended'); io.in(code).socketsLeave([code, `${code}/town`]) })
  on('disconnect', () => { const x = seat(); if (x && room && rooms.drop(room, x, s.id)) members() })
})
/** Runs one match: thirty steps and fifteen to thirty pictures a second, then the one result everybody gets. */
const playing = new Set<string>()
const play = (r: Room) => {
  const w = r.war!; if (playing.has(w.id)) return; playing.add(w.id); let last = performance.now(), n = 0
  const tick = setInterval(() => {
    const t = performance.now(), dt = Math.min(0.25, (t - last) / 1000); last = t
    if (r.war !== w || rooms.rooms.get(r.code) !== r) { clearInterval(tick); playing.delete(w.id); return }
    try { for (let q = dt; q > 0.0005; q -= 1 / 30) w.step(Math.min(q, 1 / 30)) } catch (e) { log('war.failed', { room: tag(r), war: w.id, err: e instanceof Error ? e.message : 'unknown' }, 'error'); r.war = null; clearInterval(tick); playing.delete(w.id); io.to(town(r)).emit('lostwar'); return }
    if (w.phase === 'done') { log('war.done', { room: tag(r), war: w.id, why: w.result?.why, s: Math.round(w.t), draw: w.result?.draw }); io.to(town(r)).emit('war:snap', w.snap()); io.to(town(r)).emit('war', w.info()); clearInterval(tick); playing.delete(w.id); return }
    if (n++ % 2) return
    // a picture may be dropped on a busy line; one that carries events may not
    const p = w.snap(), keep = p.e.length > 0; if (w.veiled) { const here = io.sockets.adapter.rooms.get(town(r)); for (const x of r.seats) if (x.sid && here?.has(x.sid)) { const to = io.to(x.sid), q = w.view(p, x.id); if (keep) to.emit('war:snap', q); else to.volatile.emit('war:snap', q) } } else if (keep) io.to(town(r)).emit('war:snap', p); else io.to(town(r)).volatile.emit('war:snap', p)
  }, 1000 / 40)
}
/** Runs one race: sixty steps and twenty pictures a second, whatever the players' screens do. */
const race = (r: Room) => {
  const h = r.heat!, R = h.R, id = R.info.id; if (playing.has(id)) return; playing.add(id); let last = performance.now(), n = 0, ev: RaceEvent[] = []; const stop = () => { clearInterval(tick); playing.delete(id) }
  const tick = setInterval(() => {
    const t = performance.now(), dt = Math.min(0.25, (t - last) / 1000); last = t; if (r.heat !== h || rooms.rooms.get(r.code) !== r) return stop()
    try { h.run(dt) } catch (e) { log('race.failed', { room: tag(r), race: id, err: e instanceof Error ? e.message : 'unknown' }, 'error'); r.heat = null; stop(); io.to(town(r)).emit('lostwar'); return }
    ev.push(...R.events()); const done = R.phase === 'done'; if (!done && n++ % 2) return
    const here = io.sockets.adapter.rooms.get(town(r)), keep = done || ev.length > 0; for (const x of r.seats) if (x.sid && here?.has(x.sid)) { const to = io.to(x.sid), q = R.snap(ev, x.id); if (keep) to.emit('race:snap', q, h.waiting(x.id)); else to.volatile.emit('race:snap', q, h.waiting(x.id)) } ev = []
    if (done) { log('race.done', { room: tag(r), race: id, s: Math.round(R.clock) }); io.to(town(r)).emit('race', R.state()); stop() }
  }, 1000 / 40)
}
setInterval(() => {
  const { dead, changed } = rooms.sweep()
  dead.forEach(r => { io.to(r.code).emit('ended', 'expired'); io.in(r.code).socketsLeave([r.code, town(r)]) })
  for (const r of rooms.rooms.values()) if (r.touched > r.sealed && Date.now() - r.sealed > (FAST ? 900 : 9000) && r.seats.some(x => x.online)) io.to(r.code).emit('seal', rooms.seal(r))
  changed.forEach(r => io.to(r.code).emit('members', { hostId: r.hostId, members: rooms.view(r).members }))
  if (byIp.size > 5000) for (const [k, b] of byIp) if (b.make.full && b.join.full) byIp.delete(k)
}, FAST ? 500 : 5000).unref()

// a short line every ten minutes, only when somebody was here
let quiet = ''
setInterval(() => { const m = [...rooms.rooms.values()], now = { rooms: m.length, online: m.reduce((n, r) => n + r.seats.filter(x => x.online).length, 0), playing: playing.size, ...did, mb: Math.round(process.memoryUsage().rss / 1048576) }, k = JSON.stringify({ ...now, mb: 0 }); if (k !== quiet) { quiet = k; log('state', now) } }, 600_000).unref()

http.listen(PORT, '0.0.0.0', () => log('up', { port: PORT, static: existsSync(DIST) }))
for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => { log('down', { sig, rooms: rooms.rooms.size }); io.close(); http.close(() => process.exit(0)); setTimeout(() => process.exit(0), 3000).unref() })
