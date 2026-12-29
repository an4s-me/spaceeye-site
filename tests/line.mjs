// One line holds one seat, the host can show people out, and a door that is shut stays shut. Usage: node tests/line.mjs
import { spawn } from 'child_process'; import { io } from 'socket.io-client'
const PORT = 8796, srv = spawn('node', ['dist-server/index.js'], { env: { ...process.env, PORT, TEST_FAST: '1', DIST_DIR: '/nope' }, stdio: 'ignore' }), W = ms => new Promise(r => setTimeout(r, ms)); await W(900)
let pass = 0; const bad = [], ok = (n, c, x = '') => { if (c) pass++; else { bad.push(n); console.log('  FAIL', n, x) } }
const con = () => new Promise(r => { const s = io(`http://localhost:${PORT}`, { transports: ['websocket'], reconnection: false, auth: { town: 4 } }); s.last = null; s.on('members', m => { s.last = m }); s.on('ended', w => { s.out = w ?? 'ended' }); s.on('connect', () => r(s)) }), ask = (s, e, ...a) => new Promise(r => { const t = setTimeout(() => r({ silent: true }), 1500); s.emit(e, ...a, x => { clearTimeout(t); r(x) }) })
const A = await con(), B = await con(), a = await ask(A, 'create', { name: 'host', man: {} }), code = a.state.code
const seats = []; for (let i = 0; i < 4; i++) seats.push(await ask(B, 'join', { code, name: 'b' + i, man: {} }))
await W(150); ok('joining again and again on one line leaves one seat', A.last.members.length === 2, A.last.members.length); ok('and it is the last one', A.last.members[1].id === seats[3].you)
const back = await ask(B, 'rejoin', { code, id: seats[0].you, key: seats[0].key }); ok('the seats before it are gone', back.err === 'seat')
const again = await ask(B, 'rejoin', { code, id: seats[3].you, key: seats[3].key }); await W(100); ok('coming back to my own seat keeps it', again.ok && A.last.members.length === 2)
B.disconnect(); await W(200); ok('nobody is left online behind a closed line', A.last.members.filter(m => m.online).length === 1)
const C = await con(), c = await ask(C, 'join', { code, name: 'c', man: {} }); ok('a guest cannot show the host out', (await ask(C, 'kick', a.you)).err === 'host_only'); ok('nor shut the door', (await ask(C, 'host', { shut: true })).err === 'host_only')
ok('the host can', (await ask(A, 'kick', c.you)).ok); await W(150); ok('the guest is told', C.out === 'out'); ok('and can do nothing more', (await ask(C, 'sync')).err === 'seat' && (await ask(C, 'op', { id: 'abcd', t: 'tree', p: {} })).err === 'seat')
ok('the door shuts', (await ask(A, 'host', { shut: true })).ok); const D = await con(); ok('nobody new comes in', (await ask(D, 'join', { code, name: 'd', man: {} })).err === 'shut'); await ask(A, 'host', { shut: false }); ok('and opens again', (await ask(D, 'join', { code, name: 'd', man: {} })).ok)
let no = 0; for (let i = 0; i < 40; i++) if ((await ask(D, 'consent', i % 2 === 0)).err === 'rate') no++; ok('the list of members cannot be used to flood the room', no > 15, no)
console.log(`line: ${pass} passed, ${bad.length} failed`); [A, C, D].forEach(s => s.disconnect()); srv.kill(); process.exit(bad.length ? 1 : 0)
