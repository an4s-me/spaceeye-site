// Paints every backdrop to WebP (full + thumb). Run after editing src/art/bg.ts: node tools/bake.mjs
import { build } from 'esbuild'
import { mkdirSync, writeFileSync, statSync } from 'fs'
import { chromium } from 'playwright-core'
mkdirSync('/tmp/bake', { recursive: true }); mkdirSync('public/bg', { recursive: true })
await build({ stdin: { contents: `export {BG,BG_DEFS} from './src/art/bg'; export {DEFS} from './src/art/paint'`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', outfile: '/tmp/bake/bg.mjs' })
const { BG, BG_DEFS, DEFS } = await import('/tmp/bake/bg.mjs')
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const pg = await b.newPage({ viewport: { width: 1600, height: 1920 } })
for (const k of Object.keys(BG)) {
  await pg.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1920" viewBox="-260 0 1600 1920"><defs>${DEFS}${BG_DEFS}<radialGradient id="vig" cx=".5" cy=".55" r=".78"><stop offset=".55" stop-color="#16324F" stop-opacity="0"/><stop offset="1" stop-color="#16324F" stop-opacity=".2"/></radialGradient></defs>${BG[k]()}<rect x="-260" y="0" width="1600" height="1920" fill="url(#vig)"/></svg>`)
  const png = (await pg.screenshot({ type: 'png' })).toString('base64')
  const out = await pg.evaluate(async src => {
    const im = new Image(); im.src = 'data:image/png;base64,' + src; await im.decode()
    const enc = (sx, sy, sw, sh, w, h, q) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, sx, sy, sw, sh, 0, 0, w, h); return c.toDataURL('image/webp', q).split(',')[1] }
    return { full: enc(0, 0, 1600, 1920, 1600, 1920, 0.86), th: enc(260, 420, 1080, 1080, 168, 168, 0.8) }
  }, png)
  writeFileSync(`public/bg/${k}.webp`, Buffer.from(out.full, 'base64')); writeFileSync(`public/bg/${k}-t.webp`, Buffer.from(out.th, 'base64'))
  console.log(k, (statSync(`public/bg/${k}.webp`).size / 1024).toFixed(0) + 'KB', (statSync(`public/bg/${k}-t.webp`).size / 1024).toFixed(0) + 'KB')
}
await b.close()
