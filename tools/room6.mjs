// QA aid: one real browser plus N raw socket guests, to look at a full room at many sizes. Usage: node tools/room6.mjs <people> <outdir> [WxH ...]
import { chromium } from 'playwright-core'
import { io } from 'socket.io-client'
const [, , N = '6', OUT = '/tmp/proof', ...sizes] = process.argv, U = process.env.URL0 ?? 'http://localhost:8787/', errs = []
const GUESTS = [['عبدالرحمن المهندس', { outfit: 'hoodie', outfitC: 'plum', hat: 'cap', scarf: 'none', arms: 'cheer', a: 180 }], ['Christopher Long', { balls: [1, 0.85, 0.7, 0.6, 0.5], hd: 0.7, hat: 'top', scarf: 'dots' }], ['زوزو ❄️👨‍👩‍👧', { w: 1.22, h: 0.82, hat: 'bunny', hatC: 'rose', outfit: 'suit' }], ['Mo', { balls: [1.2, 0.8], hat: 'sidara', outfit: 'bisht', hold: 'istikan' }], ['سارة', { hat: 'party', outfit: 'sweater', arms: 'hug', hold: 'gift', hands: 'mitten' }]]
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage()
p.on('pageerror', e => errs.push(e.stack.slice(0, 300))); p.on('console', e => e.type() === 'error' && errs.push(e.text()))
await p.goto(U + '#room'); await p.click('.lobby .felt.big'); await p.waitForSelector('.sheet.invite'); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/r-invite.png` })
const code = (await p.textContent('.codeline')).trim(); await p.click('.sheet .rb.x'); const S = []
for (const [name, man] of GUESTS.slice(0, +N - 1)) { const s = io(U, { transports: ['websocket'] }); S.push(s); await new Promise(ok => s.on('connect', ok)); const r = await s.emitWithAck('join', { code, name, man }); if (!r.ok) console.log('join', r) }
await p.waitForTimeout(2600)
for (const z of sizes.length ? sizes : ['390x844']) { const [width, height] = z.split('x').map(Number); await p.setViewportSize({ width, height }); await p.waitForTimeout(1000); await p.screenshot({ path: `${OUT}/r-${z}.png` }); const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth); if (wide) console.log('page scrolls sideways at', z) }
await p.setViewportSize({ width: 390, height: 844 }); S[1]?.disconnect(); await p.waitForTimeout(700)
await p.click('.state'); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/r-members.png` }); await p.click('.sheet .rb.x')
await p.click('[data-look=man]'); await p.waitForTimeout(1300); await p.screenshot({ path: `${OUT}/r-me.png` }); await p.click('.fold'); await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/r-fold.png` })
await p.click('[data-look=tree]'); await p.waitForTimeout(1300); await p.screenshot({ path: `${OUT}/r-tree.png` })
await p.click('[data-look=crew]'); await p.waitForTimeout(500); await p.click('[data-a=photo]'); await p.waitForSelector('.print[data-ready=true]', { timeout: 60000 }); await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/r-photo.png` })
const png = async n => { const s = await p.$eval('.result', async i => { await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/png') }); (await import('node:fs')).writeFileSync(`${OUT}/${n}.png`, Buffer.from(s.split(',')[1], 'base64')) }
await png('r-card'); await p.click('.export .seg button:nth-child(2)'); await p.waitForTimeout(300); await p.waitForSelector('.print.square[data-ready=true]', { timeout: 60000 }); await png('r-square')
console.log('errs', errs); S.forEach(s => s.disconnect()); await b.close()
