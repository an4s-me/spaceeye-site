// node tools/play/look.mjs <map> <out.png> [x,y,zoom ...]  — still pictures of places on a map, a dev server must run on 5199
import { chromium } from 'playwright-core'
const [map, out, ...at] = process.argv.slice(2), W = +(process.env.W ?? 1280), H = +(process.env.H ?? 720), tier = process.env.TIER ?? '1'
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } })
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => /error|warn/i.test(m.type()) && console.log(m.type(), m.text().slice(0, 300)))
await p.goto(`http://localhost:5199/tools/play/lab.html?map=${map}&n=${process.env.N ?? 6}&pose&tier=${tier}${process.env.Q ?? ''}`)
await p.waitForFunction(() => window.__war?.world, null, { timeout: 90000 }); await p.waitForTimeout(3000)
if (process.env.BARE) await p.addStyleTag({ content: '.war>:not(canvas:first-child){display:none!important}' })
let i = 0; for (const a of at.length ? at : ['1700,1500,1']) {
  const [x, y, z = 1] = a.split(',').map(Number)
  await p.evaluate(([x, y, z]) => { const m = window.__m, L = [[0, 0], [150, 60], [-160, 40], [70, 170], [-80, 180], [240, -40]]; m.f.forEach((f, i) => { f.x = x + L[i][0]; f.y = y + L[i][1]; f.vx = f.vy = 0; f.face = 60 + i * 20; m.land.settle(f, 44) }); m.phase = 'play'; window.__run(false); const w = window.__war.world; w.tale = 1; w.feel = { shake: 0, zoom: z }; w.zoom = z; w.look.set(x, 0, y); window.__war.hands.tick = () => {}; w.steer(0, 0) }, [x, y, z])
  await p.waitForTimeout(+(process.env.WAIT ?? 5000)); await p.screenshot({ path: out.replace('.png', at.length > 1 ? `-${i++}.png` : '.png') })
}
console.log(JSON.stringify(await p.evaluate(() => window.__war.world.stats()))); await b.close()
