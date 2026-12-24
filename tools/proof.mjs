import { build } from 'esbuild'
import { writeFileSync, mkdirSync } from 'fs'
import { execFileSync } from 'child_process'
// usage: node tools/proof.mjs <sheet.ts> <out.png> <w> <h>
const [, , src, out, w = '1600', h = '1200'] = process.argv
mkdirSync('/tmp/proof', { recursive: true })
await build({ entryPoints: [src], bundle: true, format: 'esm', platform: 'node', outfile: '/tmp/proof/s.mjs' })
const { default: svg } = await import('/tmp/proof/s.mjs?' + Date.now())
writeFileSync('/tmp/proof/s.html', `<body style="margin:0;background:#cfe6f1"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`)
execFileSync('google-chrome', ['--headless=new', '--no-sandbox', '--hide-scrollbars', `--window-size=${w},${h}`, `--screenshot=${out}`, 'file:///tmp/proof/s.html'], { stdio: 'pipe' })
console.log(out, (svg.length / 1024).toFixed(0) + 'KB')
