import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const url = process.argv[2] ?? 'http://localhost:8787/', errs = []
for (const [w, h, n] of [[390, 844, 'm'], [320, 568, 's'], [1366, 768, 'd']]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1, hasTouch: w < 500, isMobile: w < 500 }), p = await c.newPage(), S = async k => { await p.waitForTimeout(700); await p.screenshot({ path: `/tmp/proof/${n}-${k}.png` }) }
  p.on('pageerror', e => errs.push(n + ': ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(n + ': ' + m.text()))
  await p.goto(url); await p.waitForTimeout(600); await S('home')
  await p.click('.door.man'); await p.waitForTimeout(700); await p.click('.mood[data-k=trend]'); await S('trend'); await p.click('[data-t=outfit]'); await S('outfit'); await p.click('[data-t=hat]'); await S('hat')
  await p.goto(url + '#tree'); await p.waitForTimeout(500); await p.click('[data-t=orn]'); await p.click('[data-s=gamer]'); await p.click('.shelves .felt'); await S('gamer')
  await p.setInputFiles('[data-photo]', '/tmp/proof/me.jpg'); await p.waitForSelector('.cropbox'); await S('crop'); await p.click('.crop .felt'); await S('photo')
  await p.goto(url + '#both'); await p.waitForTimeout(700); await S('both'); await p.click('.sides button:nth-child(2)'); await S('both2'); await p.click('.bar .go'); await p.waitForSelector('.result'); await S('exp')
  await c.close()
}
await b.close(); console.log(errs.join('\n') || 'no errors')
