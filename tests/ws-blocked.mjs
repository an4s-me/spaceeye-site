// A network that lets pages through but not WebSocket lines: refuses them, or swallows them without a word. And a server that is asleep.
// Two separate visitors must still open a room, join, play a round of each game and come back after a cut.   node tests/ws-blocked.mjs   (needs npm run build)
import http from 'node:http'; import net from 'node:net'; import { spawn } from 'node:child_process'; import { chromium } from 'playwright-core'
const BACK = 8971, FRONT = 8972, U = `http://localhost:${FRONT}/`, W = ms => new Promise(r => setTimeout(r, ms)); let pass = 0; const bad = [], ok = (n, c, x = '') => { if (c) { pass++; console.log('  ok  ', n, x) } else { bad.push(n); console.log('  FAIL', n, x) } }
const srv = spawn('node', ['dist-server/index.js'], { env: { ...process.env, PORT: BACK, TEST_FAST: '1', ROOM_SECRET: 'one' }, stdio: 'ignore' })
let mode = 'open', awake = 0, polls = 0, ups = 0, dead = false; const lines = new Set()
const front = http.createServer(async (q, r) => {
  const room = q.url.startsWith('/socket.io') || q.url.startsWith('/healthz'); if (q.url.startsWith('/socket.io')) polls++
  if (dead && room) return void q.socket.destroy(); while (room && Date.now() < awake) await W(100)
  const p = http.request({ port: BACK, path: q.url, method: q.method, headers: q.headers }, a => { r.writeHead(a.statusCode, a.headers); a.pipe(r) }); p.on('error', () => r.destroy()); r.on('close', () => p.destroy()); q.pipe(p)
})
front.on('upgrade', async (q, s, head) => {
  ups++; s.on('error', () => undefined); lines.add(s); s.on('close', () => lines.delete(s)); if (dead) return s.destroy(); if (mode === 'refuse') return s.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); if (mode === 'swallow') return
  while (Date.now() < awake) await W(100)
  const b = net.connect(BACK, 'localhost', () => { b.write(`${q.method} ${q.url} HTTP/1.1\r\n` + q.rawHeaders.reduce((t, v, i) => t + v + (i % 2 ? '\r\n' : ': '), '') + '\r\n'); if (head.length) b.write(head); s.pipe(b).pipe(s) }); b.on('error', () => s.destroy()); s.on('close', () => b.destroy()); b.on('close', () => s.destroy())
})
await new Promise(r => front.listen(FRONT, r)); for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://localhost:${BACK}/healthz`)).ok) break } catch { await W(100) } }
const br = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const person = async h => { const c = await br.newContext({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(U + h); return p }
const seats = p => p.locator('.seats [data-seat]').count(), until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f().catch(() => false)) return Date.now() - t; await W(120) } return -1 }
const only = (process.argv[2] ?? 'open,refuse,swallow,asleep').split(',')
for (const m of only) {
  console.log(`\n${m}`); mode = m === 'asleep' ? 'open' : m; awake = 0; polls = ups = 0
  const a = await person('#room'); await a.locator('.lobby .felt.big').waitFor({ timeout: 20000 }); if (m === 'asleep') awake = Date.now() + 40000
  await a.locator('.lobby .felt.big').click(); const t = await until(async () => await seats(a) === 1, 100000); ok('opens a room', t >= 0 && t < (m === 'asleep' ? 62000 : 15000), `${t} ms, upgrades asked ${ups}, polls ${polls}`); if (t < 0) { console.log('      screen:', (await a.locator('.lobby').innerText()).slice(-160).replace(/\n/g, ' | ')); await a.context().close(); continue }
  const hash = new URL(a.url()).hash, b = await person(hash); const j = await until(async () => await seats(b) === 2 && await seats(a) === 2, 40000); ok('a friend joins by the link and both see two', j >= 0 && j < 15000, `${j} ms`)
  for (const p of [a, b]) { await p.evaluate(() => document.querySelector('.sheet .rb.x')?.click()); await W(300) }
  // the race first (left through its own button), then the war with a cut in the middle
  for (const g of m === 'asleep' ? ['war'] : ['race', 'war']) {
    for (const p of [b, a]) { if (!await p.locator('[data-a=ready]').count()) await p.evaluate(() => document.querySelector('[data-a=war]')?.click()); await p.locator('[data-a=ready]').first().waitFor({ timeout: 15000 }) }
    await a.evaluate(x => document.querySelector(`[data-game=${x}]`)?.click(), g); await W(900); for (const p of [b, a]) { await p.evaluate(() => { const r = document.querySelector('[data-a=ready]'); if (r.getAttribute('aria-pressed') !== 'true') r.click() }); await W(600) }
    await a.evaluate(() => document.querySelector('[data-a=start]')?.click()); const on = p => p.evaluate(x => x === 'war' ? window.__war?.hud()?.phase === 'play' : window.__race?.hud?.()?.phase === 'run', g), s = await until(async () => await on(a) && await on(b), 60000); ok(`${g}: the round runs on both screens`, s >= 0, `${s} ms`); if (s < 0) break
    const left = p => p.evaluate(x => x === 'war' ? window.__war.hud().left : -window.__race.hud().t, g), l0 = [await left(a), await left(b)]; await W(3000); const l1 = [await left(a), await left(b)]; ok(`${g}: time runs on both`, l1.every((v, i) => l0[i] - v > 1.5), l1.map((v, i) => (l0[i] - v).toFixed(1)).join(' and ') + ' s in 3 s')
    if (g === 'race') { for (const p of [a, b]) await p.evaluate(() => window.__race.line.quit()); const d = await until(async () => !(await on(a)), 40000); ok('leaving ends the race', d >= 0, `${d} ms`); await W(1200) }
    else { const id = await b.evaluate(() => window.__war.world.info.id); dead = true; for (const l of lines) l.destroy(); await W(4000); const z = await left(b); dead = false; const k = await until(async () => await b.evaluate(i => window.__war?.world?.info.id === i, id) && Math.abs(await left(b) - await left(a)) < 1 && z - await left(b) > 1, 45000); ok('after a cut of four seconds both are back in the same round', k >= 0, `${k} ms`) }
  }
  ok('no page errors', !a.errs.length && !b.errs.length, [...a.errs, ...b.errs].slice(0, 2).join(' / ')); for (const p of [a, b]) await p.context().close()
}
console.log(`\nblocked lines: ${pass} passed, ${bad.length} failed`); await br.close(); srv.kill(); process.exit(bad.length ? 1 : 0)
