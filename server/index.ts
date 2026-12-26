import { createServer } from 'node:http'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import express from 'express'
import compression from 'compression'
import { Server, type Socket } from 'socket.io'
import { Bucket, CONF, Rooms, type Room } from './rooms'
import { REACTIONS } from '../shared/ids'
import { normCode } from '../shared/protocol'

const PORT = Number(process.env.PORT ?? 8787), DIST = resolve(process.env.DIST_DIR ?? 'dist')
const ORIGINS = (process.env.ALLOWED_ORIGINS ?? '').split(',').map(s => s.trim()).filter(Boolean)
const ms = (k: string, d: number) => (Number(process.env[k]) > 0 ? Number(process.env[k]) * 1000 : d)
const rooms = new Rooms({ ...CONF, idleMs: ms('ROOM_IDLE_S', CONF.idleMs), hostMs: ms('HOST_AWAY_S', CONF.hostMs), graceMs: ms('MEMBER_AWAY_S', CONF.graceMs) }, undefined, process.env.ROOM_SECRET || undefined)
const FAST = process.env.TEST_FAST === '1'

const app = express()
app.disable('x-powered-by'); app.set('trust proxy', 1); app.use(compression())
app.use((_q, r, n) => {
  r.setHeader('X-Content-Type-Options', 'nosniff'); r.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin'); r.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  r.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self' ws: wss: https:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'")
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
  allowRequest: (q, cb) => { const o = q.headers.origin; let same = !o; try { same = same || new URL(o!).host === q.headers.host } catch { /* malformed origin */ } cb(null, same || ORIGINS.includes(o!)) } })

const byIp = new Map<string, { make: Bucket; join: Bucket }>()
const ipOf = (s: Socket) => { const cf = s.handshake.headers['cf-connecting-ip'], f = s.handshake.headers['x-forwarded-for']; return (typeof cf === 'string' ? cf : '') || (typeof f === 'string' ? f.split(',')[0].trim() : '') || s.handshake.address }
const limits = (s: Socket) => { const ip = ipOf(s); let b = byIp.get(ip); if (!b) { b = { make: new Bucket(FAST ? 500 : 12, 0.05), join: new Bucket(FAST ? 500 : 24, 0.3) }; byIp.set(ip, b) } return b }
type Cb = (r: unknown) => void
const fn = (c: unknown): Cb => (typeof c === 'function' ? (c as Cb) : () => undefined)
const ob = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {})

