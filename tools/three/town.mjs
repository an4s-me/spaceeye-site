// node tools/three/town.mjs <out> <cols> <w> <h> x,z,width ...
import { build } from 'esbuild'; import { chromium } from 'playwright-core'; import { writeFileSync } from 'fs'
const [, , out, cols, w, h, ...v] = process.argv
await build({ entryPoints: ['tools/three/town.ts'], bundle: true, format: 'iife', outfile: '/tmp/proof/town.js', define: { 'import.meta.env.BASE_URL': '"/"' } })
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 600))); p.on('console', m => ['error', 'warning'].includes(m.type()) && !/GL Driver/.test(m.text()) && console.log(m.text().slice(0, 500)))
await p.setContent('<body></body>'); await p.addScriptTag({ path: '/tmp/proof/town.js' }); const u = await p.evaluate(a => window.town(...a), [v.map(q => q.split(',').map(Number)), +w, +h, +cols]); console.log(await p.title()); writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); await b.close()
