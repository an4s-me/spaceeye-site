import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), url = 'http://localhost:8787/', errs = []
const mk = async (w = 390, h = 844) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1, hasTouch: w < 500, isMobile: w < 500 }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); return p }
const A = await mk(), B = await mk(), C = await mk(1366, 768)
await A.goto(url + '#room'); await A.waitForTimeout(700); await A.fill('.card input', 'يوسف'); await A.screenshot({ path: '/tmp/proof/r-lobby.png' })
await A.click('.card .felt.big'); await A.waitForSelector('.crowd'); await A.waitForTimeout(900); await A.screenshot({ path: '/tmp/proof/r-alone.png' })
const code = await A.evaluate(() => location.hash)
for (const [p, n] of [[B, 'سارة'], [C, 'Anas']]) { await p.goto(url + code); await p.waitForSelector('.codeline'); await p.fill('.card input', n); if (p === B) await p.screenshot({ path: '/tmp/proof/r-join.png' }); await p.click('.card .felt.big'); await p.waitForSelector('.crowd') }
await B.click('[data-k=charawiya]'); await C.click('[data-k=crown]'); await C.click('[data-t=body]'); await C.click('[data-k=tall]')
for (const p of [A, B, C]) await p.click('.consent')
await B.click('.reacts button'); await A.waitForTimeout(500); await A.screenshot({ path: '/tmp/proof/r-men.png' })
await A.click('.crowd'); await A.waitForTimeout(500); await A.screenshot({ path: '/tmp/proof/r-people.png' }); await A.click('.sheet .x')
await A.click('.bar .go'); await B.waitForSelector('.result'); await B.waitForTimeout(900); await B.screenshot({ path: '/tmp/proof/r-card.png' })
await B.keyboard.press('Escape'); await A.waitForSelector('.result'); await A.keyboard.press('Escape'); await A.click('.crowd'); await A.click('.hostbox .seg button:nth-child(2)'); await A.click('.sheet .x')
await A.waitForTimeout(500); for (const k of ['ball', 'bell', 'ginger']) await A.click(`[data-k=${k}]`); await B.waitForTimeout(400); for (const k of ['fanoos', 'dates', 'heart']) await B.click(`[data-k=${k}]`)
await C.keyboard.press('Escape'); await C.mouse.move(400, 400); await C.mouse.move(420, 420); await A.waitForTimeout(500); await A.locator('.orn').nth(4).focus(); await A.keyboard.press('Enter'); await C.mouse.move(430, 410); await A.waitForTimeout(500); await A.screenshot({ path: '/tmp/proof/r-tree.png' }); await C.screenshot({ path: '/tmp/proof/r-treeC.png' })
await b.close(); console.log(errs.join('\n') || 'no errors')