io.on('connection', s => {
  let room: Room | null = null, me = ''
  const ops = new Bucket(40, 14), cur = new Bucket(30, 22), pad = new Bucket(60, 45), fun = new Bucket(6, 1.2)
  /** Every action re-checks that this socket still owns a seat in a live room. */
  const seat = () => { if (!room || rooms.find(room.code) !== room) return null; return room.seats.find(x => x.id === me && x.sid === s.id) ?? null }
  const members = () => { if (room) io.to(room.code).emit('members', { hostId: room.hostId, members: rooms.view(room).members }) }
  const enter = (r: ReturnType<Rooms['join']> | ReturnType<Rooms['rejoin']>, cb: Cb) => {
    if (!r.ok) return cb(r)
    if (room && room !== r.room) quit()
    room = r.room; me = r.seat.id; void s.join(room.code)
    if ('old' in r && r.old) { const o = io.sockets.sockets.get(r.old); o?.emit('replaced'); o?.disconnect(true) }
    cb({ ok: true, you: me, key: r.key, state: rooms.view(room) }); members()
  }
  const quit = () => { const x = seat(); if (!room || !x) return; const r = room; void s.leave(r.code); rooms.leave(r, x); room = null; if (rooms.rooms.has(r.code)) io.to(r.code).emit('members', { hostId: r.hostId, members: rooms.view(r).members, left: x.name }) }

  s.on('create', (p, c) => { const cb = fn(c), q = ob(p); if (!limits(s).make.take()) return cb({ ok: false, err: 'rate' }); enter(rooms.create(q.name, q.man, s.id), cb) })
  s.on('join', (p, c) => { const cb = fn(c), q = ob(p); if (!limits(s).join.take()) return cb({ ok: false, err: 'rate' }); enter(rooms.join(normCode(String(q.code ?? '')), q.name, q.man, s.id), cb) })
  // The same seat opened twice: the newer socket gets it, the older one is told and nothing is deleted
  s.on('rejoin', (p, c) => { const cb = fn(c), q = ob(p); if (!limits(s).join.take(0.3)) return cb({ ok: false, err: 'rate' }); if (q.seal && !rooms.find(normCode(String(q.code ?? '')))) rooms.revive(q.seal); enter(rooms.rejoin(normCode(String(q.code ?? '')), q.id, q.key, s.id), cb) })
  s.on('sync', c => { const cb = fn(c); if (!seat()) return cb({ ok: false, err: 'seat' }); cb({ ok: true, state: rooms.view(room!) }) })
  s.on('man', (m, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take()) return cb({ ok: false, err: 'rate' }); const r = rooms.setMan(room!, x, m); s.to(room!.code).emit('man', r); cb({ ok: true }) })
  s.on('name', (v, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take()) return cb({ ok: false, err: 'rate' }); const a = rooms.rename(room!, x, v); if (a.ok) members(); cb(a) })
  s.on('consent', (v, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take()) return cb({ ok: false, err: 'rate' }); rooms.consent(room!, x, v); members(); cb({ ok: true }) })
  s.on('host', (p, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take()) return cb({ ok: false, err: 'rate' }); const a = rooms.hostSet(room!, x, ob(p)); if (a.ok) { const { bg, greet } = room!; io.to(room!.code).emit('room', { bg, greet }) } cb(a) })
  s.on('op', (o, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take()) return cb({ ok: false, err: 'rate' }); const { ack, ev } = rooms.op(room!, x, o); cb(ack); if (ev) s.to(room!.code).emit('ev', ev) })
  // Presence is ephemeral: never stored, dropped when the line is busy
  s.on('cur', p => { const x = seat(); if (!x || !cur.take()) return; const q = ob(p), a = Number(q.x), b = Number(q.y); if (a >= -0.3 && a <= 1.3 && b >= 0 && b <= 1) s.to(room!.code).volatile.emit('cur', { id: me, x: a, y: b, ...(typeof q.a === 'number' && Math.abs(q.a) <= 180 ? { a: q.a } : {}) }) })
  s.on('react', k => { const x = seat(); if (!x || !fun.take() || !(REACTIONS as readonly unknown[]).includes(k)) return; io.to(room!.code).emit('react', { id: me, k }) })
  // The snow war. Players only send wishes (which way, where to throw); positions, hits, pickups and the result are worked out here.
  s.on('ready', (v, c) => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take()) return cb({ ok: false, err: 'rate' }); rooms.ready(room!, x, v); members(); cb({ ok: true }) })
  s.on('war:start', c => { const cb = fn(c), x = seat(); if (!x) return cb({ ok: false, err: 'seat' }); if (!ops.take(4)) return cb({ ok: false, err: 'rate' }); const a = rooms.startWar(room!, x); if (a.ok) { io.to(room!.code).emit('war', room!.war!.info()); members(); play(room!) } cb(a) })
  s.on('war:in', (n, a, b) => { const x = seat(); if (x && pad.take()) room!.war?.steer(x.id, n, a, b) })
  s.on('war:throw', a => { const x = seat(); if (x && pad.take()) room!.war?.throwAt(x.id, a) })
  s.on('war:here', () => { const x = seat(); if (x) room!.war?.here(x.id) })
  s.on('war:quit', () => { const x = seat(); if (x) room!.war?.quit(x.id) })
  s.on('t', c => { if (pad.take()) fn(c)(1) })
  s.on('leave', c => { quit(); fn(c)({ ok: true }) })
  s.on('end', c => { const cb = fn(c), x = seat(); if (!x || !room || x.id !== room.hostId) return cb({ ok: false, err: 'host_only' }); const code = room.code; cb({ ok: true }); io.to(code).emit('ended'); rooms.rooms.delete(code); io.in(code).socketsLeave(code) })
  s.on('disconnect', () => { const x = seat(); if (x && room && rooms.drop(room, x, s.id)) members() })
})
/** Runs one match: thirty steps and fifteen to thirty pictures a second, then the one result everybody gets. */
const playing = new Set<string>()
const play = (r: Room) => {
  const w = r.war!; if (playing.has(w.id)) return; playing.add(w.id); let last = performance.now(), n = 0
  const tick = setInterval(() => {
    const t = performance.now(), dt = Math.min(0.25, (t - last) / 1000); last = t
    if (r.war !== w || rooms.rooms.get(r.code) !== r) { clearInterval(tick); playing.delete(w.id); return }
    for (let q = dt; q > 0.0005; q -= 1 / 30) w.step(Math.min(q, 1 / 30))
    if (w.phase === 'done') { io.to(r.code).emit('war:snap', w.snap()); io.to(r.code).emit('war', w.info()); clearInterval(tick); playing.delete(w.id); return }
    if (n++ % 2) return
    // a picture may be dropped on a busy line; one that carries events may not
    const p = w.snap(); if (p.e.length) io.to(r.code).emit('war:snap', p); else io.to(r.code).volatile.emit('war:snap', p)
  }, 1000 / 40)
}
setInterval(() => {
  const { dead, changed } = rooms.sweep()
  dead.forEach(r => { io.to(r.code).emit('ended', 'expired'); io.in(r.code).socketsLeave(r.code) })
  for (const r of rooms.rooms.values()) if (r.touched > r.sealed && Date.now() - r.sealed > (FAST ? 900 : 9000) && r.seats.some(x => x.online)) io.to(r.code).emit('seal', rooms.seal(r))
  changed.forEach(r => io.to(r.code).emit('members', { hostId: r.hostId, members: rooms.view(r).members }))
  if (byIp.size > 5000) for (const [k, b] of byIp) if (b.make.full && b.join.full) byIp.delete(k)
}, FAST ? 500 : 5000).unref()

http.listen(PORT, '0.0.0.0', () => console.log(`thaljati listening on ${PORT}, static ${existsSync(DIST) ? DIST : 'off'}`))
for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => { io.close(); http.close(() => process.exit(0)); setTimeout(() => process.exit(0), 3000).unref() })
