// node tools/play/tracks.mjs <track> <outdir> <seconds,seconds…>  — pictures of a robots' race at these moments
import { chromium } from 'playwright-core'; import { mkdirSync } from 'fs'
const [track, out, at] = process.argv.slice(2), W = +(process.env.W ?? 960), H = +(process.env.H ?? 540); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(200000)
p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', e => (e.type() === 'error' || /built/.test(e.text())) && console.log(e.type(), e.text().slice(0, 900)))
await p.goto(`http://localhost:${process.env.LAB ?? 5200}/tools/play/race.html?track=${track}&tier=${process.env.TIER ?? 2}&n=${process.env.N ?? 6}`); await p.waitForFunction(() => window.ready, null, { timeout: 200000 })
let t = 0; for (const s of at.split(',').map(Number)) { const st = await p.evaluate(ms => window.go(ms, false), (s - t) * 1000); t = s; await p.screenshot({ path: `${out}/${track}-${String(s).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 90 }); console.log(s, JSON.stringify(st)) }
await b.close()
