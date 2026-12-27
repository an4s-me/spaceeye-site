// Room release checks with real browsers and a real server. Usage: node tests/rooms-e2e.mjs   (starts its own server on 8790)
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { nav } from './nav.mjs'
const PORT = 8790, url = `http://localhost:${PORT}/`, OUT = '/tmp/qa'; mkdirSync(OUT, { recursive: true })
let srv; const up = async () => { srv = spawn('node', ['dist-server/index.js'], { env: { ...process.env, PORT, TEST_FAST: '1', ROOM_SECRET: 'e2e', HOST_AWAY_S: '4' }, stdio: 'ignore' }); for (let i = 0; i < 60; i++) { try { if ((await fetch(url + 'healthz')).ok) return } catch { /* starting */ } await new Promise(r => setTimeout(r, 100)) } }
const down = () => new Promise(r => { srv.once('exit', r); srv.kill('SIGKILL') })
try { if ((await fetch(url + 'healthz')).ok) { console.error('port 8790 is taken by an old server'); process.exit(2) } } catch { /* free */ }
await up(); process.on('exit', () => srv?.kill('SIGKILL'))
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
let pass = 0; const bad = [], errs = []; const ok = (n, c, x = '') => { if (c) { pass++; console.log('  ok  ', n) } else { bad.push(`${n} ${x}`); console.log('  FAIL', n, x) } }
const ctx = (o = {}) => b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, acceptDownloads: true, ...o })
const tab = async c => { const p = nav(await c.newPage()); p.on('pageerror', e => errs.push(e.message)); return p }
const SLOW = Number(process.env.SLOW ?? 1), W = (p, ms) => p.waitForTimeout(ms * SLOW), until = async (f, ms = 6000) => { const t = Date.now(); for (;;) { const v = await f().catch(() => false); if (v || Date.now() - t > ms) return v; await new Promise(r => setTimeout(r, 80)) } }
const people = p => p.$$eval('.seats [data-seat]', a => a.length), online = p => p.$$eval('.seats [data-seat]:not(.off)', a => a.length), code = p => p.evaluate(() => location.hash)
const seatOf = p => p.evaluate(() => JSON.parse(sessionStorage.getItem('thaljati:seat:' + location.hash.slice(6)))?.id)
const make = async p => { await p.goto(url + '#room'); await p.click('.lobby .felt.big'); await p.waitForSelector('.invite'); await p.click('.invite .link'); await p.waitForSelector('.gather'); return code(p) }
const go = async (p, h) => { await p.goto(url + h); await p.waitForSelector('.gather, .err', { timeout: 25000 }) }
const trees = p => p.$$eval('.orn:not(.pal .orn)', a => a.map(e => e.dataset.id).sort().join('|')), hang = async (p, k, side = 2) => { await p.click(`[data-look=${side === 2 ? 'tree' : 'man'}]`); await p.click(side === 2 ? '[data-t=orn]' : '[data-t=pins]'); await p.click(`.tile[data-k=${k}]`); await W(p, 250); await p.click('[data-look=crew]') }
const treeOrns = p => p.evaluate(() => [...document.querySelectorAll('.world > .orn')].map(e => e.dataset.id).sort().join('|'))

