// node tools/three/shot.mjs <set> <cols> <cell> <out>
import { build } from 'esbuild'; import { chromium } from 'playwright-core'; import { writeFileSync } from 'fs'
const [, , k = 'a', cols = '4', cw = '400', out = '/tmp/proof/3d.png'] = process.argv
await build({ entryPoints: ['tools/three/sheet.ts'], bundle: true, format: 'iife', outfile: '/tmp/proof/3d.js', define: { 'import.meta.env.BASE_URL': '"/"' } })
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 600))); p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(m.text().slice(0, 300)))
await p.setContent('<body></body>'); await p.addScriptTag({ path: '/tmp/proof/3d.js' }); const u = await p.evaluate(([k, c, w]) => window.go(k, +c, +w), [k, cols, cw]); console.log(await p.title()); if (u.startsWith('data')) writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); else console.log(u); await b.close()
