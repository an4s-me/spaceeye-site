// Two real browsers play a real round on a real server. Usage: node tools/war2.mjs [url] [outdir]
import { chromium } from 'playwright-core'
const [, , U = 'http://localhost:8787/', OUT = '/tmp/proof'] = process.argv, errs = [], T0 = Date.now(), log = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(1), ...a)
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const open = async (o = {}) => { const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, ...o }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.stack.slice(0, 400))); p.on('console', e => e.type() === 'error' && errs.push(e.text().slice(0, 300))); return p }
const A = await open(), B = await open({ viewport: { width: 1000, height: 640 }, isMobile: false, hasTouch: false })
await A.goto(U + '?tier=1#room'); await A.click('.lobby .felt.big'); await A.click('.sheet .rb.x'); const h = await A.evaluate(() => location.hash); await B.goto(U + '?tier=1' + h); await B.waitForSelector('.gather'); log('both in', h)
await A.click('[data-a=war]'); await A.waitForTimeout(500); await A.screenshot({ path: `${OUT}/w-lobby0.png` }); await A.click('[data-a=ready]'); await B.click('[data-a=war]'); await B.click('[data-a=ready]'); await A.waitForSelector('[data-a=start]:not([disabled])'); await A.screenshot({ path: `${OUT}/w-lobby.png` }); await A.click('[data-a=start]')
await Promise.all([A, B].map(p => p.waitForFunction(() => window.__war?.hud()?.phase === 'count' || window.__war?.hud()?.phase === 'play', null, { timeout: 60000 }))); log('town open'); await A.screenshot({ path: `${OUT}/w-count.png` })
await Promise.all([A, B].map(p => p.waitForFunction(() => window.__war.hud()?.phase === 'play', null, { timeout: 20000 }))); log('go'); await A.waitForTimeout(700); await A.screenshot({ path: `${OUT}/w-a0.png` }); await B.screenshot({ path: `${OUT}/w-b0.png` }); log('stats', await A.evaluate(() => JSON.stringify(window.__war.world.stats())))
export { A, B, b, errs, log, OUT }
if (!process.env.LIB) { log('errs', errs); await b.close() }