// 1. host, guest in another browser
const A0 = await ctx({ reducedMotion: 'reduce' }), B0 = await ctx({ reducedMotion: 'reduce' }), A = await tab(A0), B = await tab(B0), h = await make(A), idA = await seatOf(A)
ok('room opens with one tap, no typing', /^#room-[2-9A-Z]{8}$/.test(h)); await go(B, h); ok('invite link enters directly', !!(await B.$('.gather'))); ok('both see 2 people', await until(async () => (await people(A)) === 2 && (await people(B)) === 2))
// 2. the reported bug: invite opened in a second tab of the host's own browser
const A2 = await tab(A0); await go(A2, h); ok('second tab, same browser: enters as a new guest', await until(async () => (await people(A2)) === 3)); ok('host is not evicted', !!(await A.$('.gather')) && !(await A.$('.err')) && (await seatOf(A)) === idA); ok('host seat and guest seat differ', (await seatOf(A2)) !== idA); ok('host sees the real count', (await online(A)) === 3)
// 3. a duplicated tab copies the session, and still must not steal
const [A3] = await Promise.all([A0.waitForEvent('page'), A.evaluate(u => { window.open(u) }, url + h)]); await A3.waitForSelector('.gather', { timeout: 40000 }); ok('duplicated tab becomes its own guest', (await seatOf(A3)) !== idA && (await until(async () => (await people(A)) === 4))); ok('host still in place', !!(await A.$('.gather')) && !(await A.$('.lobby')))
await A3.click('.bar .rb'); await A3.click('.sheet .felt'); ok('leaving gives the count back', await until(async () => (await people(A)) === 3)); await A3.close()
// 4. decorations reach the others
await hang(A, 'disco'); await hang(B, 'fanoos'); await hang(A2, 'rocket'); ok('ornaments from three people on every screen', await until(async () => { const v = await Promise.all([A, B, A2].map(treeOrns)); return v[0].split('|').length === 3 && v.every(x => x === v[0]) }), await treeOrns(A) + ' / ' + await treeOrns(B))
await hang(B, 'heart', 1); ok('a pin on B shows on B in the host view', await until(async () => (await A.$$('.pal .orn')).length === 1)); ok('everyone stands in one scene', (await A.$$('.pal')).length === 2 && (await A.$$('.world .subject')).length === 4)
const look = () => A.$eval(`.pal[data-pal="${idB0}"]`, e => e.dataset.worn), idB0 = await seatOf(B), l0 = await look(); await B.click('[data-look=man]'); await B.click('[data-t=hat]'); await B.click('.opts [data-k=crown]'); await B.click('[data-look=crew]'); ok('live outfit change arrives', await until(async () => (await look()) !== l0))
// 5. host drops off the network and returns
await A0.setOffline(true); ok('host sees the lost line', await until(async () => !!(await A.$('.lost')), 40000)); ok('others keep the room and see him away', await until(async () => (await people(B)) === 3 && (await online(B)) === 1, 40000)); await hang(B, 'star')
await A0.setOffline(false); ok('host reconnects to the same seat', await until(async () => !(await A.$('.lost')) && (await seatOf(A)) === idA, 40000)); ok('and catches up', await until(async () => (await treeOrns(A)).split('|').length === 4 && (await treeOrns(A)) === (await treeOrns(A2)), 8000)); ok('everyone online again', await until(async () => (await online(B)) === 3, 20000))
// 6. refresh
const idB = await seatOf(B), before = await treeOrns(B); await B.reload(); await B.waitForSelector('.gather'); ok('refresh keeps the seat', (await seatOf(B)) === idB && (await people(A)) === 3); ok('refresh restores the scene', await until(async () => (await treeOrns(B)) === before))
// 7. closed tab, link opened again: offered his own place back
await B.close({ runBeforeUnload: false }); ok('closed tab shows as away', await until(async () => (await online(A)) === 2)); const B2 = await tab(B0); await B2.goto(url + h); await B2.waitForSelector('.lobby .felt.big'); await W(B2, 300); await B2.screenshot({ path: `${OUT}/resume.png` }); await B2.click('.lobby .felt.big'); await B2.waitForSelector('.gather'); ok('taking the old place back', (await seatOf(B2)) === idB && (await people(A)) === 3)
// 8. six people, then a seventh
const more = []; for (let i = 0; i < 3; i++) { const p = await tab(await ctx({ reducedMotion: 'reduce' })); await go(p, h); more.push(p) } ok('six real browsers inside', await until(async () => (await people(A)) === 6 && (await online(A)) === 6)); await W(A, 1500); await A.screenshot({ path: `${OUT}/six.png` })
const S = await tab(await ctx({ reducedMotion: 'reduce' })); await go(S, h); await S.waitForSelector('.err', { timeout: 8000 }).catch(() => null); const msg = await S.textContent('.err').catch(() => ''); ok('seventh is refused with a clear message', /6|ست/.test(msg), msg); await S.screenshot({ path: `${OUT}/seventh.png` }); ok('nobody was pushed out', (await people(A)) === 6)
// 9. wrong code, both ways
const X = await tab(await ctx({ reducedMotion: 'reduce' })); await go(X, '#room-ZZZZ2222'); await X.waitForSelector('.err', { timeout: 8000 }).catch(() => null); ok('unknown room explained', !!(await X.textContent('.err').catch(() => ''))); await X.goto(url + '#room'); await X.waitForSelector('.join input'); await X.fill('.join input', 'AB'); await X.click('.join button'); ok('short code explained', !!(await X.waitForSelector('.err', { timeout: 3000 }).catch(() => null)))
await X.fill('.join input', h.slice(6)); await X.click('.join button'); await X.waitForSelector('.err'); ok('typed code of a full room says full', /6|ست/.test(await X.textContent('.err')))
// 10. card of the whole group
await A.click('[data-a=photo]'); await A.waitForSelector('.print[data-ready=true] .result', { timeout: 90000 }); const [d] = await Promise.all([A.waitForEvent('download'), A.click('.cta .felt:has-text("نزّل")')]); await d.saveAs(`${OUT}/crew.png`); const g = readFileSync(`${OUT}/crew.png`); ok('group story is 1080×1920', g.readUInt32BE(16) === 1080 && g.readUInt32BE(20) === 1920); await A.keyboard.press('Escape'); await W(A, 300)
// 11. the server is killed and starts empty
await W(A, 1600); const t0 = await treeOrns(A); await down(); ok('everyone sees the line drop', await until(async () => !!(await A.$('.lost')), 20000)); await up(); ok('room survives a server restart', await until(async () => !(await A.$('.lost')) && (await A.$('.gather, .world')) && (await treeOrns(A)) === t0 && (await seatOf(A)) === idA, 30000)); ok('members find each other again', await until(async () => (await online(A)) === 6, 30000), await online(A))
// 12. host leaves
await A.click('.bar .rb'); await A.click('.sheet .felt'); await A.waitForSelector('.home'); ok('room goes on without the host', await until(async () => (await people(B2)) === 5)); let hosts = 0; for (const p of [A2, B2, ...more]) { if (await p.$('.seats .me .crown')) hosts++ } ok('exactly one new host', hosts === 1, hosts)
// 13. strangers on the raw protocol
const { io } = await import('socket.io-client'), s = io(url, { transports: ['websocket'], extraHeaders: { origin: url.slice(0, -1) } }), em = (e, ...a) => s.timeout(4000).emitWithAck(e, ...a).catch(() => 'timeout')
ok('stranger cannot edit, read or end', (await em('op', { id: 'abcd', t: 'add', item: { id: 'a', k: 'ball' } })).err === 'seat' && (await em('sync')).err === 'seat' && (await em('end')).err === 'host_only'); ok('someone else’s seat id is useless without its key', (await em('rejoin', { code: h.slice(6), id: idB, key: 'y' })).err === 'seat'); s.disconnect()
await b.close(); srv.kill(); ok('no page errors', !errs.length, [...new Set(errs)].slice(0, 4).join(' | '))
console.log(`\n${pass} passed, ${bad.length} failed`); bad.forEach(x => console.log(' ✗', x)); process.exit(bad.length ? 1 : 0)
