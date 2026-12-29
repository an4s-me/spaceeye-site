// node tools/play/race-cards.mjs  — the pictures of the race menu, taken in the game itself (public/race)
import { chromium } from 'playwright-core'; import { mkdirSync, writeFileSync } from 'fs'; import { execFileSync } from 'child_process'
const out = 'public/race', tmp = '/tmp/racecards'; mkdirSync(out, { recursive: true }); mkdirSync(tmp, { recursive: true }); const at = { baghdad: +(process.env.B ?? 47.5), sixth: +(process.env.S ?? 48), peak: +(process.env.P ?? 47) }
const webp = (a, o, w, h, q) => execFileSync('python3', ['-c', 'import sys;from PIL import Image;a,o,w,h,q=sys.argv[1:];Image.open(a).resize((int(w),int(h)),Image.LANCZOS).save(o,quality=int(q),method=6)', a, o, w, h, q].map(String))
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
for (const [t, s] of Object.entries(at)) { const p = await b.newPage({ viewport: { width: 960, height: 600 } }); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto(`http://localhost:${process.env.LAB ?? 5200}/tools/play/race.html?track=${t}&tier=2&n=${process.env.N ?? 2}&seed=${process.env.SEED ?? 7}`); await p.waitForFunction(() => window.ready, null, { timeout: 90000 }); await p.evaluate(ms => window.go(ms, false), s * 1000); await p.screenshot({ path: `${tmp}/${t}.png` }); webp(`${tmp}/${t}.png`, `${out}/${t}.webp`, 480, 300, 82)
  if (t === 'baghdad') for (let n = 0; n < 4; n++) { const u = await p.evaluate(n => window.rideShot(n), n); writeFileSync(`${tmp}/r${n}.png`, Buffer.from(u.split(',')[1], 'base64')); webp(`${tmp}/r${n}.png`, `${out}/ride-${n}.webp`, 300, 250, 86) }
  await p.close() }
await b.close()
